# HealthNavigator Pro - Low Level Design Document

## 1. Backend Architecture (.NET Core)

### 1.1 Project Structure

```
HealthNavigatorPro.Backend/
├── HealthNavigatorPro.API/              # Web API Project
│   ├── Controllers/
│   │   ├── AuthController.cs
│   │   ├── MemberController.cs
│   │   ├── ProviderController.cs
│   │   ├── AppointmentController.cs
│   │   ├── VitalsController.cs
│   │   ├── PreCertController.cs
│   │   └── AIController.cs
│   ├── Middleware/
│   │   ├── AuthenticationMiddleware.cs
│   │   └── ErrorHandlingMiddleware.cs
│   ├── Hubs/
│   │   └── HealthHub.cs                 # SignalR Hub
│   ├── Program.cs
│   └── appsettings.json
├── HealthNavigatorPro.Core/             # Business Logic
│   ├── Services/
│   │   ├── MemberService.cs
│   │   ├── ProviderService.cs
│   │   ├── AppointmentService.cs
│   │   ├── VitalsMonitorService.cs
│   │   ├── AIVoiceCallService.cs
│   │   ├── SymptomAnalysisService.cs
│   │   ├── PreCertGenerationService.cs
│   │   └── RecoveryPlanService.cs
│   ├── Interfaces/
│   │   └── [Service Interfaces]
│   └── Models/
│       └── [Domain Models]
├── HealthNavigatorPro.Data/             # Data Layer
│   ├── MockData/
│   │   ├── MockDataStore.cs
│   │   ├── MemberMockData.cs
│   │   ├── ProviderMockData.cs
│   │   ├── AppointmentMockData.cs
│   │   └── MedicalCodeMappings.cs
│   └── Repositories/
│       └── [Repository Classes]
└── HealthNavigatorPro.Tests/            # Unit Tests
```

### 1.2 Core Models

```csharp
// Member.cs
public class Member
{
    public string MemberId { get; set; }
    public string Name { get; set; }
    public string Email { get; set; }
    public string Phone { get; set; }
    public InsurancePlan Plan { get; set; }
    public List<string> MedicalHistory { get; set; }
    public VitalThresholds Thresholds { get; set; }
    public List<Appointment> Appointments { get; set; }
    public RecoveryPlan ActiveRecoveryPlan { get; set; }
}

// Provider.cs
public class Provider
{
    public string ProviderId { get; set; }
    public string Name { get; set; }
    public string Specialty { get; set; }
    public Location Location { get; set; }
    public float Rating { get; set; }
    public NetworkType Network { get; set; }
    public List<TimeSlot> Availability { get; set; }
}

// Appointment.cs
public class Appointment
{
    public string AppointmentId { get; set; }
    public string MemberId { get; set; }
    public string ProviderId { get; set; }
    public DateTime ScheduledTime { get; set; }
    public AppointmentStatus Status { get; set; }
    public AICallSummary CallSummary { get; set; }
    public ClinicalNotes Notes { get; set; }
    public PreCertification PreCert { get; set; }
}

// AICallSummary.cs
public class AICallSummary
{
    public string CallId { get; set; }
    public DateTime CallTime { get; set; }
    public List<Question> QuestionsAsked { get; set; }
    public List<string> SymptomsReported { get; set; }
    public string RecommendedSpecialty { get; set; }
    public int SeverityScore { get; set; }
    public string TranscriptText { get; set; }
}

// PreCertification.cs
public class PreCertification
{
    public string PreCertId { get; set; }
    public string AppointmentId { get; set; }
    public MemberInfo MemberInfo { get; set; }
    public ProviderInfo ProviderInfo { get; set; }
    public List<ICDCode> DiagnosisCodes { get; set; }
    public List<CPTCode> ProcedureCodes { get; set; }
    public string ClinicalJustification { get; set; }
    public PreCertStatus Status { get; set; }
}

// RecoveryPlan.cs
public class RecoveryPlan
{
    public string PlanId { get; set; }
    public string MemberId { get; set; }
    public string ProviderId { get; set; }
    public string Title { get; set; }
    public DateTime StartDate { get; set; }
    public int DurationWeeks { get; set; }
    public List<Milestone> Milestones { get; set; }
    public List<ActionItem> ActionItems { get; set; }
    public float OverallProgress { get; set; }
}
```

