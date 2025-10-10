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
        private readonly List<PreCertification> _preCertifications;
        private readonly List<ClinicalNotes> _clinicalNotes;

        private MockDataStore()
        {
            _members = InitializeMembers();
            _providers = InitializeProviders();
            _appointments = InitializeAppointments();
            _vitalsHistory = new List<VitalsSample>();
            _icdToCptMappings = InitializeMedicalCodeMappings();
            _aiCallScripts = InitializeAIScripts();
            _preCertifications = new List<PreCertification>();
            _clinicalNotes = new List<ClinicalNotes>();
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
                // Member 1: Rishabh Singh - Existing patient with multiple conditions
                new Member
                {
                    MemberId = "MEM-2024-001",
                    Username = "rishabh",
                    Password = "member123",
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
                },
                
                // Member 2: Priya Sharma - Young professional with minor health issues
                new Member
                {
                    MemberId = "MEM-2024-002",
                    Username = "priya",
                    Password = "member123",
                    Name = "Priya Sharma",
                    Email = "priya.sharma@example.com",
                    Phone = "+91-9876543211",
                    DateOfBirth = new DateTime(1992, 7, 22),
                    Gender = "Female",
                    Plan = new InsurancePlan
                    {
                        PlanId = "PLAN-STANDARD-001",
                        PlanName = "Standard Health",
                        Coverage = "$250,000 Annual Maximum",
                        Deductible = "$2,500 / $5,000 Family",
                        CopayPrimary = "$30",
                        CopaySpecialist = "$50"
                    },
                    MedicalHistory = new List<string>
                    {
                        "Migraine headaches",
                        "PCOS (diagnosed 2021)",
                        "Anxiety disorder (mild)"
                    },
                    Allergies = new List<string> { "Dust mites", "Shellfish" },
                    CurrentMedications = new List<Medication>
                    {
                        new Medication
                        {
                            Name = "Sumatriptan",
                            Dosage = "50mg",
                            Frequency = "As needed for migraines"
                        },
                        new Medication
                        {
                            Name = "Birth Control",
                            Dosage = "Daily",
                            Frequency = "Once daily"
                        }
                    },
                    VitalThresholds = new VitalThresholds
                    {
                        HeartRateMin = 55,
                        HeartRateMax = 95,
                        BloodPressureSysMax = 125,
                        BloodPressureDiaMax = 80,
                        SpO2Min = 96,
                        TemperatureMax = 99.0f
                    }
                },
                
                // Member 3: Amit Kumar - Senior citizen with chronic conditions
                new Member
                {
                    MemberId = "MEM-2024-003",
                    Username = "amit",
                    Password = "member123",
                    Name = "Amit Kumar",
                    Email = "amit.kumar@example.com",
                    Phone = "+91-9876543212",
                    DateOfBirth = new DateTime(1958, 11, 5),
                    Gender = "Male",
                    Plan = new InsurancePlan
                    {
                        PlanId = "PLAN-GOLD-001",
                        PlanName = "Gold Senior Care",
                        Coverage = "$750,000 Annual Maximum",
                        Deductible = "$1,000 / $2,000 Family",
                        CopayPrimary = "$15",
                        CopaySpecialist = "$30"
                    },
                    MedicalHistory = new List<string>
                    {
                        "Coronary artery disease",
                        "Type 2 Diabetes (15 years)",
                        "Hypertension (10 years)",
                        "Arthritis",
                        "Cataract surgery (2022)"
                    },
                    Allergies = new List<string> { "Aspirin", "Latex" },
                    CurrentMedications = new List<Medication>
                    {
                        new Medication
                        {
                            Name = "Metformin",
                            Dosage = "500mg",
                            Frequency = "Twice daily"
                        },
                        new Medication
                        {
                            Name = "Atorvastatin",
                            Dosage = "40mg",
                            Frequency = "Once daily at bedtime"
                        },
                        new Medication
                        {
                            Name = "Amlodipine",
                            Dosage = "5mg",
                            Frequency = "Once daily"
                        },
                        new Medication
                        {
                            Name = "Aspirin",
                            Dosage = "81mg",
                            Frequency = "Once daily"
                        }
                    },
                    VitalThresholds = new VitalThresholds
                    {
                        HeartRateMin = 55,
                        HeartRateMax = 85,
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
                // Provider 1: Cardiology - for chest pain, heart issues
                new Provider
                {
                    ProviderId = "PROV-001",
                    Username = "rajesh",
                    Password = "doctor123",
                    Name = "Dr. Rajesh Sharma",
                    Specialty = "Cardiology",
                    Qualifications = new List<string> { "MD", "DM Cardiology", "FACC" },
                    YearsOfExperience = 15,
                    Location = new Location
                    {
                        Lat = 28.5450,
                        Lng = 77.3980,
                        Address = "Apollo Hospital, Sector 26, Noida",
                        Distance = 2.5
                    },
                    Rating = 4.8f,
                    ReviewCount = 245,
                    Network = "in-network",
                    ConsultationFee = 1500,
                    Languages = new List<string> { "English", "Hindi" },
                    Availability = GenerateDynamicAvailability()
                },
                // Provider 2: Orthopedics - for joint pain, bone issues
                new Provider
                {
                    ProviderId = "PROV-002",
                    Username = "priyapatel",
                    Password = "doctor123",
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
                    Languages = new List<string> { "English", "Hindi", "Gujarati" },
                    Availability = GenerateDynamicAvailability()
                },
                // Internal Medicine / General Physician - for fever, general illness
                new Provider
                {
                    ProviderId = "PROV-003",
                    Username = "amitkumar",
                    Password = "doctor123",
                    Name = "Dr. Amit Kumar",
                    Specialty = "Internal Medicine",
                    Qualifications = new List<string> { "MD Internal Medicine", "MRCP" },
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
                    ConsultationFee = 1000,
                    Languages = new List<string> { "English", "Hindi" },
                    Availability = GenerateDynamicAvailability()
                },
                // Dermatology - for skin issues, rash
                new Provider
                {
                    ProviderId = "PROV-004",
                    Username = "sarah",
                    Password = "doctor123",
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
                    ConsultationFee = 2000,
                    Languages = new List<string> { "English", "Hindi" },
                    Availability = GenerateDynamicAvailability()
                },
                // ENT - for throat pain, ear issues, cough
                new Provider
                {
                    ProviderId = "PROV-005",
                    Username = "mohammed",
                    Password = "doctor123",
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
                    ConsultationFee = 1100,
                    Languages = new List<string> { "English", "Hindi", "Urdu" },
                    Availability = GenerateDynamicAvailability()
                },
                // Pulmonology - for breathing issues, cough, asthma
                new Provider
                {
                    ProviderId = "PROV-006",
                    Username = "neha",
                    Password = "doctor123",
                    Name = "Dr. Neha Gupta",
                    Specialty = "Pulmonology",
                    Qualifications = new List<string> { "MD Pulmonology", "FCCP" },
                    YearsOfExperience = 11,
                    Location = new Location
                    {
                        Lat = 28.5380,
                        Lng = 77.3890,
                        Address = "Yatharth Hospital, Sector 110, Noida",
                        Distance = 3.5
                    },
                    Rating = 4.6f,
                    ReviewCount = 112,
                    Network = "in-network",
                    ConsultationFee = 1300,
                    Languages = new List<string> { "English", "Hindi" },
                    Availability = GenerateDynamicAvailability()
                },
                // Gastroenterology - for stomach pain, digestion issues
                new Provider
                {
                    ProviderId = "PROV-007",
                    Username = "vikram",
                    Password = "doctor123",
                    Name = "Dr. Vikram Singh",
                    Specialty = "Gastroenterology",
                    Qualifications = new List<string> { "MD", "DM Gastroenterology" },
                    YearsOfExperience = 13,
                    Location = new Location
                    {
                        Lat = 28.5420,
                        Lng = 77.3920,
                        Address = "Jaypee Hospital, Sector 128, Noida",
                        Distance = 4.8
                    },
                    Rating = 4.7f,
                    ReviewCount = 178,
                    Network = "out-of-network",
                    ConsultationFee = 1800,
                    Languages = new List<string> { "English", "Hindi", "Punjabi" },
                    Availability = GenerateDynamicAvailability()
                },
                // Neurology - for headache, migraine, dizziness
                new Provider
                {
                    ProviderId = "PROV-008",
                    Username = "ananya",
                    Password = "doctor123",
                    Name = "Dr. Ananya Reddy",
                    Specialty = "Neurology",
                    Qualifications = new List<string> { "MD Neurology", "FAAN" },
                    YearsOfExperience = 16,
                    Location = new Location
                    {
                        Lat = 28.5280,
                        Lng = 77.3780,
                        Address = "Kailash Hospital, Sector 27, Noida",
                        Distance = 3.8
                    },
                    Rating = 4.9f,
                    ReviewCount = 203,
                    Network = "in-network",
                    ConsultationFee = 1600,
                    Languages = new List<string> { "English", "Hindi", "Telugu" },
                    Availability = GenerateDynamicAvailability()
                },
                // Pediatrics - for children's issues
                new Provider
                {
                    ProviderId = "PROV-009",
                    Username = "ritu",
                    Password = "doctor123",
                    Name = "Dr. Ritu Malhotra",
                    Specialty = "Pediatrics",
                    Qualifications = new List<string> { "MD Pediatrics", "Fellowship in Neonatology" },
                    YearsOfExperience = 9,
                    Location = new Location
                    {
                        Lat = 28.5330,
                        Lng = 77.3830,
                        Address = "Cloudnine Hospital, Sector 51, Noida",
                        Distance = 2.9
                    },
                    Rating = 4.8f,
                    ReviewCount = 221,
                    Network = "in-network",
                    ConsultationFee = 1100,
                    Languages = new List<string> { "English", "Hindi" },
                    Availability = GenerateDynamicAvailability()
                },
                // General Physician - for general issues, fever, cold
                new Provider
                {
                    ProviderId = "PROV-010",
                    Username = "suresh",
                    Password = "doctor123",
                    Name = "Dr. Suresh Verma",
                    Specialty = "General Physician",
                    Qualifications = new List<string> { "MBBS", "MD General Medicine" },
                    YearsOfExperience = 18,
                    Location = new Location
                    {
                        Lat = 28.5310,
                        Lng = 77.3810,
                        Address = "Prakash Hospital, Sector 30, Noida",
                        Distance = 2.2
                    },
                    Rating = 4.5f,
                    ReviewCount = 287,
                    Network = "in-network",
                    ConsultationFee = 800,
                    Languages = new List<string> { "English", "Hindi" },
                    Availability = GenerateDynamicAvailability()
                }
            };
        }

        private List<Appointment> InitializeAppointments()
        {
            return new List<Appointment>
            {
                // Rishabh Singh (MEM-2024-001) - Multiple conditions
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
                },
                new Appointment
                {
                    AppointmentId = "APT-002",
                    MemberId = "MEM-2024-001",
                    ProviderId = "PROV-001",
                    PatientName = "Rishabh Singh",
                    ProviderName = "Dr. Rajesh Sharma",
                    ScheduledTime = DateTime.Now.AddDays(3).Date.AddHours(14),
                    Type = "Check-up",
                    Status = "upcoming",
                    Specialty = "Cardiology",
                    Location = "Apollo Hospital, Sector 26, Noida",
                    Reason = "Routine cardiac check-up for hypertension"
                },
                new Appointment
                {
                    AppointmentId = "APT-003",
                    MemberId = "MEM-2024-001",
                    ProviderId = "PROV-003",
                    PatientName = "Rishabh Singh",
                    ProviderName = "Dr. Amit Kumar",
                    ScheduledTime = DateTime.Now.AddDays(-5).Date.AddHours(11),
                    Type = "Consultation",
                    Status = "completed",
                    Specialty = "Internal Medicine",
                    Location = "Fortis Hospital, Sector 62, Noida",
                    Reason = "Diabetes management"
                },
                
                // Priya Sharma (MEM-2024-002) - Migraines & PCOS
                new Appointment
                {
                    AppointmentId = "APT-004",
                    MemberId = "MEM-2024-002",
                    ProviderId = "PROV-008",
                    PatientName = "Priya Sharma",
                    ProviderName = "Dr. Ananya Reddy",
                    ScheduledTime = DateTime.Now.Date.AddHours(15),
                    Type = "Consultation",
                    Status = "upcoming",
                    Specialty = "Neurology",
                    Location = "Kailash Hospital, Sector 27, Noida",
                    Reason = "Chronic migraine treatment"
                },
                new Appointment
                {
                    AppointmentId = "APT-005",
                    MemberId = "MEM-2024-002",
                    ProviderId = "PROV-003",
                    PatientName = "Priya Sharma",
                    ProviderName = "Dr. Amit Kumar",
                    ScheduledTime = DateTime.Now.AddDays(7).Date.AddHours(10),
                    Type = "Follow-up",
                    Status = "upcoming",
                    Specialty = "Internal Medicine",
                    Location = "Fortis Hospital, Sector 62, Noida",
                    Reason = "PCOS management"
                },
                
                // Amit Kumar (MEM-2024-003) - Senior with multiple conditions
                new Appointment
                {
                    AppointmentId = "APT-006",
                    MemberId = "MEM-2024-003",
                    ProviderId = "PROV-001",
                    PatientName = "Amit Kumar",
                    ProviderName = "Dr. Rajesh Sharma",
                    ScheduledTime = DateTime.Now.Date.AddHours(11),
                    Type = "Check-up",
                    Status = "upcoming",
                    Specialty = "Cardiology",
                    Location = "Apollo Hospital, Sector 26, Noida",
                    Reason = "Heart disease monitoring"
                },
                new Appointment
                {
                    AppointmentId = "APT-007",
                    MemberId = "MEM-2024-003",
                    ProviderId = "PROV-002",
                    PatientName = "Amit Kumar",
                    ProviderName = "Dr. Priya Patel",
                    ScheduledTime = DateTime.Now.AddDays(2).Date.AddHours(9),
                    Type = "Follow-up",
                    Status = "upcoming",
                    Specialty = "Orthopedics",
                    Location = "Max Hospital, Sector 19, Noida",
                    Reason = "Arthritis pain management"
                },
                new Appointment
                {
                    AppointmentId = "APT-008",
                    MemberId = "MEM-2024-003",
                    ProviderId = "PROV-010",
                    PatientName = "Amit Kumar",
                    ProviderName = "Dr. Suresh Verma",
                    ScheduledTime = DateTime.Now.AddDays(-3).Date.AddHours(10),
                    Type = "Consultation",
                    Status = "completed",
                    Specialty = "General Physician",
                    Location = "Prakash Hospital, Sector 30, Noida",
                    Reason = "General health check-up"
                }
            };
        }

        private List<TimeSlot> GenerateDynamicAvailability()
        {
            var slots = new List<TimeSlot>();
            var today = DateTime.Today;
            var tomorrow = today.AddDays(1);

            // 4 slots for today
            var todayTimes = new[]
            {
                new TimeSpan(10, 0, 0),  // 10:00 AM
                new TimeSpan(11, 30, 0),  // 11:30 AM
                new TimeSpan(15, 0, 0),  // 3:00 PM
                new TimeSpan(16, 30, 0)   // 4:30 PM
            };

            foreach (var time in todayTimes)
            {
                slots.Add(new TimeSlot
                {
                    Date = today,
                    StartTime = time,
                    EndTime = time.Add(TimeSpan.FromMinutes(30)),
                    IsAvailable = true
                });
            }

            // 4 slots for tomorrow
            var tomorrowTimes = new[]
            {
                new TimeSpan(9, 0, 0),   // 9:00 AM
                new TimeSpan(10, 30, 0),  // 10:30 AM
                new TimeSpan(14, 0, 0),  // 2:00 PM
                new TimeSpan(15, 30, 0)   // 3:30 PM
            };

            foreach (var time in tomorrowTimes)
            {
                slots.Add(new TimeSlot
                {
                    Date = tomorrow,
                    StartTime = time,
                    EndTime = time.Add(TimeSpan.FromMinutes(30)),
                    IsAvailable = true
                });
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
        
        // Intelligent provider search based on symptoms/conditions
        public List<string> GetRecommendedSpecialties(string searchQuery)
        {
            if (string.IsNullOrEmpty(searchQuery))
                return new List<string>();

            var query = searchQuery.ToLower();
            var specialties = new List<string>();

            // Cardiology
            if (query.Contains("chest pain") || query.Contains("heart") || query.Contains("cardiac") || 
                query.Contains("chest") || query.Contains("palpitation") || query.Contains("angina"))
            {
                specialties.Add("Cardiology");
            }

            // ENT
            if (query.Contains("throat") || query.Contains("ear") || query.Contains("nose") || 
                query.Contains("sinus") || query.Contains("tonsil") || query.Contains("hearing"))
            {
                specialties.Add("ENT");
            }

            // Pulmonology
            if (query.Contains("breathing") || query.Contains("cough") || query.Contains("asthma") || 
                query.Contains("lung") || query.Contains("respiratory") || query.Contains("shortness of breath"))
            {
                specialties.Add("Pulmonology");
            }

            // Gastroenterology
            if (query.Contains("stomach") || query.Contains("abdomen") || query.Contains("digestion") || 
                query.Contains("nausea") || query.Contains("diarrhea") || query.Contains("constipation") ||
                query.Contains("stomach pain") || query.Contains("belly"))
            {
                specialties.Add("Gastroenterology");
            }

            // Neurology
            if (query.Contains("headache") || query.Contains("migraine") || query.Contains("dizz") || 
                query.Contains("seizure") || query.Contains("numbness") || query.Contains("head"))
            {
                specialties.Add("Neurology");
            }

            // Orthopedics
            if (query.Contains("knee") || query.Contains("joint") || query.Contains("bone") || 
                query.Contains("fracture") || query.Contains("arthritis") || query.Contains("back pain") ||
                query.Contains("neck pain") || query.Contains("shoulder") || query.Contains("hip"))
            {
                specialties.Add("Orthopedics");
            }

            // Dermatology
            if (query.Contains("skin") || query.Contains("rash") || query.Contains("acne") || 
                query.Contains("itch") || query.Contains("allergy") || query.Contains("hair") || query.Contains("nail"))
            {
                specialties.Add("Dermatology");
            }

            // Pediatrics
            if (query.Contains("child") || query.Contains("baby") || query.Contains("infant") || 
                query.Contains("pediatric") || query.Contains("kid"))
            {
                specialties.Add("Pediatrics");
            }

            // General Physician / Internal Medicine for fever, cold, flu, general illness
            if (query.Contains("fever") || query.Contains("cold") || query.Contains("flu") || 
                query.Contains("tired") || query.Contains("fatigue") || query.Contains("weakness") ||
                query.Contains("general") || query.Contains("checkup") || query.Contains("sick"))
            {
                specialties.Add("General Physician");
                specialties.Add("Internal Medicine");
            }

            // If no specific match, suggest general physician
            if (specialties.Count == 0)
            {
                specialties.Add("General Physician");
                specialties.Add("Internal Medicine");
            }

            return specialties;
        }
        
        // PreCertification methods
        public List<PreCertification> GetPreCertifications(string? memberId = null)
        {
            if (string.IsNullOrEmpty(memberId))
                return _preCertifications;
            return _preCertifications.Where(pc => pc.MemberId == memberId).ToList();
        }
        
        public PreCertification? GetPreCertification(string preCertId) => _preCertifications.FirstOrDefault(pc => pc.PreCertId == preCertId);
        
        public PreCertification AddPreCertification(PreCertification preCert)
        {
            _preCertifications.Add(preCert);
            return preCert;
        }
        
        public PreCertification UpdatePreCertificationStatus(string preCertId, string status)
        {
            var preCert = GetPreCertification(preCertId);
            if (preCert != null)
            {
                preCert.Status = status;
            }
            return preCert!;
        }
        
        // Get patient details by patient ID (for provider view)
        public Member? GetMemberByPatientId(string patientId)
        {
            // PatientId format: PAT-xxx maps to MEM-2024-xxx
            // PAT-001 → MEM-2024-001
            string memberId;
            if (patientId.StartsWith("PAT-"))
            {
                var idNumber = patientId.Replace("PAT-", "");
                memberId = $"MEM-2024-{idNumber}";
            }
            else if (patientId.StartsWith("MEM-"))
            {
                // Already in member format
                memberId = patientId;
            }
            else
            {
                memberId = patientId;
            }
            
            return GetMember(memberId);
        }
        
        // Clinical Notes Management
        public void SaveClinicalNotes(ClinicalNotes notes)
        {
            // Remove existing notes with same ID if updating
            var existing = _clinicalNotes.FirstOrDefault(n => n.NotesId == notes.NotesId);
            if (existing != null)
            {
                _clinicalNotes.Remove(existing);
            }
            
            notes.LastModifiedDate = DateTime.Now;
            _clinicalNotes.Add(notes);
        }
        
        public ClinicalNotes? GetClinicalNotesByAppointment(string appointmentId)
        {
            return _clinicalNotes.FirstOrDefault(n => n.AppointmentId == appointmentId);
        }
        
        public List<ClinicalNotes> GetClinicalNotesByPatient(string memberId)
        {
            return _clinicalNotes.Where(n => n.MemberId == memberId).OrderByDescending(n => n.VisitDate).ToList();
        }
        
        public List<ClinicalNotes> GetClinicalNotesByProvider(string providerId)
        {
            return _clinicalNotes.Where(n => n.ProviderId == providerId).OrderByDescending(n => n.VisitDate).ToList();
        }
    }

    public class AICallScript
    {
        public string AnomalyType { get; set; } = string.Empty;
        public List<string> Questions { get; set; } = new();
        public Dictionary<string, string> SpecialtyMapping { get; set; } = new();
    }
}
