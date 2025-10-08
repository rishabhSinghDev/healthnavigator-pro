# UI Integration Guide

## Overview
This guide provides step-by-step instructions for integrating the new backend services with your existing Angular UI.

## New Files Created

### 1. Services
- **`/ui/src/app/services/api.service.ts`** - Central API service for all backend calls
- **`/ui/src/app/services/voice-call.service.ts`** - Voice call management service

### 2. Components
- **`/ui/src/app/components/voice-call/`** - Voice call interface component
  - `voice-call.component.ts`
  - `voice-call.component.html`
  - `voice-call.component.scss`
- **`/ui/src/app/components/anomaly-dialog/`** - Anomaly notification dialog
  - `anomaly-dialog.component.ts`

### 3. Updated Components
- **`/ui/src/app/modules/precover/pages/dashboard/dashboard-updated.component.ts`** - Enhanced dashboard with API integration

## Integration Steps

### Step 1: Install Required Dependencies

```bash
cd ui
npm install @angular/common/http --save
```

### Step 2: Update App Module

Add the new services and HTTP client to your app module:

```typescript
// app.module.ts
import { HttpClientModule } from '@angular/common/http';
import { ApiService } from './services/api.service';
import { VoiceCallService } from './services/voice-call.service';

@NgModule({
  imports: [
    // ... existing imports
    HttpClientModule
  ],
  providers: [
    ApiService,
    VoiceCallService
  ]
})
export class AppModule { }
```

### Step 3: Update Dashboard Component

Replace the existing dashboard component with the updated version:

```bash
# Backup existing dashboard
cp src/app/modules/precover/pages/dashboard/dashboard.component.ts \
   src/app/modules/precover/pages/dashboard/dashboard.component.backup.ts

# Use the updated version
cp src/app/modules/precover/pages/dashboard/dashboard-updated.component.ts \
   src/app/modules/precover/pages/dashboard/dashboard.component.ts
```

### Step 4: Add Voice Call Component to Dashboard Template

Update `dashboard.component.html` to include the voice call and anomaly dialog:

```html
<!-- Add at the top of dashboard.component.html -->
<app-voice-call></app-voice-call>

<app-anomaly-dialog 
  [show]="showAnomalyDialog"
  [anomalyType]="currentAnomaly?.type"
  [anomalyValue]="currentAnomaly?.value"
  (response)="handleAnomalyResponse($event)"
  (dismiss)="dismissNotification()">
</app-anomaly-dialog>

<!-- Rest of your existing dashboard HTML -->
```

### Step 5: Update PreCover Module

Add the new components to the PreCover module:

```typescript
// precover.module.ts
import { VoiceCallComponent } from '../../components/voice-call/voice-call.component';
import { AnomalyDialogComponent } from '../../components/anomaly-dialog/anomaly-dialog.component';

@NgModule({
  imports: [
    // ... existing imports
    VoiceCallComponent,
    AnomalyDialogComponent
  ]
})
export class PreCoverModule { }
```

## API Service Configuration

### Mock Mode vs Backend Mode

The API service is currently in **mock mode**. To switch to real backend:

1. Open `/ui/src/app/services/api.service.ts`
2. Change line 10:
```typescript
private mockMode = false; // Set to false to use real backend
```
3. Ensure your backend is running on `http://localhost:5000`

### Environment Configuration

Create environment files for different configurations:

```typescript
// environments/environment.ts (development)
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000/api',
  mockMode: true
};

// environments/environment.prod.ts (production)
export const environment = {
  production: true,
  apiUrl: 'https://your-api-domain.com/api',
  mockMode: false
};
```

## Key Features Integration

### 1. Anomaly Detection Flow

```typescript
// The flow is now automated in dashboard component:
1. Vitals monitoring every 10 seconds
2. Automatic anomaly detection
3. Show dialog to user
4. If user needs help → Initiate AI voice call
5. AI assessment → Provider recommendation
6. Auto-book appointment if severity >= 7
```

### 2. Voice Call Integration

The voice call service handles:
- Speech recognition (Web Speech API)
- Text-to-speech for AI responses
- Question-answer flow
- Symptom analysis
- Provider recommendation
- Appointment booking

### 3. Real-time Updates

Currently using polling. To switch to SignalR when backend is ready:

```typescript
// Install SignalR client
npm install @microsoft/signalr

// Create real-time service
import * as signalR from '@microsoft/signalr';

const connection = new signalR.HubConnectionBuilder()
  .withUrl('http://localhost:5000/healthhub')
  .build();
```

## Component Communication Flow

```mermaid
graph LR
    A[Dashboard] --> B[API Service]
    A --> C[Voice Call Service]
    C --> B
    A --> D[Anomaly Dialog]
    D --> C
    C --> E[Voice Call Component]
    B --> F[Backend API]
```

## Testing the Integration

### 1. Test Anomaly Detection
```typescript
// Force an anomaly for testing
localStorage.removeItem('anomalyShown');
// Reload the page
// Wait 5 seconds for anomaly notification
```

### 2. Test Voice Call
```typescript
// Click "Yes, I need assistance" on anomaly dialog
// Voice call interface should appear
// If no microphone, it will use simulated responses
```

### 3. Test Appointment Booking
```typescript
// Complete voice call assessment
// Click book appointment button
// Check appointments page for new appointment
```

## Troubleshooting

### Issue: Voice Call Not Working
**Solution**: Check browser permissions for microphone access. The app will fallback to text simulation if speech API is not available.

### Issue: API Calls Failing
**Solution**: Ensure `mockMode = true` in api.service.ts if backend is not running.

### Issue: Anomaly Not Showing
**Solution**: Clear localStorage:
```javascript
localStorage.removeItem('anomalyShown');
location.reload();
```

## Next Steps

### Required Updates for Other Components

1. **Search Component** (`/autonav/search/`)
   - Replace hardcoded providers with API call
   - Add AI recommendation display
   - Update booking to use API service

2. **Provider Dashboard**
   - Display AI call summaries
   - Show anomaly-triggered appointments
   - Update patient details with AI data

3. **Appointments Component**
   - Show AI-recommended appointments
   - Display severity scores
   - Link to voice call transcripts

4. **Pre-certification Component**
   - Auto-populate from AI call data
   - Use API for ICD/CPT code generation
   - Submit through API service

## Migration Checklist

- [ ] Install HttpClientModule
- [ ] Add new services to app module
- [ ] Update dashboard component
- [ ] Add voice call component
- [ ] Add anomaly dialog component
- [ ] Test anomaly detection flow
- [ ] Test voice call interface
- [ ] Test appointment booking
- [ ] Update search component
- [ ] Update provider components
- [ ] Update appointments display
- [ ] Update pre-certification flow

## Support

For issues or questions:
1. Check console for error messages
2. Verify all files are in correct locations
3. Ensure all imports are correct
4. Check that services are provided in module

## Demo Script

1. **Login as Member**
   - Username: `member123`
   - Password: `memberpassword`

2. **Wait for Anomaly** (5 seconds)
   - Anomaly dialog appears
   - Click "Yes, I need assistance"

3. **AI Voice Call**
   - Voice call interface opens
   - AI asks health questions
   - Speak or wait for simulated responses

4. **Appointment Booking**
   - AI recommends specialist
   - Click book appointment
   - Navigate to appointments page

5. **Login as Provider**
   - Username: `provider123`
   - Password: `providerpassword`
   - View AI call summary in patient details
