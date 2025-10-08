# Centralized Mock Data Management System

## Overview

This document describes the centralized mock data management system for the HealthNavigator Pro hackathon project. All mock data will be managed from a single point in the backend, ensuring consistency and easy maintenance.

## Architecture

```mermaid
graph TB
    subgraph "Frontend"
        A[Angular Components]
    end
    
    subgraph "Backend API"
        B[Controllers]
        C[Services]
    end
    
    subgraph "Mock Data Layer"
        D[MockDataStore - Singleton]
        E[Member Data]
        F[Provider Data]
        G[Appointment Data]
        H[Medical Codes]
        I[AI Scripts]
        J[Recovery Plans]
    end
    
    A --> B
    B --> C
    C --> D
    D --> E
    D --> F
    D --> G
    D --> H
    D --> I
    D --> J
```

## Mock Data Store Implementation

### 1. Core Mock Data Store Class

```csharp
// MockDataStore.cs
public sealed class MockDataStore
{
    private static readonly Lazy<MockDataStore> _instance = 
        new Lazy<MockDataStore>(() => new MockDataStore());
    
    public static MockDataStore Instance => _instance.Value;
    
    // Data Collections
    private readonly List<Member> _members;
    private readonly List<Provider> _providers;
    private readonly List<Appointment> _appointments;
    private readonly List<VitalsSample> _vitalsHistory;
    private readonly List<PreCertification> _preCertifications;
    private readonly List<RecoveryPlan> _recoveryPlans;
    private readonly Dictionary<string, List<string>> _icdToCptMappings;
    private readonly List<AICallScript> _aiCallScripts;
    
    private MockDataStore()
    {
        InitializeAllData();
    }
    
    private void InitializeAllData()
    {
        _members = MemberMockData.GetMembers();
        _providers = ProviderMockData.GetProviders();
        _appointments = AppointmentMockData.GetAppointments();
        _vitalsHistory = VitalsMockData.GetVitalsHistory();
        _preCertifications = new List<PreCertification>();
        _recoveryPlans = RecoveryPlanMockData.GetRecoveryPlans();
        _icdToCptMappings = MedicalCodeMappings.GetMappings();
        _aiCallScripts = AIScriptMockData.GetScripts();
    }
}
```

### 2. Member Mock Data

```csharp
// MemberMockData.cs
public static class MemberMockData
{
    public static List<Member> GetMembers()
    {
        return new List<Member>
        {
            new Member
            {
                MemberId = "MEM-2024-001",
                Username = "member123",
                Password = "memberpassword", // In production, this would be hashed
                Name = "Rishabh Singh",
                Email = "rishabh.singh@example.com",
                Phone = "+91-9876543210",
                DateOfBirth = new DateTime(1985, 3, 15),
                Gender = "Male",
                Address = new Address
                {
                    Street = "123 Health Street",
                    City = "Noida",
                    State = "Uttar Pradesh",
                    ZipCode = "201301",
                    Country = "India"
                },
                Plan = new InsurancePlan
                {
                    PlanId = "PLAN-PREMIUM-001",
                    PlanName = "Premium Health Plus",
                    Coverage = "$500,000 Annual Maximum",
                    Deductible = "$1,500 Individual / $3,000 Family",
                    CopayPrimary = "$20",
                    CopaySpecialist = "$40",
                    OutOfPocketMax = "$5,000"
                },
                MedicalHistory = new List<MedicalCondition>
                {
                    new MedicalCondition 
                    { 
                        Condition = "Hypertension",
                        DiagnosedDate = new DateTime(2020, 6, 10),
                        Status = "Managed",
                        Medications = new[] { "Lisinopril 10mg daily" }
                    },
                    new MedicalCondition 
                    { 
                        Condition = "Type 2 Diabetes",
                        DiagnosedDate = new DateTime(2019, 3, 22),
                        Status = "Controlled",
                        Medications = new[] { "Metformin 500mg twice daily" }
                    },
                    new MedicalCondition 
                    { 
                        Condition = "Previous knee injury",
                        DiagnosedDate = new DateTime(2019, 8, 15),
                        Status = "Resolved",
                        Medications = new string[] { }
                    }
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
}
```

### 3. Provider Mock Data

