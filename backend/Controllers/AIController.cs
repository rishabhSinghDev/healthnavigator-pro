using Microsoft.AspNetCore.Mvc;
using HealthNavigatorPro.API.Models;
using HealthNavigatorPro.API.Services;

namespace HealthNavigatorPro.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AIController : ControllerBase
    {
        private readonly MockDataStore _dataStore;
        private static readonly Dictionary<string, AICallSession> _activeCalls = new();

        public AIController()
        {
            _dataStore = MockDataStore.Instance;
        }

        [HttpPost("voice-call")]
        public IActionResult InitiateVoiceCall([FromBody] VoiceCallRequest request)
        {
            var callId = $"CALL-{DateTime.Now:yyyyMMddHHmmss}";
            
            // Get AI script for the anomaly type
            var script = _dataStore.GetAIScript(request.AnomalyType);
            if (script == null)
            {
                script = _dataStore.GetAIScript("ElevatedHeartRate"); // Default script
            }

            // Create call session
            var session = new AICallSession
            {
                CallId = callId,
                MemberId = request.MemberId,
                AnomalyType = request.AnomalyType,
                Status = "initiated",
                StartTime = DateTime.UtcNow,
                Script = script
            };

            _activeCalls[callId] = session;

            // Simulate call processing
            Task.Run(async () =>
            {
                await Task.Delay(3000); // Simulate call duration
                ProcessCall(callId);
            });

            return Ok(new
            {
                callId,
                status = "initiated",
                estimatedDuration = 180
            });
        }

        [HttpGet("voice-call/{callId}/status")]
        public IActionResult GetCallStatus(string callId)
        {
            if (!_activeCalls.TryGetValue(callId, out var session))
            {
                return NotFound();
            }

            // If call is completed, return full results
            if (session.Status == "completed")
            {
                var specialty = DetermineSpecialty(session.Responses);
                var providers = _dataStore.GetProviders(specialty).Take(3);

                return Ok(new
                {
                    status = "completed",
                    transcript = session.Transcript,
                    summary = new
                    {
                        symptomsIdentified = ExtractSymptoms(session.Responses),
                        recommendedSpecialty = specialty,
                        severityScore = CalculateSeverity(session.Responses),
                        requiresImmediate = false
                    },
                    suggestedProviders = providers.Select(p => new
                    {
                        providerId = p.ProviderId,
                        name = p.Name,
                        specialty = p.Specialty,
                        rating = p.Rating,
                        nextAvailable = DateTime.Now.AddDays(1)
                    })
                });
            }

            return Ok(new { status = session.Status });
        }

        [HttpPost("analyze-symptoms")]
        public IActionResult AnalyzeSymptoms([FromBody] SymptomAnalysisRequest request)
        {
            var specialty = DetermineSpecialtyFromSymptoms(request.Symptoms);
            var urgencyLevel = CalculateUrgency(request.Symptoms);
            var providers = _dataStore.GetProviders(specialty).Take(3);

            return Ok(new
            {
                recommendedSpecialty = specialty,
                urgencyLevel,
                suggestedProviders = providers.Select(p => new
                {
                    providerId = p.ProviderId,
                    name = p.Name,
                    specialty = p.Specialty,
                    rating = p.Rating,
                    nextAvailable = DateTime.Now.AddDays(urgencyLevel == "high" ? 0 : 1)
                })
            });
        }

        private void ProcessCall(string callId)
        {
            if (!_activeCalls.TryGetValue(callId, out var session))
                return;

            session.Status = "in-progress";

            // Simulate Q&A
            var responses = new List<string>();
            if (session.AnomalyType == "ElevatedHeartRate")
            {
                responses = new List<string>
                {
                    "No, I'm just sitting at my desk",
                    "Yes, I feel some tightness in my chest",
                    "A little bit, yes",
                    "About 6 or 7",
                    "No, I haven't taken anything"
                };
            }
            else
            {
                responses = new List<string>
                {
                    "Yes, I have a mild headache",
                    "No, I forgot to take it this morning",
                    "No vision problems",
                    "I had coffee an hour ago",
                    "A bit stressed from work"
                };
            }

            // Build transcript
            var transcript = new List<object>();
            for (int i = 0; i < session.Script.Questions.Count && i < responses.Count; i++)
            {
                transcript.Add(new
                {
                    speaker = "AI",
                    text = session.Script.Questions[i],
                    timestamp = DateTime.UtcNow.AddSeconds(i * 10)
                });
                transcript.Add(new
                {
                    speaker = "User",
                    text = responses[i],
                    timestamp = DateTime.UtcNow.AddSeconds(i * 10 + 5)
                });
            }

            session.Transcript = transcript;
            session.Responses = responses;
            session.Status = "completed";
        }

        private string DetermineSpecialty(List<string> responses)
        {
            var responseText = string.Join(" ", responses).ToLower();
            
            if (responseText.Contains("chest") || responseText.Contains("heart") || responseText.Contains("breath"))
                return "Cardiology";
            if (responseText.Contains("knee") || responseText.Contains("joint") || responseText.Contains("bone"))
                return "Orthopedics";
            if (responseText.Contains("skin") || responseText.Contains("rash"))
                return "Dermatology";
            
            return "Internal Medicine";
        }

        private string DetermineSpecialtyFromSymptoms(List<string> symptoms)
        {
            var symptomText = string.Join(" ", symptoms).ToLower();
            
            if (symptomText.Contains("chest") || symptomText.Contains("heart"))
                return "Cardiology";
            if (symptomText.Contains("knee") || symptomText.Contains("joint"))
                return "Orthopedics";
            
            return "Internal Medicine";
        }

        private List<string> ExtractSymptoms(List<string> responses)
        {
            var symptoms = new List<string>();
            var responseText = string.Join(" ", responses).ToLower();
            
            if (responseText.Contains("chest"))
                symptoms.Add("chest discomfort");
            if (responseText.Contains("breath"))
                symptoms.Add("shortness of breath");
            if (responseText.Contains("headache"))
                symptoms.Add("headache");
            if (responseText.Contains("dizzy"))
                symptoms.Add("dizziness");
            if (responseText.Contains("pain"))
                symptoms.Add("pain");
            
            return symptoms.Any() ? symptoms : new List<string> { "general discomfort" };
        }

        private int CalculateSeverity(List<string> responses)
        {
            var responseText = string.Join(" ", responses).ToLower();
            
            // Look for severity indicators
            if (responseText.Contains("severe") || responseText.Contains("9") || responseText.Contains("10"))
                return 9;
            if (responseText.Contains("chest") && responseText.Contains("pain"))
                return 7;
            if (responseText.Contains("6") || responseText.Contains("7"))
                return 6;
            
            return 5;
        }

        private string CalculateUrgency(List<string> symptoms)
        {
            var symptomText = string.Join(" ", symptoms).ToLower();
            
            if (symptomText.Contains("chest pain") || symptomText.Contains("severe"))
                return "high";
            if (symptomText.Contains("pain") || symptomText.Contains("discomfort"))
                return "medium";
            
            return "low";
        }
    }

    public class VoiceCallRequest
    {
        public string MemberId { get; set; } = string.Empty;
        public string AnomalyType { get; set; } = string.Empty;
        public object? CurrentVitals { get; set; }
    }

    public class SymptomAnalysisRequest
    {
        public List<string> Symptoms { get; set; } = new();
        public object? Vitals { get; set; }
        public List<string> MedicalHistory { get; set; } = new();
    }

    public class AICallSession
    {
        public string CallId { get; set; } = string.Empty;
        public string MemberId { get; set; } = string.Empty;
        public string AnomalyType { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public DateTime StartTime { get; set; }
        public AICallScript Script { get; set; } = new();
        public List<object> Transcript { get; set; } = new();
        public List<string> Responses { get; set; } = new();
    }
}
