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

        [HttpGet("{memberId}")]
        public IActionResult GetMember(string memberId)
        {
            var member = _dataStore.GetMember(memberId);
            if (member == null)
                return NotFound();

            // Remove password from response
            return Ok(new
            {
                member.MemberId,
                member.Name,
                member.Email,
                member.Phone,
                member.DateOfBirth,
                member.Gender,
                member.Plan,
                member.MedicalHistory,
                member.Allergies,
                member.CurrentMedications,
                member.VitalThresholds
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
            // Return mock recovery plan
            return Ok(new
            {
                planId = "PLAN-001",
                title = "Knee Rehabilitation Program",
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
                    }
                }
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