```csharp
// ProviderMockData.cs
public static class ProviderMockData
{
    public static List<Provider> GetProviders()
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
                Qualifications = new[] { "MD", "DM Cardiology", "FACC" },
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
                Network = NetworkType.InNetwork,
                ConsultationFee = 1500,
                Languages = new[] { "English", "Hindi" },
                Availability = GenerateAvailability(),
                AcceptedInsurance = new[] { "Premium Health Plus", "Standard Care", "Basic Coverage" }
            },
            new Provider
            {
                ProviderId = "PROV-002",
                Name = "Dr. Priya Patel",
                Specialty = "Orthopedics",
                Qualifications = new[] { "MS Orthopedics", "Fellowship in Joint Replacement" },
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
                Network = NetworkType.InNetwork,
                ConsultationFee = 1200,
                Languages = new[] { "English", "Hindi", "Gujarati" }
            },
            new Provider
            {
                ProviderId = "PROV-003",
                Name = "Dr. Amit Kumar",
                Specialty = "Internal Medicine",
                Qualifications = new[] { "MD Internal Medicine" },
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
                Network = NetworkType.InNetwork,
                ConsultationFee = 1000
            },
            new Provider
            {
                ProviderId = "PROV-004",
                Name = "Dr. Sarah Johnson",
                Specialty = "Dermatology",
                Qualifications = new[] { "MD Dermatology", "Diploma in Aesthetic Medicine" },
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
                Network = NetworkType.OutOfNetwork,
                ConsultationFee = 2000
            },
            new Provider
            {
                ProviderId = "PROV-005",
                Name = "Dr. Mohammed Ali",
                Specialty = "ENT",
                Qualifications = new[] { "MS ENT", "Fellowship in Cochlear Implants" },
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
                Network = NetworkType.InNetwork,
                ConsultationFee = 1100
            }
        };
    }
    
    private static List<TimeSlot> GenerateAvailability()
    {
        var slots = new List<TimeSlot>();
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
                    IsAvailable = Random.Shared.Next(0, 10) > 3 // 70% availability
                });
                
                slots.Add(new TimeSlot
                {
                    Date = date,
                    StartTime = new TimeSpan(hour, 30, 0),
                    EndTime = new TimeSpan(hour + 1, 0, 0),
                    IsAvailable = Random.Shared.Next(0, 10) > 3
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
                    IsAvailable = Random.Shared.Next(0, 10) > 4 // 60% availability
                });
            }
        }
        
        return slots;
    }
}
```

### 4. Vitals Mock Data

```csharp
// VitalsMockData.cs
public static class VitalsMockData
{
    public static List<VitalsSample> GetVitalsHistory()
    {
        var history = new List<VitalsSample>();
        var baseTime = DateTime.UtcNow.AddHours(-24);
        
        for (int i = 0; i < 288; i++) // 24 hours of data, every 5 minutes
        {
            var time = baseTime.AddMinutes(i * 5);
            var phase = Math.Sin(i * 0.1) * 5;
            
            history.Add(new VitalsSample
            {
                Timestamp = time,
                HeartRate = 72 + (int)phase + Random.Shared.Next(-2, 3),
                SpO2 = 97 + Random.Shared.Next(-1, 2),
                BloodPressureSystolic = 118 + (int)(phase * 0.5) + Random.Shared.Next(-3, 4),
                BloodPressureDiastolic = 76 + Random.Shared.Next(-2, 3),
                Temperature = 98.6f + (float)(Random.Shared.NextDouble() * 0.4 - 0.2),
                RespiratoryRate = 16 + Random.Shared.Next(-2, 3)
            });
        }
        
        return history;
    }
    
    public static VitalsSample GenerateCurrentVitals(VitalThresholds thresholds, bool simulateAnomaly = false)
    {
        var vitals = new VitalsSample
        {
            Timestamp = DateTime.UtcNow,
            HeartRate = simulateAnomaly ? 
                Random.Shared.Next(thresholds.HeartRateMax, thresholds.HeartRateMax + 20) :
                Random.Shared.Next(65, 85),
            SpO2 = Random.Shared.Next(96, 99),
            BloodPressureSystolic = simulateAnomaly ?
                Random.Shared.Next(thresholds.BloodPressureSysMax, thresholds.BloodPressureSysMax + 15) :
                Random.Shared.Next(110, 125),
            BloodPressureDiastolic = Random.Shared.Next(70, 85),
            Temperature = 98.6f + (float)(Random.Shared.NextDouble() * 0.4 - 0.2),
            RespiratoryRate = Random.Shared.Next(14, 18)
        };
        
        return vitals;
    }
}
```

### 5. AI Call Scripts Mock Data

