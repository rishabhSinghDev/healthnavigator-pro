using Microsoft.AspNetCore.Mvc;
using HealthNavigatorPro.API.Services;

namespace HealthNavigatorPro.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PreCertController : ControllerBase
    {
        private readonly MockDataStore _dataStore;

        public PreCertController()
        {
            _dataStore = MockDataStore.Instance;
        }

        [HttpPost("generate")]
        public IActionResult GeneratePreCert([FromBody] GeneratePreCertRequest request)
        {
            // Extract keywords from clinical notes
            var keywords = ExtractKeywords(request.ClinicalNotes);
            
            // Map to ICD codes
            var icdCodes = MapToICDCodes(keywords);
            
            // Get CPT codes based on ICD codes
            var cptCodes = GetCPTCodes(icdCodes);
            
            var member = _dataStore.GetMember(request.MemberId ?? "MEM-2024-001");
            var provider = _dataStore.GetProvider(request.ProviderId ?? "PROV-001");
            
            var preCert = new
            {
                preCertId = $"PRECERT-{DateTime.Now:yyyyMMddHHmmss}",
                appointmentId = request.AppointmentId,
                memberInfo = new
                {
                    name = member?.Name ?? "Rishabh Singh",
                    memberId = member?.MemberId ?? "MEM-2024-001",
                    planName = member?.Plan?.PlanName ?? "Premium Health Plus"
                },
                providerInfo = new
                {
                    name = provider?.Name ?? "Dr. Rajesh Sharma",
                    npi = "1234567890",
                    specialty = provider?.Specialty ?? "Cardiology"
                },
                diagnosisCodes = icdCodes.Select(code => new
                {
                    code,
                    description = GetICDDescription(code)
                }),
                procedureCodes = cptCodes.Select(code => new
                {
                    code,
                    description = GetCPTDescription(code)
                }),
                clinicalJustification = request.ClinicalNotes,
                status = "draft",
                createdDate = DateTime.UtcNow
            };
            
            return Ok(preCert);
        }

        [HttpPost("submit")]
        public IActionResult SubmitPreCert([FromBody] SubmitPreCertRequest request)
        {
            // In a real system, this would submit to insurance
            // For demo, just return success
            
            return Ok(new
            {
                preCertId = request.PreCertId,
                status = "submitted",
                submissionDate = DateTime.UtcNow,
                estimatedReviewTime = "24-48 hours",
                trackingNumber = $"TRK-{Guid.NewGuid().ToString("N").Substring(0, 10).ToUpper()}"
            });
        }

        private List<string> ExtractKeywords(string clinicalNotes)
        {
            var keywords = new List<string>();
            var notes = clinicalNotes.ToLower();
            
            // Medical condition keywords
            if (notes.Contains("knee") || notes.Contains("joint")) keywords.Add("knee");
            if (notes.Contains("chest") || notes.Contains("cardiac")) keywords.Add("chest");
            if (notes.Contains("hypertension") || notes.Contains("blood pressure")) keywords.Add("hypertension");
            if (notes.Contains("diabetes") || notes.Contains("glucose")) keywords.Add("diabetes");
            if (notes.Contains("pain")) keywords.Add("pain");
            if (notes.Contains("inflammation")) keywords.Add("inflammation");
            
            return keywords;
        }

        private List<string> MapToICDCodes(List<string> keywords)
        {
            var codes = new List<string>();
            
            foreach (var keyword in keywords)
            {
                switch (keyword)
                {
                    case "knee":
                        codes.Add("M25.561"); // Pain in right knee
                        break;
                    case "chest":
                        codes.Add("R07.9"); // Chest pain, unspecified
                        break;
                    case "hypertension":
                        codes.Add("I10"); // Essential hypertension
                        break;
                    case "diabetes":
                        codes.Add("E11.9"); // Type 2 diabetes
                        break;
                    case "pain":
                        if (!codes.Contains("M79.3"))
                            codes.Add("M79.3"); // Myalgia
                        break;
                    case "inflammation":
                        if (!codes.Contains("M79.89"))
                            codes.Add("M79.89"); // Other specified soft tissue disorders
                        break;
                }
            }
            
            // Default if no specific codes found
            if (codes.Count == 0)
            {
                codes.Add("Z00.00"); // General medical examination
            }
            
            return codes;
        }

        private List<string> GetCPTCodes(List<string> icdCodes)
        {
            var cptCodes = new HashSet<string>();
            var mappings = _dataStore.GetMedicalCodeMappings();
            
            foreach (var icd in icdCodes)
            {
                if (mappings.ContainsKey(icd))
                {
                    foreach (var cpt in mappings[icd])
                    {
                        cptCodes.Add(cpt);
                    }
                }
            }
            
            // Default CPT codes if none found
            if (cptCodes.Count == 0)
            {
                cptCodes.Add("99213"); // Office visit, established patient
                cptCodes.Add("99214"); // Office visit, moderate complexity
            }
            
            return cptCodes.ToList();
        }

        private string GetICDDescription(string code)
        {
            return code switch
            {
                "M25.561" => "Pain in right knee",
                "I10" => "Essential (primary) hypertension",
                "E11.9" => "Type 2 diabetes mellitus without complications",
                "R07.9" => "Chest pain, unspecified",
                "M79.3" => "Myalgia",
                "M79.89" => "Other specified soft tissue disorders",
                "Z00.00" => "Encounter for general adult medical examination without abnormal findings",
                _ => "Other specified condition"
            };
        }

        private string GetCPTDescription(string code)
        {
            return code switch
            {
                "99213" => "Office/outpatient visit, established patient, low complexity",
                "99214" => "Office/outpatient visit, established patient, moderate complexity",
                "97110" => "Therapeutic exercises",
                "97112" => "Neuromuscular reeducation",
                "93000" => "Electrocardiogram, routine ECG",
                "93010" => "Electrocardiogram interpretation",
                "80053" => "Comprehensive metabolic panel",
                "82947" => "Glucose; quantitative, blood",
                "73560" => "Radiologic examination, knee",
                "20610" => "Arthrocentesis, major joint",
                _ => "Medical service"
            };
        }
    }

    public class GeneratePreCertRequest
    {
        public string? AppointmentId { get; set; }
        public string? MemberId { get; set; }
        public string? ProviderId { get; set; }
        public string ClinicalNotes { get; set; } = string.Empty;
    }

    public class SubmitPreCertRequest
    {
        public string PreCertId { get; set; } = string.Empty;
        public List<string> IcdCodes { get; set; } = new();
        public List<string> CptCodes { get; set; } = new();
        public string ClinicalJustification { get; set; } = string.Empty;
    }
}