## 2. Mock Data Store Implementation

```csharp
// MockDataStore.cs
public class MockDataStore : IMockDataStore
{
    private static MockDataStore _instance;
    private static readonly object _lock = new object();
    
    private List<Member> _members;
    private List<Provider> _providers;
    private List<Appointment> _appointments;
    private List<PreCertification> _preCerts;
    private List<RecoveryPlan> _recoveryPlans;
    private Dictionary<string, List<string>> _icdToCptMappings;
    
    private MockDataStore()
    {
        InitializeData();
    }
    
    public static MockDataStore Instance
    {
        get
        {
            if (_instance == null)
            {
                lock (_lock)
                {
                    if (_instance == null)
                    {
                        _instance = new MockDataStore();
                    }
                }
            }
            return _instance;
        }
    }
    
    private void InitializeData()
    {
        InitializeMembers();
        InitializeProviders();
        InitializeMedicalCodeMappings();
        InitializeAppointments();
        InitializeRecoveryPlans();
    }
    
    private void InitializeMembers()
    {
        _members = new List<Member>
        {
            new Member
            {
                MemberId = "MEM-2024-001",
                Name = "Rishabh Singh",
                Email = "rishabh@example.com",
                Phone = "+91-9876543210",
                Plan = new InsurancePlan
                {
                    PlanName = "Premium Health Plus",
                    Coverage = "$500,000 Annual Maximum",
                    Deductible = "$1,500 / $3,000 Family"
                },
                MedicalHistory = new List<string>
                {
                    "Hypertension (diagnosed 2020)",
                    "Type 2 Diabetes (managed)",
                    "Previous knee injury (2019)",
                    "Seasonal allergies"
                },
                Thresholds = new VitalThresholds
                {
                    HeartRateMax = 105,
                    BloodPressureSysMax = 140,
                    BloodPressureDiaMax = 90,
                    SpO2Min = 94
                }
            }
        };
    }
    
    private void InitializeProviders()
    {
        _providers = new List<Provider>
        {
            new Provider
            {
                ProviderId = "PROV-001",
                Name = "Dr. Sharma",
                Specialty = "Cardiology",
                Location = new Location { Lat = 28.5355, Lng = 77.3910 },
                Rating = 4.8f,
                Network = NetworkType.InNetwork
            },
            new Provider
            {
                ProviderId = "PROV-002",
                Name = "Dr. Patel",
                Specialty = "Orthopedics",
                Location = new Location { Lat = 28.5400, Lng = 77.3950 },
                Rating = 4.6f,
                Network = NetworkType.InNetwork
            },
            new Provider
            {
                ProviderId = "PROV-003",
                Name = "Dr. Kumar",
                Specialty = "Internal Medicine",
                Location = new Location { Lat = 28.5300, Lng = 77.3850 },
                Rating = 4.7f,
                Network = NetworkType.InNetwork
            }
        };
    }
    
    private void InitializeMedicalCodeMappings()
    {
        _icdToCptMappings = new Dictionary<string, List<string>>
        {
            ["M25.561"] = new List<string> { "99213", "97110", "73560" }, // Knee pain
            ["I10"] = new List<string> { "99214", "93000" }, // Hypertension
            ["E11.9"] = new List<string> { "99213", "82947", "82951" }, // Type 2 Diabetes
            ["R07.9"] = new List<string> { "99214", "93000", "93010" }, // Chest pain
            ["M79.3"] = new List<string> { "99213", "97110" } // Unspecified myalgia
        };
    }
}
```

## 3. Service Implementations

