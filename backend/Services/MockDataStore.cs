using HealthNavigatorPro.API.Models;

namespace HealthNavigatorPro.API.Services
{
    public class MockDataStore
    {
        private static MockDataStore? _instance;
        private static readonly object _lock = new object();

        private readonly List<Member> _members;
        private readonly List<Provider> _providers;
        private readonly List<Appointment> _appointments;
        private readonly List<VitalsSample> _vitalsHistory;
        private readonly Dictionary<string, List<string>> _icdToCptMappings;
        private readonly Dictionary<string, AICallScript> _aiCallScripts;

        private MockDataStore()
        {
            _members = InitializeMembers();
            _providers = InitializeProviders();
            _appointments = InitializeAppointments();
            _vitalsHistory = new List<VitalsSample>();
            _icdToCptMappings = InitializeMedicalCodeMappings();
            _aiCallScripts = InitializeAIScripts();
        }

        public static MockDataStore Instance
        {
            get
            {
                if (_instance == null)
                {
                    lock (_lock)
                    {
                        _instance ??= new MockDataStore();
                    }
                }
                return _instance;
            }
        }

        private List<Member> InitializeMembers()
        {
            return new List<Member>
            {
                new Member
                {
                    MemberId = "MEM-2024-001",
                    Username = "member123",
                    Password = "memberpassword",
                    Name = "Rishabh Singh",
                    Email = "rishabh.singh@example.com",
                    Phone = "+91-9876543210",
                    DateOfBirth = new DateTime(1985, 3, 15),
                    Gender = "Male",
                    Plan = new InsurancePlan
                    {
                        PlanId = "PLAN-PREMIUM-001",
                        PlanName = "Premium Health Plus",
                        Coverage = "$500,000 Annual Maximum",
                        Deductible = "$1,500 / $3,000 Family",
                        CopayPrimary = "$20",
                        CopaySpecialist = "$40"
                    },
                    MedicalHistory = new List<string>
                    {
                        "Hypertension (diagnosed 2020)",
                        "Type 2 Diabetes (managed)",
                        "Previous knee injury (2019)",
                        "Seasonal allergies"
                    },
                    Allergies = new List<string> { "Penicillin", "Pollen" },
                    CurrentMedications = new List<Medication>
                    {
                        new Medication
                        {
                            Name = "Lisinopril",
                            Dosage = "10mg",
                            Frequency = "Once daily",
                            StartDate = new DateTime(2020, 6, 15)
                        },
                        new Medication
                        {
                            Name = "Metformin",
                            Dosage = "500mg",
                            Frequency = "Twice daily",
                            StartDate = new DateTime(2019, 4, 1)
                        }
                    },
                    VitalThresholds = new VitalThresholds
                    {
                        HeartRateMin = 60,
                        HeartRateMax = 105,
                        BloodPressureSysMax = 140,
                        BloodPressureDiaMax = 90,
                        SpO2Min = 94,
                        TemperatureMax = 99.5f
                    }
                }
            };
        }

