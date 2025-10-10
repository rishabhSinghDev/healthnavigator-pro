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
        public IActionResult GetProviders([FromQuery] string? specialty, [FromQuery] string? query, [FromQuery] double? lat, [FromQuery] double? lng)
        {
            Console.WriteLine($"🔍 ProvidersController.GetProviders called");
            Console.WriteLine($"   Query: '{query}'");
            Console.WriteLine($"   Specialty: '{specialty}'");
            
            List<Models.Provider> providers;
            
            // Intelligent search based on symptoms/conditions
            if (!string.IsNullOrEmpty(query))
            {
                Console.WriteLine($"   ✅ Using intelligent search with query: '{query}'");
                var recommendedSpecialties = _dataStore.GetRecommendedSpecialties(query);
                Console.WriteLine($"   Recommended specialties: {string.Join(", ", recommendedSpecialties)}");
                
                providers = _dataStore.GetProviders();
                Console.WriteLine($"   Total providers in system: {providers.Count}");
                
                // Filter by recommended specialties and rank them
                var rankedProviders = providers
                    .Where(p => recommendedSpecialties.Contains(p.Specialty))
                    .Select(p => new
                    {
                        Provider = p,
                        Relevance = recommendedSpecialties.IndexOf(p.Specialty) // Lower index = higher relevance
                    })
                    .OrderBy(x => x.Relevance)
                    .ThenByDescending(x => x.Provider.Rating)
                    .ThenBy(x => x.Provider.Location.Distance)
                    .Select(x => x.Provider)
                    .ToList();
                
                Console.WriteLine($"   Ranked providers: {rankedProviders.Count}");
                
                // Return top 2 most relevant in-network, then others
                var inNetwork = rankedProviders.Where(p => p.Network == "in-network").Take(2).ToList();
                var outNetwork = rankedProviders.Where(p => p.Network == "out-of-network").Take(2).ToList();
                
                Console.WriteLine($"   In-network: {inNetwork.Count}, Out-of-network: {outNetwork.Count}");
                
                providers = inNetwork.Concat(outNetwork).ToList();
                Console.WriteLine($"   📊 Returning {providers.Count} providers");
            }
            else if (!string.IsNullOrEmpty(specialty))
            {
                Console.WriteLine($"   Using specialty filter: '{specialty}'");
                providers = _dataStore.GetProviders(specialty);
            }
            else
            {
                Console.WriteLine($"   No filter - returning all providers");
                providers = _dataStore.GetProviders();
            }
            
            return Ok(providers.Select(p => new
            {
                providerId = p.ProviderId,
                name = p.Name,
                specialty = p.Specialty,
                qualifications = p.Qualifications,
                yearsOfExperience = p.YearsOfExperience,
                location = new
                {
                    lat = p.Location.Lat,
                    lng = p.Location.Lng,
                    address = p.Location.Address,
                    distance = p.Location.Distance
                },
                rating = p.Rating,
                reviewCount = p.ReviewCount,
                network = p.Network,
                consultationFee = p.ConsultationFee,
                languages = p.Languages,
                availability = p.Availability,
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
                memberId = a.MemberId,  // Added for patient details navigation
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
