using Microsoft.AspNetCore.Mvc;
using HealthNavigatorPro.API.Models;
using HealthNavigatorPro.API.Services;

namespace HealthNavigatorPro.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AppointmentsController : ControllerBase
    {
        private readonly MockDataStore _dataStore;

        public AppointmentsController()
        {
            _dataStore = MockDataStore.Instance;
        }

        [HttpPost]
        public IActionResult BookAppointment([FromBody] BookAppointmentRequest request)
        {
            var provider = _dataStore.GetProvider(request.ProviderId);
            if (provider == null)
                return BadRequest(new { message = "Invalid provider ID" });

            var member = _dataStore.GetMember(request.MemberId);
            if (member == null)
                return BadRequest(new { message = "Invalid member ID" });

            var appointment = new Appointment
            {
                MemberId = request.MemberId,
                ProviderId = request.ProviderId,
                PatientName = member.Name,
                ProviderName = provider.Name,
                ScheduledTime = request.ScheduledTime,
                Type = request.Type ?? "Consultation",
                Status = "confirmed",
                Specialty = provider.Specialty,
                Location = provider.Location.Address,
                Reason = request.Reason ?? "General consultation",
                SeverityScore = request.SeverityScore
            };

            // If this is from an AI call, add the summary
            if (!string.IsNullOrEmpty(request.AICallId))
            {
                appointment.AICallSummary = new AICallSummary
                {
                    CallId = request.AICallId,
                    CallTime = DateTime.UtcNow.AddMinutes(-5),
                    SymptomsIdentified = new List<string> { "Based on AI assessment" },
                    RecommendedSpecialty = provider.Specialty,
                    SeverityScore = request.SeverityScore ?? 5,
                    RequiresImmediate = request.SeverityScore >= 7
                };
            }

            var createdAppointment = _dataStore.CreateAppointment(appointment);

            return Ok(new
            {
                appointmentId = createdAppointment.AppointmentId,
                memberId = createdAppointment.MemberId,
                providerId = createdAppointment.ProviderId,
                providerName = createdAppointment.ProviderName,
                scheduledTime = createdAppointment.ScheduledTime,
                status = createdAppointment.Status,
                confirmationCode = $"CONF-{Guid.NewGuid().ToString("N").Substring(0, 8).ToUpper()}"
            });
        }

        [HttpGet("{appointmentId}")]
        public IActionResult GetAppointment(string appointmentId)
        {
            var appointment = _dataStore.GetAppointment(appointmentId);
            if (appointment == null)
                return NotFound();

            return Ok(appointment);
        }

        [HttpPut("{appointmentId}/status")]
        public IActionResult UpdateAppointmentStatus(string appointmentId, [FromBody] UpdateStatusRequest request)
        {
            var appointment = _dataStore.GetAppointment(appointmentId);
            if (appointment == null)
                return NotFound();

            appointment.Status = request.Status;

            return Ok(new { success = true, status = appointment.Status });
        }
    }

    public class BookAppointmentRequest
    {
        public string MemberId { get; set; } = string.Empty;
        public string ProviderId { get; set; } = string.Empty;
        public string ProviderName { get; set; } = string.Empty;
        public string Specialty { get; set; } = string.Empty;
        public DateTime ScheduledTime { get; set; }
        public string? Type { get; set; }
        public string? Reason { get; set; }
        public string? AICallId { get; set; }
        public int? SeverityScore { get; set; }
    }

    public class UpdateStatusRequest
    {
        public string Status { get; set; } = string.Empty;
    }
}