```csharp
// AIScriptMockData.cs
public static class AIScriptMockData
{
    public static List<AICallScript> GetScripts()
    {
        return new List<AICallScript>
        {
            new AICallScript
            {
                ScriptId = "SCRIPT-HR-001",
                AnomalyType = "ElevatedHeartRate",
                InitialGreeting = "Hello, this is your AI health assistant. I noticed your heart rate is elevated. I'd like to ask you a few questions to better understand your current situation.",
                Questions = new List<AIQuestion>
                {
                    new AIQuestion 
                    { 
                        Id = "Q1",
                        Text = "Are you currently exercising or doing any physical activity?",
                        Type = QuestionType.YesNo,
                        FollowUpIfYes = "I understand. Your elevated heart rate may be due to physical activity. Please rest and we'll monitor your vitals.",
                        FollowUpIfNo = "I see. Let me ask you a few more questions."
                    },
                    new AIQuestion 
                    { 
                        Id = "Q2",
                        Text = "Are you experiencing any chest pain or discomfort?",
                        Type = QuestionType.YesNo,
                        FollowUpIfYes = "This is concerning. Can you describe the pain?",
                        FollowUpIfNo = "That's good to know."
                    },
                    new AIQuestion 
                    { 
                        Id = "Q3",
                        Text = "Do you feel short of breath?",
                        Type = QuestionType.YesNo
                    },
                    new AIQuestion 
                    { 
                        Id = "Q4",
                        Text = "On a scale of 1 to 10, with 10 being the worst, how would you rate your current discomfort?",
                        Type = QuestionType.Scale,
                        MinValue = 1,
                        MaxValue = 10
                    },
                    new AIQuestion 
                    { 
                        Id = "Q5",
                        Text = "Have you taken any medication in the last 4 hours?",
                        Type = QuestionType.YesNo,
                        FollowUpIfYes = "What medication did you take?"
                    }
                },
                ClosingStatement = "Thank you for answering these questions. Based on your responses, I'm going to recommend a specialist for you.",
                SpecialtyMapping = new Dictionary<string, string>
                {
                    ["chest_pain_yes"] = "Cardiology",
                    ["shortness_breath_yes"] = "Cardiology",
                    ["discomfort_high"] = "Cardiology",
                    ["default"] = "Internal Medicine"
                }
            },
            new AICallScript
            {
                ScriptId = "SCRIPT-BP-001",
                AnomalyType = "HighBloodPressure",
                InitialGreeting = "Hello, this is your AI health assistant. Your blood pressure reading is higher than normal. Let me ask you some questions to help assess your condition.",
                Questions = new List<AIQuestion>
                {
                    new AIQuestion 
                    { 
                        Id = "Q1",
                        Text = "Are you experiencing any headache or dizziness?",
                        Type = QuestionType.YesNo
                    },
                    new AIQuestion 
                    { 
                        Id = "Q2",
                        Text = "Have you taken your blood pressure medication today?",
                        Type = QuestionType.YesNo,
                        FollowUpIfNo = "It's important to take your medication as prescribed."
                    },
                    new AIQuestion 
                    { 
                        Id = "Q3",
                        Text = "Are you experiencing any vision problems or blurred vision?",
                        Type = QuestionType.YesNo
                    },
                    new AIQuestion 
                    { 
                        Id = "Q4",
                        Text = "Have you consumed any caffeine or alcohol in the last few hours?",
                        Type = QuestionType.YesNo
                    },
                    new AIQuestion 
                    { 
                        Id = "Q5",
                        Text = "Are you feeling stressed or anxious right now?",
                        Type = QuestionType.YesNo
                    }
                },
                ClosingStatement = "Based on your symptoms, I'll help you schedule an appointment with an appropriate specialist.",
                SpecialtyMapping = new Dictionary<string, string>
                {
                    ["vision_problems_yes"] = "Cardiology",
                    ["headache_severe"] = "Internal Medicine",
                    ["default"] = "Internal Medicine"
                }
            }
        };
    }
}
```

### 6. Medical Code Mappings