        private List<Provider> InitializeProviders()
        {
            return new List<Provider>
            {
                new Provider
                {
                    ProviderId = "PROV-001",
                    Username = "provider123",
                    Password = "providerpassword",
                    Name = "Dr. Rajesh Sharma",
                    Specialty = "Cardiology",
                    Qualifications = new List<string> { "MD", "DM Cardiology", "FACC" },
                    YearsOfExperience = 15,
                    Location = new Location
                    {
                        Lat = 28.5355,
                        Lng = 77.3910,
                        Address = "Apollo Hospital, Sector 26, Noida",
                        Distance = 2.5
                    },
                    Rating = 4.8f,
                    ReviewCount = 245,
                    Network = "in-network",
                    ConsultationFee = 1500,
                    Languages = new List<string> { "English", "Hindi" },
                    Availability = GenerateAvailability()
                },
                new Provider
                {
                    ProviderId = "PROV-002",
                    Name = "Dr. Priya Patel",
                    Specialty = "Orthopedics",
                    Qualifications = new List<string> { "MS Orthopedics", "Fellowship in Joint Replacement" },
                    YearsOfExperience = 12,
                    Location = new Location
                    {
                        Lat = 28.5400,
                        Lng = 77.3950,
                        Address = "Max Hospital, Sector 19, Noida",
                        Distance = 3.2
                    },
                    Rating = 4.6f,
                    ReviewCount = 189,
                    Network = "in-network",
                    ConsultationFee = 1200,
                    Languages = new List<string> { "English", "Hindi", "Gujarati" }
                },
                new Provider
                {
                    ProviderId = "PROV-003",
                    Name = "Dr. Amit Kumar",
                    Specialty = "Internal Medicine",
                    Qualifications = new List<string> { "MD Internal Medicine" },
                    YearsOfExperience = 10,
                    Location = new Location
                    {
                        Lat = 28.5300,
                        Lng = 77.3850,
                        Address = "Fortis Hospital, Sector 62, Noida",
                        Distance = 4.1
                    },
                    Rating = 4.7f,
                    ReviewCount = 156,
                    Network = "in-network",
                    ConsultationFee = 1000
                },
                new Provider
                {
                    ProviderId = "PROV-004",
                    Name = "Dr. Sarah Johnson",
                    Specialty = "Dermatology",
                    Qualifications = new List<string> { "MD Dermatology", "Diploma in Aesthetic Medicine" },
                    YearsOfExperience = 8,
                    Location = new Location
                    {
                        Lat = 28.5450,
                        Lng = 77.4000,
                        Address = "Skin Care Clinic, Sector 18, Noida",
                        Distance = 2.8
                    },
                    Rating = 4.5f,
                    ReviewCount = 98,
                    Network = "out-of-network",
                    ConsultationFee = 2000
                },
                new Provider
                {
                    ProviderId = "PROV-005",
                    Name = "Dr. Mohammed Ali",
                    Specialty = "ENT",
                    Qualifications = new List<string> { "MS ENT", "Fellowship in Cochlear Implants" },
                    YearsOfExperience = 14,
                    Location = new Location
                    {
                        Lat = 28.5250,
                        Lng = 77.3800,
                        Address = "Metro Hospital, Sector 12, Noida",
                        Distance = 5.5
                    },
                    Rating = 4.4f,
                    ReviewCount = 134,
                    Network = "in-network",
                    ConsultationFee = 1100
                }
            };
        }

        private List<Appointment> InitializeAppointments()
        {
            return new List<Appointment>
            {
                new Appointment
                {
                    AppointmentId = "APT-001",
                    MemberId = "MEM-2024-001",
                    ProviderId = "PROV-002",
                    PatientName = "Rishabh Singh",
                    ProviderName = "Dr. Priya Patel",
                    ScheduledTime = DateTime.Now.AddDays(1).Date.AddHours(10),
                    Type = "Follow-up",
                    Status = "upcoming",
                    Specialty = "Orthopedics",
                    Location = "Max Hospital, Sector 19, Noida",
                    Reason = "Knee pain follow-up"
                }
            };
        }

        private List<TimeSlot> GenerateAvailability()
        {
            var slots = new List<TimeSlot>();
            var random = new Random();
            var today = DateTime.Today;

            for (int day = 0; day < 7; day++)
            {
                var date = today.AddDays(day);

                // Morning slots (9 AM - 12 PM)
                for (int hour = 9; hour < 12; hour++)
                {
                    slots.Add(new TimeSlot
                    {
                        Date = date,
                        StartTime = new TimeSpan(hour, 0, 0),
                        EndTime = new TimeSpan(hour, 30, 0),
                        IsAvailable = random.Next(0, 10) > 3
                    });

                    slots.Add(new TimeSlot
                    {
                        Date = date,
                        StartTime = new TimeSpan(hour, 30, 0),
                        EndTime = new TimeSpan(hour + 1, 0, 0),
                        IsAvailable = random.Next(0, 10) > 3
                    });
                }

                // Evening slots (3 PM - 6 PM)
                for (int hour = 15; hour < 18; hour++)
                {
                    slots.Add(new TimeSlot
                    {
                        Date = date,
                        StartTime = new TimeSpan(hour, 0, 0),
                        EndTime = new TimeSpan(hour, 30, 0),
                        IsAvailable = random.Next(0, 10) > 4
                    });
                }
            }

            return slots;
        }

        private Dictionary<string, List<string>> InitializeMedicalCodeMappings()
        {
            return new Dictionary<string, List<string>>
            {
                ["M25.561"] = new List<string> { "99213", "97110", "73560", "20610" }, // Knee pain
                ["I10"] = new List<string> { "99214", "93000", "80053", "93784" }, // Hypertension
                ["E11.9"] = new List<string> { "99213", "82947", "82951", "83036" }, // Type 2 Diabetes
                ["R07.9"] = new List<string> { "99214", "93000", "93010", "71020" }, // Chest pain
                ["M79.3"] = new List<string> { "99213", "97110", "97112", "97140" } // Myalgia
            };
        }

