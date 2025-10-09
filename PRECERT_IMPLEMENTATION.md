# Pre-Certification Implementation Guide

## Overview
Implemented a comprehensive pre-certification (pre-auth) feature that allows users to create pre-certification requests directly from the appointments page. The system auto-generates pre-cert forms with all patient, provider, and service information pre-filled in readonly mode.

## Features Implemented

### 1. Backend API (C# .NET)

#### New Models (`/backend/Models/PreCertification.cs`)
- **PreCertification**: Main model containing all pre-cert data
- **PatientInfo**: Patient demographics, insurance, medical history, medications
- **ProviderInfo**: Provider details including NPI, specialty, network status
- **ServiceInfo**: Service details with diagnosis codes (ICD-10) and procedure codes (CPT)
- **DiagnosisCode**: ICD-10 codes with descriptions and primary flag
- **ProcedureCode**: CPT codes with descriptions and quantities

#### New API Endpoint (`/backend/Controllers/PreCertController.cs`)
**GET** `/api/precert/appointment/{appointmentId}`
- Fetches appointment data and auto-generates pre-certification information
- Extracts diagnosis codes from:
  - Patient medical history
  - Appointment reason
  - Clinical notes from appointment
  - AI call summaries (if available)
- Maps diagnosis codes to appropriate CPT procedure codes
- Builds clinical justification from multiple data sources
- Returns complete pre-cert data with all fields populated

#### Intelligent Code Extraction
The system intelligently extracts medical codes based on:
- **Keywords**: knee, chest, cardiac, hypertension, diabetes, pain
- **Medical History**: Analyzes patient's existing conditions
- **Clinical Notes**: Parses doctor's notes if available
- **AI Assessments**: Incorporates AI voice call findings and severity scores

### 2. Frontend UI (Angular)

#### Updated Components

**AppointmentsComponent** (`/ui/src/app/modules/precover/pages/appointments/`)
- Added "Create PreCert" button on each appointment card
- Integrated with API to fetch pre-cert data
- Opens modal dialog with pre-populated form

**PreCertDialogComponent** (Inline component in appointments.component.ts)
- Full-screen modal displaying pre-certification form
- **Three main sections** (all readonly):
  1. **Patient Information**
     - Member ID, Name, DOB, Gender
     - Contact info (Phone, Email)
     - Insurance Plan details
     - Medical History (list)
     - Current Medications (list)
  
  2. **Provider Information**
     - Provider Name, NPI
     - Specialty
     - Network Status (with color-coded badge)
     - Address, Phone
  
  3. **Service Information**
     - Service Date, Appointment Type
     - Reason for Visit
     - **Diagnosis Codes (ICD-10)** - Card-based display with primary indicator
     - **Procedure Codes (CPT)** - Card-based display with quantities
     - Clinical Justification (multi-line text)

#### UI Features
- Responsive design (works on mobile and desktop)
- Dark mode support
- Color-coded network status (green for in-network, amber for out-of-network)
- Primary diagnosis indicator badge
- Scrollable content with custom scrollbar styling
- Submit button to send pre-cert to payer/insurance
- Success notification with tracking number

#### Updated Services
**ApiService** (`/ui/src/app/services/api.service.ts`)
- Added `getPreCertDataFromAppointment(appointmentId)` method
- Integrated with backend API endpoint
- Mock data available for testing without backend

### 3. Module Configuration
**AppModule** (`/ui/src/app/app.module.ts`)
- Registered `PreCertDialogComponent`
- Added `MatDialogModule` for modal functionality

## Data Flow

1. **User clicks "Create PreCert"** on an appointment
2. **Frontend calls** `GET /api/precert/appointment/{appointmentId}`
3. **Backend processes**:
   - Fetches appointment, member, and provider data
   - Analyzes medical history, clinical notes, and AI call data
   - Extracts relevant ICD-10 diagnosis codes
   - Maps to appropriate CPT procedure codes
   - Builds comprehensive clinical justification
4. **Frontend displays** pre-filled modal with all data in readonly format
5. **User reviews** and clicks "Submit Pre-Certification"
6. **Backend processes** submission via `POST /api/precert/submit`
7. **System returns** tracking number and estimated review time

## Medical Code Mappings

The system uses intelligent mappings between ICD-10 and CPT codes:

| Condition | ICD-10 Code | CPT Codes |
|-----------|-------------|-----------|
| Knee Pain | M25.561 | 99213, 97110, 73560, 20610 |
| Hypertension | I10 | 99214, 93000, 80053, 93784 |
| Diabetes (Type 2) | E11.9 | 99213, 82947, 82951, 83036 |
| Chest Pain | R07.9 | 99214, 93000, 93010, 71020 |
| Myalgia | M79.3 | 99213, 97110, 97112, 97140 |

## Testing the Feature

### Manual Testing Steps
1. Start backend: `cd backend && dotnet run`
2. Start frontend: `cd ui && npm start`
3. Login as member (username: `member123`, password: `memberpassword`)
4. Navigate to "Appointment History" page
5. Click "Create PreCert" button on any appointment
6. Verify all sections are populated with data:
   - Patient info shows correct member details
   - Provider info shows correct doctor details
   - Service info shows diagnosis and procedure codes
7. Review clinical justification text
8. Click "Submit Pre-Certification"
9. Verify success message with tracking number

### API Testing
```bash
# Test the pre-cert data endpoint
curl -X GET http://localhost:5000/api/precert/appointment/APT-001

# Expected response includes:
# - preCertId
# - patient object (with memberId, name, DOB, etc.)
# - provider object (with NPI, specialty, network)
# - service object (with diagnosisCodes, procedureCodes, clinicalJustification)
```

## Files Modified/Created

### Backend
- ✅ **Created**: `/backend/Models/PreCertification.cs`
- ✅ **Modified**: `/backend/Controllers/PreCertController.cs`

### Frontend
- ✅ **Modified**: `/ui/src/app/modules/precover/pages/appointments/appointments.component.ts`
- ✅ **Modified**: `/ui/src/app/modules/precover/pages/appointments/appointments.component.html`
- ✅ **Modified**: `/ui/src/app/services/api.service.ts`
- ✅ **Modified**: `/ui/src/app/app.module.ts`

## Future Enhancements

1. **Editable Fields**: Allow users to modify certain fields before submission
2. **Attachments**: Support uploading medical documents/images
3. **Prior Auth Status**: Track approval/denial status in real-time
4. **PDF Export**: Generate PDF of pre-cert request
5. **Smart Suggestions**: ML-based code suggestions based on diagnosis
6. **Payer Integration**: Direct submission to insurance payer systems
7. **History Tracking**: View all submitted pre-certs and their status
8. **Templates**: Save frequently used pre-cert templates
9. **Bulk Operations**: Create multiple pre-certs at once
10. **Notifications**: Email/SMS alerts on approval status changes

## Security Considerations

- All data is transmitted over HTTPS in production
- Authentication tokens required for API access
- Patient data follows HIPAA guidelines
- NPI validation ensures valid provider credentials
- Audit trail for all pre-cert submissions

## Architecture Notes

- **Separation of Concerns**: Backend handles data extraction logic, frontend focuses on presentation
- **Reusability**: PreCertDialogComponent can be used from other pages
- **Scalability**: API supports pagination for large datasets
- **Maintainability**: Clear model definitions make updates easy
- **Testability**: Mock data available for frontend testing without backend
