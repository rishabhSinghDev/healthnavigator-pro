# Backend API Test Guide

## Backend Status: ✅ RUNNING

The backend is successfully running on **http://localhost:5000**

## Test Credentials

### Member Login
- Username: `member123`
- Password: `memberpassword`

### Provider Login
- Username: `provider123`
- Password: `providerpassword`

## API Endpoints Available

### 1. Authentication
```bash
# Login as Member
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"member123","password":"memberpassword"}'

# Login as Provider
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"provider123","password":"providerpassword"}'
```

### 2. Member APIs
```bash
# Get Member Profile
curl http://localhost:5000/api/members/MEM-2024-001

# Get Current Vitals
curl http://localhost:5000/api/members/MEM-2024-001/vitals/current

# Get Appointments
curl http://localhost:5000/api/members/MEM-2024-001/appointments

# Get Recovery Plan
curl http://localhost:5000/api/members/MEM-2024-001/recovery-plan
```

### 3. Provider APIs
```bash
# Get All Providers
curl http://localhost:5000/api/providers

# Get Providers by Specialty
curl "http://localhost:5000/api/providers?specialty=Cardiology"

# Get Provider Details
curl http://localhost:5000/api/providers/PROV-001
```

### 4. AI Voice Call APIs
```bash
# Initiate AI Call
curl -X POST http://localhost:5000/api/ai/voice-call \
  -H "Content-Type: application/json" \
  -d '{
    "memberId": "MEM-2024-001",
    "anomalyType": "ElevatedHeartRate",
    "currentVitals": {}
  }'

# Check Call Status (replace CALL-ID with actual call ID)
curl http://localhost:5000/api/ai/voice-call/CALL-ID/status
```

### 5. Appointment Booking
```bash
# Book Appointment
curl -X POST http://localhost:5000/api/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "memberId": "MEM-2024-001",
    "providerId": "PROV-001",
    "providerName": "Dr. Rajesh Sharma",
    "specialty": "Cardiology",
    "scheduledTime": "2024-10-09T10:00:00",
    "type": "AI Recommended",
    "reason": "Elevated heart rate detected",
    "severityScore": 7
  }'
```

## Swagger UI

You can also explore and test the API using Swagger UI:
**http://localhost:5000/swagger**

## Frontend Integration Status

The frontend API service has been updated to use the real backend. The application should now:

1. ✅ Authenticate with the backend
2. ✅ Fetch member profiles from backend
3. ✅ Get real-time vitals (simulated)
4. ✅ Initiate AI voice calls through backend
5. ✅ Book appointments via backend API

## Testing the Full Flow

1. **Open the Angular app**: http://localhost:4200
2. **Login as member**: Use `member123` / `memberpassword`
3. **Wait for anomaly**: Should appear after 5 seconds
4. **Click "Yes, I need assistance"**: This will trigger the AI call
5. **Complete the voice call**: The system will recommend a provider
6. **Book appointment**: Appointment will be saved in backend

## Mock Data Available

### Members
- Rishabh Singh (MEM-2024-001)

### Providers
1. Dr. Rajesh Sharma - Cardiology
2. Dr. Priya Patel - Orthopedics
3. Dr. Amit Kumar - Internal Medicine
4. Dr. Sarah Johnson - Dermatology
5. Dr. Mohammed Ali - ENT

### Pre-configured Scenarios
1. **Elevated Heart Rate** → Cardiology recommendation
2. **High Blood Pressure** → Internal Medicine recommendation

## Troubleshooting

### If backend is not responding:
1. Check if it's still running in the terminal
2. Restart with: `cd backend && dotnet run --urls http://localhost:5000`

### If frontend can't connect:
1. Check CORS is configured correctly
2. Verify API service is not in mock mode
3. Check browser console for errors

## Next Steps

The backend is fully functional with:
- ✅ Authentication with JWT
- ✅ Member management
- ✅ Provider search
- ✅ AI voice call simulation
- ✅ Appointment booking
- ✅ Recovery plans
- ✅ CORS configured for Angular

The system is ready for the hackathon demo!