### 3.1 AI Voice Call Service

```csharp
public class AIVoiceCallService : IAIVoiceCallService
{
    private readonly IMockDataStore _dataStore;
    private readonly List<AICallScript> _callScripts;
    
    public AIVoiceCallService(IMockDataStore dataStore)
    {
        _dataStore = dataStore;
        _callScripts = InitializeCallScripts();
    }
    
    public async Task<AICallResponse> InitiateCallAsync(string memberId, VitalAnomaly anomaly)
    {
        var member = await _dataStore.GetMemberAsync(memberId);
        var script = GetScriptForAnomaly(anomaly);
        
        // Simulate call flow
        var responses = new List<QuestionResponse>();
        foreach (var question in script.Questions)
        {
            var response = await SimulateUserResponse(question);
            responses.Add(response);
        }
        
        var analysis = AnalyzeResponses(responses, member.MedicalHistory);
        var providers = await _dataStore.GetProvidersAsync(analysis.RecommendedSpecialty);
        
        return new AICallResponse
        {
            CallId = Guid.NewGuid().ToString(),
            MemberId = memberId,
            Transcript = GenerateTranscript(script, responses),
            SymptomsIdentified = analysis.Symptoms,
            RecommendedSpecialty = analysis.RecommendedSpecialty,
            SuggestedProviders = providers.Take(3).ToList(),
            SeverityScore = analysis.SeverityScore,
            RequiresImmediate = analysis.SeverityScore > 7
        };
    }
    
    private List<AICallScript> InitializeCallScripts()
    {
        return new List<AICallScript>
        {
            new AICallScript
            {
                AnomalyType = "ElevatedHeartRate",
                Questions = new List<AIQuestion>
                {
                    new AIQuestion { Text = "Are you currently exercising or doing physical activity?", Type = "YesNo" },
                    new AIQuestion { Text = "Are you experiencing chest pain or discomfort?", Type = "YesNo" },
                    new AIQuestion { Text = "Do you feel shortness of breath?", Type = "YesNo" },
                    new AIQuestion { Text = "On a scale of 1-10, how would you rate your discomfort?", Type = "Scale" }
                }
            },
            new AICallScript
            {
                AnomalyType = "HighBloodPressure",
                Questions = new List<AIQuestion>
                {
                    new AIQuestion { Text = "Are you feeling any headache or dizziness?", Type = "YesNo" },
                    new AIQuestion { Text = "Have you taken your blood pressure medication today?", Type = "YesNo" },
                    new AIQuestion { Text = "Are you experiencing any vision problems?", Type = "YesNo" },
                    new AIQuestion { Text = "Do you have any chest pain or palpitations?", Type = "YesNo" }
                }
            }
        };
    }
}
```

### 3.2 Symptom Analysis Service