```csharp
// MedicalCodeMappings.cs
public static class MedicalCodeMappings
{
    public static Dictionary<string, List<string>> GetMappings()
    {
        return new Dictionary<string, List<string>>
        {
            // ICD-10 to CPT mappings
            ["M25.561"] = new List<string> // Pain in right knee
            { 
                "99213", // Office visit, established patient
                "97110", // Therapeutic exercises
                "73560", // Knee X-ray
                "20610"  // Arthrocentesis
            },
            ["I10"] = new List<string> // Essential hypertension
            { 
                "99214", // Office visit, moderate complexity
                "93000", // EKG
                "80053", // Comprehensive metabolic panel
                "93784"  // Ambulatory blood pressure monitoring
            },
            ["E11.9"] = new List<string> // Type 2 diabetes without complications
            { 
                "99213", // Office visit
                "82947", // Glucose test
                "82951", // Glucose tolerance test
                "83036", // Hemoglobin A1C
                "92012"  // Eye exam
            },
            ["R07.9"] = new List<string> // Chest pain, unspecified
            { 
                "99214", // Office visit
                "93000", // EKG
                "93010", // EKG interpretation
                "71020", // Chest X-ray
                "93350"  // Echocardiography
            },
            ["M79.3"] = new List<string> // Myalgia
            { 
                "99213", // Office visit
                "97110", // Therapeutic exercises
                "97112", // Neuromuscular reeducation
                "97140"  // Manual therapy
            }
        };
    }
    
    public static Dictionary<string, string> GetICDDescriptions()
    {
        return new Dictionary<string, string>
        {
            ["M25.561"] = "Pain in right knee",
            ["I10"] = "Essential (primary) hypertension",
            ["E11.9"] = "Type 2 diabetes mellitus without complications",
            ["R07.9"] = "Chest pain, unspecified",
            ["M79.3"] = "Myalgia, unspecified"
        };
    }
    
    public static Dictionary<string, CPTCodeInfo> GetCPTDescriptions()
    {
        return new Dictionary<string, CPTCodeInfo>
        {
            ["99213"] = new CPTCodeInfo 
            { 
                Code = "99213",
                Description = "Office visit, established patient, low complexity",
                Category = "E&M",
                EstimatedCost = 150
            },
            ["99214"] = new CPTCodeInfo 
            { 
                Code = "99214",
                Description = "Office visit, established patient, moderate complexity",
                Category = "E&M",
                EstimatedCost = 225
            },
            ["93000"] = new CPTCodeInfo 
            { 
                Code = "93000",
                Description = "Electrocardiogram, routine ECG with interpretation",
                Category = "Diagnostic",
                EstimatedCost = 100
            },
            ["97110"] = new CPTCodeInfo 
            { 
                Code = "97110",
                Description = "Therapeutic exercises, 15 minutes",
                Category = "Physical Therapy",
                EstimatedCost = 75
            }
        };
    }
}
```

### 7. Recovery Plan Mock Data

```csharp
// RecoveryPlanMockData.cs
public static class RecoveryPlanMockData
{
    public static List<RecoveryPlan> GetRecoveryPlans()
    {
        return new List<RecoveryPlan>
        {
            new RecoveryPlan
            {
                PlanId = "PLAN-001",
                MemberId = "MEM-2024-001",
                ProviderId = "PROV-002",
                Title = "Knee Rehabilitation Program",
                StartDate = DateTime.Today.AddDays(-14),
                DurationWeeks = 16,
                OverallProgress = 45,
                Milestones = new List<Milestone>
                {
                    new Milestone
                    {
                        Id = "M1",
                        Title = "Immediate Post-Op Recovery",
                        Description = "Rest, ice, compression, elevation. Gentle range of motion exercises.",
                        WeekRange = "Weeks 1-2",
                        Status = MilestoneStatus.Completed,
                        Progress = 100,
                        CompletedDate = DateTime.Today.AddDays(-7)
                    },
                    new Milestone
                    {
                        Id = "M2",
                        Title = "Early Rehabilitation",
                        Description = "Begin physical therapy, increase range of motion, start weight bearing.",
                        WeekRange = "Weeks 3-6",
                        Status = MilestoneStatus.InProgress,
                        Progress = 65,
                        TargetDate = DateTime.Today.AddDays(14)
                    },
                    new Milestone
                    {
                        Id = "M3",
                        Title = "Strength Building",
                        Description = "Progressive resistance training, balance exercises.",
                        WeekRange = "Weeks 7-10",
                        Status = MilestoneStatus.Pending,
                        Progress = 0,
                        TargetDate = DateTime.Today.AddDays(42)
                    },
                    new Milestone
                    {
                        Id = "M4",
                        Title = "Return to Activity",
                        Description = "Sport-specific training, full range of motion, normal activities.",
                        WeekRange = "Weeks 11-16",
                        Status = MilestoneStatus.Pending,
                        Progress = 0,
                        TargetDate = DateTime.Today.AddDays(98)
                    }
                },
                ActionItems = new List<ActionItem>
                {
                    new ActionItem
                    {
                        Id = "A1",
                        Title = "Take prescribed pain medication",
                        Description = "Ibuprofen 400mg every 6 hours as needed",
                        Category = ActionCategory.Medication,
                        DueDate = DateTime.Today,
                        Priority = Priority.High,
                        Completed = true,
                        CompletedDate = DateTime.Today.AddHours(-2)
                    },
                    new ActionItem
                    {
                        Id = "A2",
                        Title = "Physical therapy exercises",
                        Description = "Complete prescribed exercises 3 times daily",
                        Category = ActionCategory.Exercise,
                        DueDate = DateTime.Today,
                        Priority = Priority.High,
                        Completed = false,
                        RecurringDays = new[] { 1, 2, 3, 4, 5, 6, 7 }
                    },
                    new ActionItem
                    {
                        Id = "A3",
                        Title = "Follow-up appointment",
                        Description = "Visit Dr. Patel for progress evaluation",
                        Category = ActionCategory.FollowUp,
                        DueDate = DateTime.Today.AddDays(3),
                        Priority = Priority.Medium,
                        Completed = false
                    },
                    new ActionItem
                    {
                        Id = "A4",
                        Title = "Ice application",
                        Description = "Apply ice pack for 20 minutes, 3 times daily",
                        Category = ActionCategory.Lifestyle,
                        DueDate = DateTime.Today,
                        Priority = Priority.Medium,
                        Completed = true
                    }
                }
            }
        };
    }
}
```

