using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using HealthNavigatorPro.API.Models;
using HealthNavigatorPro.API.Services;

namespace HealthNavigatorPro.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MembersController : ControllerBase
    {
        private readonly MockDataStore _dataStore;

        public MembersController()
        {
            _dataStore = MockDataStore.Instance;
        }

        // For provider to get patient details - MUST BE BEFORE {memberId} route!
        [HttpGet("patient/{patientId}")]
        public IActionResult GetPatientDetails(string patientId)
        {
            var member = _dataStore.GetMemberByPatientId(patientId);
            if (member == null)
                return NotFound(new { message = "Patient not found" });

            var vitals = _dataStore.GenerateCurrentVitals(member.MemberId);
            var appointments = _dataStore.GetMemberAppointments(member.MemberId);

            // Calculate age
            var age = DateTime.Now.Year - member.DateOfBirth.Year;
            if (DateTime.Now.DayOfYear < member.DateOfBirth.DayOfYear)
                age--;

            return Ok(new
            {
                id = patientId,
                name = member.Name,
                dob = member.DateOfBirth.ToString("yyyy-MM-dd"),
                age,
                gender = member.Gender,
                memberId = member.MemberId,
                planName = member.Plan.PlanName,
                email = member.Email,
                phone = member.Phone,
                medicalHistory = member.MedicalHistory,
                allergies = member.Allergies,
                currentMedications = member.CurrentMedications.Select(m => $"{m.Name} {m.Dosage} - {m.Frequency}").ToList(),
                currentVitals = new
                {
                    hr = vitals.HeartRate,
                    spo2 = vitals.SpO2,
                    bpSys = vitals.BloodPressureSystolic,
                    bpDia = vitals.BloodPressureDiastolic,
                    temperature = vitals.Temperature,
                    lastUpdated = "Just now"
                },
                vitalThresholds = new
                {
                    hrMax = member.VitalThresholds.HeartRateMax,
                    bpSysMax = member.VitalThresholds.BloodPressureSysMax,
                    bpDiaMax = member.VitalThresholds.BloodPressureDiaMax,
                    spo2Min = member.VitalThresholds.SpO2Min
                },
                // Mock detected issues based on medical history
                detectedIssues = GenerateDetectedIssues(member.MedicalHistory),
                appointments = appointments.Select(a => new
                {
                    id = a.AppointmentId,
                    appointmentId = a.AppointmentId,
                    date = a.ScheduledTime.ToString("yyyy-MM-dd"),
                    time = a.ScheduledTime.ToString("h:mm tt"),
                    provider = a.ProviderName,
                    specialty = a.Specialty,
                    status = a.Status,
                    location = a.Location,
                    reason = a.Reason
                }).ToList()
            });
        }

        [HttpGet("{memberId}")]
        public IActionResult GetMember(string memberId)
        {
            var member = _dataStore.GetMember(memberId);
            if (member == null)
                return NotFound();

            // Return formatted response matching frontend expectations
            return Ok(new
            {
                memberId = member.MemberId,
                name = member.Name,
                email = member.Email,
                phone = member.Phone,
                dateOfBirth = member.DateOfBirth,
                gender = member.Gender,
                // Flatten plan object
                planName = member.Plan.PlanName,
                coverage = member.Plan.Coverage,
                deductible = member.Plan.Deductible,
                copayPrimary = member.Plan.CopayPrimary,
                copaySpecialist = member.Plan.CopaySpecialist,
                // Keep arrays as-is
                medicalHistory = member.MedicalHistory,
                allergies = member.Allergies,
                currentMedications = member.CurrentMedications,
                // Flatten vital thresholds
                vitalThresholds = new
                {
                    hrMin = member.VitalThresholds.HeartRateMin,
                    hrMax = member.VitalThresholds.HeartRateMax,
                    bpSysMax = member.VitalThresholds.BloodPressureSysMax,
                    bpDiaMax = member.VitalThresholds.BloodPressureDiaMax,
                    spo2Min = member.VitalThresholds.SpO2Min,
                    tempMax = member.VitalThresholds.TemperatureMax
                }
            });
        }

        [HttpGet("{memberId}/vitals/current")]
        public IActionResult GetCurrentVitals(string memberId)
        {
            var member = _dataStore.GetMember(memberId);
            if (member == null)
                return NotFound();

            var vitals = _dataStore.GenerateCurrentVitals(memberId);
            
            // Transform to match frontend expectations
            return Ok(new
            {
                timestamp = vitals.Timestamp,
                hr = vitals.HeartRate,
                spo2 = vitals.SpO2,
                bpSys = vitals.BloodPressureSystolic,
                bpDia = vitals.BloodPressureDiastolic,
                temperature = vitals.Temperature
            });
        }

        [HttpPost("{memberId}/vitals/anomaly")]
        public IActionResult ReportAnomaly(string memberId, [FromBody] AnomalyRequest request)
        {
            var anomaly = new VitalAnomaly
            {
                AnomalyId = $"ANOM-{DateTime.Now:yyyyMMddHHmmss}",
                Type = request.Type,
                Value = request.Value,
                Timestamp = request.Timestamp,
                RequiresAction = true,
                AICallInitiated = false
            };

            return Ok(new
            {
                anomaly.AnomalyId,
                anomaly.AICallInitiated,
                anomaly.RequiresAction
            });
        }

        [HttpGet("{memberId}/appointments")]
        public IActionResult GetAppointments(string memberId)
        {
            var appointments = _dataStore.GetMemberAppointments(memberId);
            
            return Ok(appointments.Select(a => new
            {
                id = a.AppointmentId,
                patientName = a.PatientName,
                time = a.ScheduledTime.ToString("h:mm tt"),
                type = a.Type,
                status = a.Status,
                date = a.ScheduledTime.ToString("yyyy-MM-dd"),
                provider = a.ProviderName,
                specialty = a.Specialty,
                location = a.Location
            }));
        }

        [HttpGet("{memberId}/recovery-plan")]
        public IActionResult GetRecoveryPlan(string memberId)
        {
            var member = _dataStore.GetMember(memberId);
            if (member == null)
                return NotFound();

            // Only MEM-2024-001 (Rishabh) has a recovery plan set by Dr. Priya Patel
            // Other members are new and don't have recovery plans yet
            if (memberId == "MEM-2024-001")
            {
                return Ok(new
                {
                    planId = "PLAN-001",
                    title = "Knee Rehabilitation Program",
                    createdBy = "Dr. Priya Patel",
                    createdByProviderId = "PROV-002",
                    specialty = "Orthopedics",
                    startDate = DateTime.Now.AddDays(-14),
                    durationWeeks = 16,
                    overallProgress = 45,
                    milestones = new[]
                    {
                        new
                        {
                            id = "M1",
                            title = "Immediate Post-Op Recovery",
                            status = "completed",
                            progress = 100
                        },
                        new
                        {
                            id = "M2",
                            title = "Early Rehabilitation",
                            status = "in-progress",
                            progress = 65
                        },
                        new
                        {
                            id = "M3",
                            title = "Strength Building",
                            status = "pending",
                            progress = 0
                        },
                        new
                        {
                            id = "M4",
                            title = "Return to Activity",
                            status = "pending",
                            progress = 0
                        }
                    },
                    actionItems = new[]
                    {
                        new
                        {
                            id = "A1",
                            title = "Take prescribed pain medication",
                            category = "medication",
                            dueDate = DateTime.Today,
                            completed = false,
                            priority = "high"
                        },
                        new
                        {
                            id = "A2",
                            title = "Physical therapy exercises",
                            category = "exercise",
                            dueDate = DateTime.Today,
                            completed = false,
                            priority = "high"
                        },
                        new
                        {
                            id = "A3",
                            title = "Follow-up appointment with Dr. Priya Patel",
                            category = "appointment",
                            dueDate = DateTime.Today.AddDays(7),
                            completed = false,
                            priority = "medium"
                        }
                    }
                });
            }

            // New members (Priya and Amit) don't have recovery plans yet
            return Ok(new
            {
                planId = (string?)null,
                title = (string?)null,
                createdBy = (string?)null,
                message = "No recovery plan assigned yet. Your provider will create one after your first appointment."
            });
        }

        [HttpPut("{memberId}/action-items/{itemId}")]
        public IActionResult UpdateActionItem(string memberId, string itemId, [FromBody] UpdateActionItemRequest request)
        {
            return Ok(new
            {
                success = true,
                itemId,
                completed = request.Completed
            });
        }

        private List<string> GenerateDetectedIssues(List<string> medicalHistory)
        {
            var issues = new List<string>();
            
            foreach (var history in medicalHistory)
            {
                if (history.Contains("knee", StringComparison.OrdinalIgnoreCase))
                {
                    issues.Add("Elevated inflammation markers in knee joint");
                    issues.Add("Irregular knee joint mobility patterns detected");
                }
                if (history.Contains("hypertension", StringComparison.OrdinalIgnoreCase))
                {
                    issues.Add("Blood pressure monitoring recommended");
                }
                if (history.Contains("diabetes", StringComparison.OrdinalIgnoreCase))
                {
                    issues.Add("Blood glucose monitoring required");
                }
            }
            
            return issues.Any() ? issues : new List<string> { "No critical issues detected" };
        }
    }

    public class AnomalyRequest
    {
        public string Type { get; set; } = string.Empty;
        public double Value { get; set; }
        public DateTime Timestamp { get; set; }
    }

    public class UpdateActionItemRequest
    {
        public bool Completed { get; set; }
    }
}