```csharp
public class SymptomAnalysisService : ISymptomAnalysisService
{
    private readonly Dictionary<string, SpecialtyKeywords> _specialtyMappings;
    
    public SymptomAnalysisService()
    {
        _specialtyMappings = InitializeSpecialtyMappings();
    }
    
    public SpecialtyRecommendation AnalyzeSymptoms(List<string> symptoms, List<string> medicalHistory)
    {
        var scores = new Dictionary<string, float>();
        
        foreach (var symptom in symptoms)
        {
            foreach (var mapping in _specialtyMappings)
            {
                var score = CalculateRelevanceScore(symptom, mapping.Value.Keywords);
                if (score > 0)
                {
                    scores[mapping.Key] = scores.GetValueOrDefault(mapping.Key) + score;
                }
            }
        }
        
        // Consider medical history
        foreach (var history in medicalHistory)
        {
            if (history.Contains("heart", StringComparison.OrdinalIgnoreCase))
                scores["Cardiology"] = scores.GetValueOrDefault("Cardiology") + 2;
            if (history.Contains("diabetes", StringComparison.OrdinalIgnoreCase))
                scores["Internal Medicine"] = scores.GetValueOrDefault("Internal Medicine") + 2;
        }
        
        var topSpecialty = scores.OrderByDescending(x => x.Value).FirstOrDefault();
        
        return new SpecialtyRecommendation
        {
            Specialty = topSpecialty.Key ?? "General Practice",
            ConfidenceScore = topSpecialty.Value,
            AlternativeSpecialties = scores.OrderByDescending(x => x.Value)
                .Skip(1).Take(2)
                .Select(x => x.Key).ToList()
        };
    }
    
    private Dictionary<string, SpecialtyKeywords> InitializeSpecialtyMappings()
    {
        return new Dictionary<string, SpecialtyKeywords>
        {
            ["Cardiology"] = new SpecialtyKeywords
            {
                Keywords = new[] { "chest pain", "heart", "palpitations", "shortness of breath", "cardiac" },
                Weight = 1.5f
            },
            ["Orthopedics"] = new SpecialtyKeywords
            {
                Keywords = new[] { "knee", "joint", "arthritis", "back pain", "fracture", "bone" },
                Weight = 1.3f
            },
            ["Internal Medicine"] = new SpecialtyKeywords
            {
                Keywords = new[] { "fever", "fatigue", "general", "blood pressure", "diabetes" },
                Weight = 1.0f
            }
        };
    }
}
```

### 3.3 Pre-Certification Generation Service

```csharp
public class PreCertGenerationService : IPreCertGenerationService
{
    private readonly IMockDataStore _dataStore;
    
    public async Task<PreCertification> GeneratePreCertAsync(string appointmentId)
    {
        var appointment = await _dataStore.GetAppointmentAsync(appointmentId);
        var member = await _dataStore.GetMemberAsync(appointment.MemberId);
        var provider = await _dataStore.GetProviderAsync(appointment.ProviderId);
        
        var icdCodes = ExtractICDCodes(appointment.Notes, appointment.CallSummary);
        var cptCodes = await _dataStore.GetCPTCodesForICDAsync(icdCodes.Select(i => i.Code).ToList());
        
        return new PreCertification
        {
            PreCertId = GeneratePreCertId(),
            AppointmentId = appointmentId,
            MemberInfo = new MemberInfo
            {
                Name = member.Name,
                MemberId = member.MemberId,
                PlanName = member.Plan.PlanName,
                GroupNumber = "GRP-12345"
            },
            ProviderInfo = new ProviderInfo
            {
                Name = provider.Name,
                NPI = GenerateNPI(provider.ProviderId),
                Specialty = provider.Specialty,
                TaxId = "TAX-98765"
            },
            DiagnosisCodes = icdCodes,
            ProcedureCodes = cptCodes,
            ClinicalJustification = GenerateJustification(appointment, icdCodes),
            EstimatedCost = CalculateEstimatedCost(cptCodes),
            Status = PreCertStatus.Draft,
            CreatedDate = DateTime.UtcNow
        };
    }
    
    private List<ICDCode> ExtractICDCodes(ClinicalNotes notes, AICallSummary callSummary)
    {
        var codes = new List<ICDCode>();
        var text = $"{notes?.Text} {string.Join(" ", callSummary?.SymptomsReported ?? new List<string>())}".ToLower();
        
        // Keyword-based ICD extraction
        if (text.Contains("knee pain"))
            codes.Add(new ICDCode { Code = "M25.561", Description = "Pain in right knee" });
        
        if (text.Contains("chest pain"))
            codes.Add(new ICDCode { Code = "R07.9", Description = "Chest pain, unspecified" });
        
        if (text.Contains("hypertension") || text.Contains("high blood pressure"))
            codes.Add(new ICDCode { Code = "I10", Description = "Essential (primary) hypertension" });
        
        if (text.Contains("diabetes"))
            codes.Add(new ICDCode { Code = "E11.9", Description = "Type 2 diabetes mellitus without complications" });
        
        return codes;
    }
}
```