## API Access Pattern

### Service Layer Usage

```csharp
// Example service using the mock data store
public class MemberService : IMemberService
{
    private readonly MockDataStore _dataStore;
    
    public MemberService()
    {
        _dataStore = MockDataStore.Instance;
    }
    
    public async Task<Member> GetMemberAsync(string memberId)
    {
        // Simulate async operation
        await Task.Delay(100);
        
        return _dataStore.GetMember(memberId);
    }
    
    public async Task<List<VitalsSample>> GetVitalsHistoryAsync(string memberId, DateTime from, DateTime to)
    {
        await Task.Delay(100);
        
        return _dataStore.GetVitalsHistory(memberId)
            .Where(v => v.Timestamp >= from && v.Timestamp <= to)
            .ToList();
    }
    
    public async Task<VitalsSample> GetCurrentVitalsAsync(string memberId)
    {
        await Task.Delay(50);
        
        var member = _dataStore.GetMember(memberId);
        var simulateAnomaly = DateTime.Now.Minute % 10 == 0; // Anomaly every 10 minutes for demo
        
        return VitalsMockData.GenerateCurrentVitals(member.VitalThresholds, simulateAnomaly);
    }
}
```

## Benefits of Centralized Mock Data

1. **Single Source of Truth**: All mock data is defined in one place
2. **Consistency**: Ensures data relationships are maintained
3. **Easy Updates**: Change data in one location affects entire application
4. **Realistic Scenarios**: Pre-defined scenarios for demo purposes
5. **Predictable Behavior**: Controlled randomization for consistent demos
6. **Easy Transition**: Simple to replace with real database later

## Demo Scenarios

### Scenario 1: Elevated Heart Rate → Cardiology Appointment
- Member: Rishabh Singh
- Trigger: Heart rate > 105 bpm
- AI Call: Detects chest discomfort
- Outcome: Books appointment with Dr. Sharma (Cardiologist)

### Scenario 2: High Blood Pressure → Internal Medicine
- Member: Rishabh Singh  
- Trigger: BP > 140/90
- AI Call: Identifies medication non-compliance
- Outcome: Books appointment with Dr. Kumar (Internal Medicine)

### Scenario 3: Knee Pain Follow-up → Orthopedics
- Member: Rishabh Singh
- Trigger: Recovery plan check-in
- AI Call: Assesses pain level
- Outcome: Books follow-up with Dr. Patel (Orthopedics)

## Configuration

```json
// appsettings.json
{
  "MockDataSettings": {
    "EnableMockData": true,
    "SimulateNetworkDelay": true,
    "NetworkDelayMs": 500,
    "AnomalyFrequencyMinutes": 10,
    "DemoMode": true,
    "RandomSeed": 12345 // For predictable randomization
  }
}
```

This centralized mock data system ensures all data is managed from a single point, making it easy to maintain consistency and control the demo flow during the hackathon presentation.
