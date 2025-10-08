using Microsoft.AspNetCore.Mvc;
using HealthNavigatorPro.API.Services;

namespace HealthNavigatorPro.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProvidersController : ControllerBase
    {
        private readonly MockDataStore _dataStore;

        public ProvidersController()
        {
            _dataStore = MockDataStore.Instance;
        }

        [HttpGet]
        public IActionResult GetProviders([FromQuery] string? specialty, [FromQuery] double? lat, [FromQuery] double? lng)
        {
            var providers = _dataStore.GetProviders(specialty);
            
            return Ok(providers.Select(p => new
            {
                providerId = p.ProviderId,
                name = p.Name,
                specialty = p.Specialty,
                location = new
                {
                    lat = p.Location.Lat,
                    lng = p.Location.Lng,
                    address = p.Location.Address,
                    distance = p.Location.Distance
                },
                rating = p.Rating,
                network = p.Network,
                distance = p.Location.Distance
            }));
        }

        [HttpGet("{providerId}")]
        public IActionResult GetProvider(string providerId)
        {
            var provider = _dataStore.GetProvider(providerId);
            if (provider == null)
                return NotFound();

            return Ok(new
            {
                provider.ProviderId,
                provider.Name,
                provider.Specialty,
                provider.Qualifications,
                provider.YearsOfExperience,
                provider.Location,
                provider.Rating,
                provider.ReviewCount,
                provider.Network,
                provider.ConsultationFee,
                provider.Languages,
                provider.Availability
            });
        }

        [HttpGet("{providerId}/appointments")]
        public IActionResult GetProviderAppointments(string providerId, [FromQuery] string? date, [FromQuery] string? status)
        {
            var appointments = _dataStore.GetProviderAppointments(providerId);
            
            if (!string.IsNullOrEmpty(status))
            {
                appointments = appointments.Where(a => a.Status == status).ToList();
            }

            return Ok(appointments.Select(a => new
            {
                id = a.AppointmentId,
                patientName = a.PatientName,
                time = a.ScheduledTime.ToString("h:mm tt"),
                type = a.Type,
                status = a.Status,
                date = a.ScheduledTime.ToString("yyyy-MM-dd"),
                reason = a.Reason,
                severityScore = a.SeverityScore
            }));
        }

        [HttpGet("{providerId}/availability")]
        public IActionResult GetAvailability(string providerId, [FromQuery] string? date)
        {
            var provider = _dataStore.GetProvider(providerId);
            if (provider == null)
                return NotFound();

            var availability = provider.Availability;
            
            if (!string.IsNullOrEmpty(date) && DateTime.TryParse(date, out var targetDate))
            {
                availability = availability.Where(a => a.Date.Date == targetDate.Date).ToList();
            }

            return Ok(availability);
        }
    }
}