## 4. API Endpoints Specification

### 4.1 Authentication Endpoints

```yaml
POST /api/auth/login
  Request:
    {
      "username": "string",
      "password": "string"
    }
  Response:
    {
      "token": "string",
      "refreshToken": "string",
      "role": "member|provider",
      "userId": "string",
      "expiresIn": 3600
    }

POST /api/auth/refresh
  Request:
    {
      "refreshToken": "string"
    }
```

### 4.2 Member Endpoints

```yaml
GET /api/members/{memberId}
  Headers: Authorization: Bearer {token}
  Response: Member object

GET /api/members/{memberId}/vitals
  Query: ?from={date}&to={date}
  Response: Array of VitalsSample

POST /api/members/{memberId}/vitals/anomaly
  Request:
    {
      "type": "ElevatedHeartRate|HighBloodPressure",
      "value": 120,
      "timestamp": "2024-10-08T10:30:00Z"
    }

GET /api/members/{memberId}/appointments
  Response: Array of Appointment objects

GET /api/members/{memberId}/recovery-plan
  Response: RecoveryPlan object
```

### 4.3 AI Service Endpoints

```yaml
POST /api/ai/voice-call
  Request:
    {
      "memberId": "string",
      "anomalyType": "string",
      "currentVitals": {}
    }
  Response:
    {
      "callId": "string",
      "status": "initiated"
    }

POST /api/ai/analyze-symptoms
  Request:
    {
      "symptoms": ["string"],
      "medicalHistory": ["string"]
    }
  Response:
    {
      "recommendedSpecialty": "string",
      "urgencyLevel": "low|medium|high"
    }
```

## 5. Frontend Integration Requirements

### 5.1 New Services Required

- **VoiceCallService**: Handle AI voice call interactions
- **RealTimeService**: SignalR integration for live updates
- **MockDataService**: Centralized mock data access

### 5.2 Component Updates

- **Dashboard**: Add anomaly notification handler
- **Monitor**: Real-time vitals from backend
- **Search**: Integration with AI recommendation
- **Provider Details**: Display AI call summary

### 5.3 State Management Updates

- Migrate from local state to centralized store
- Add real-time update handlers
- Implement optimistic updates for better UX

## 6. Deployment Configuration

### 6.1 Docker Configuration

```dockerfile
# Backend Dockerfile
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 80

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["HealthNavigatorPro.API/HealthNavigatorPro.API.csproj", "HealthNavigatorPro.API/"]
RUN dotnet restore "HealthNavigatorPro.API/HealthNavigatorPro.API.csproj"
COPY . .
WORKDIR "/src/HealthNavigatorPro.API"
RUN dotnet build "HealthNavigatorPro.API.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "HealthNavigatorPro.API.csproj" -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "HealthNavigatorPro.API.dll"]
```

### 6.2 Environment Configuration

```json
// appsettings.json
{
  "ConnectionStrings": {
    "DefaultConnection": "InMemory"
  },
  "Jwt": {
    "Key": "your-secret-key-here-min-32-characters",
    "Issuer": "HealthNavigatorPro",
    "Audience": "HealthNavigatorProUsers"
  },
  "MockData": {
    "EnableMockData": true,
    "SimulateDelay": true,
    "DelayMilliseconds": 500
  }
}
```

## 7. Summary of Required Changes

### 7.1 Immediate Changes

1. **Backend Creation**: Implement .NET Core API with mock data store
2. **API Integration**: Update Angular services to use backend APIs
3. **Real-time Updates**: Implement SignalR for live vitals
4. **Voice Call UI**: Create voice call interface component
5. **Centralized Data**: Move all mock data to backend

### 7.2 Future Enhancements

1. **Database Integration**: Replace mock store with actual database
2. **AI Service Integration**: Connect to real AI services
3. **Authentication**: Implement proper JWT authentication
4. **Monitoring**: Add application insights and logging
5. **Testing**: Comprehensive unit and integration tests