        private Dictionary<string, AICallScript> InitializeAIScripts()
        {
            return new Dictionary<string, AICallScript>
            {
                ["ElevatedHeartRate"] = new AICallScript
                {
                    AnomalyType = "ElevatedHeartRate",
                    Questions = new List<string>
                    {
                        "Hello, I noticed your heart rate is elevated. Are you currently exercising or doing any physical activity?",
                        "Are you experiencing any chest pain or discomfort?",
                        "Do you feel short of breath?",
                        "On a scale of 1 to 10, how would you rate your current discomfort?",
                        "Have you taken any medication in the last 4 hours?"
                    },
                    SpecialtyMapping = new Dictionary<string, string>
                    {
                        ["chest_pain"] = "Cardiology",
                        ["shortness_breath"] = "Cardiology",
                        ["default"] = "Internal Medicine"
                    }
                },
                ["HighBloodPressure"] = new AICallScript
                {
                    AnomalyType = "HighBloodPressure",
                    Questions = new List<string>
                    {
                        "Hello, your blood pressure reading is higher than normal. Are you experiencing any headache or dizziness?",
                        "Have you taken your blood pressure medication today?",
                        "Are you experiencing any vision problems or blurred vision?",
                        "Have you consumed any caffeine or alcohol in the last few hours?",
                        "Are you feeling stressed or anxious right now?"
                    },
                    SpecialtyMapping = new Dictionary<string, string>
                    {
                        ["vision_problems"] = "Cardiology",
                        ["severe_headache"] = "Internal Medicine",
                        ["default"] = "Internal Medicine"
                    }
                }
            };
        }

        // Data access methods
        public Member? GetMember(string memberId) => _members.FirstOrDefault(m => m.MemberId == memberId);
        public Member? GetMemberByUsername(string username) => _members.FirstOrDefault(m => m.Username == username);
        public Provider? GetProvider(string providerId) => _providers.FirstOrDefault(p => p.ProviderId == providerId);
        public Provider? GetProviderByUsername(string username) => _providers.FirstOrDefault(p => p.Username == username);
        public List<Provider> GetProviders(string? specialty = null)
        {
            if (string.IsNullOrEmpty(specialty))
                return _providers;
            return _providers.Where(p => p.Specialty.Equals(specialty, StringComparison.OrdinalIgnoreCase)).ToList();
        }
        public List<Appointment> GetMemberAppointments(string memberId) => _appointments.Where(a => a.MemberId == memberId).ToList();
        public List<Appointment> GetProviderAppointments(string providerId) => _appointments.Where(a => a.ProviderId == providerId).ToList();
        public Appointment? GetAppointment(string appointmentId) => _appointments.FirstOrDefault(a => a.AppointmentId == appointmentId);
        
        public Appointment CreateAppointment(Appointment appointment)
        {
            appointment.AppointmentId = $"APT-{DateTime.Now:yyyyMMddHHmmss}";
            _appointments.Add(appointment);
            return appointment;
        }

        public VitalsSample GenerateCurrentVitals(string memberId)
        {
            var member = GetMember(memberId);
            var random = new Random();
            var isAnomaly = random.Next(0, 10) > 7; // 30% chance of anomaly

            var vitals = new VitalsSample
            {
                Timestamp = DateTime.UtcNow,
                HeartRate = isAnomaly ? random.Next(106, 120) : random.Next(65, 85),
                SpO2 = random.Next(96, 99),
                BloodPressureSystolic = isAnomaly ? random.Next(141, 160) : random.Next(110, 125),
                BloodPressureDiastolic = random.Next(70, 85),
                Temperature = 98.6f + (float)(random.NextDouble() * 0.4 - 0.2),
                RespiratoryRate = random.Next(14, 18)
            };

            _vitalsHistory.Add(vitals);
            return vitals;
        }

        public AICallScript? GetAIScript(string anomalyType) => _aiCallScripts.GetValueOrDefault(anomalyType);
        public Dictionary<string, List<string>> GetMedicalCodeMappings() => _icdToCptMappings;
    }

    public class AICallScript
    {
        public string AnomalyType { get; set; } = string.Empty;
        public List<string> Questions { get; set; } = new();
        public Dictionary<string, string> SpecialtyMapping { get; set; } = new();
    }
}
