# HealthNavigator Pro - Complete Project Context

This document provides comprehensive context for the entire HealthNavigator Pro project. Use this to understand the full scope, architecture, and implementation details.

## 🎯 Project Vision

HealthNavigator Pro is an AI-powered healthcare platform that bridges the gap between patients and providers through intelligent automation, real-time monitoring, and seamless communication.

### Core Problem Statement
- Patients struggle to find appropriate healthcare providers
- Manual pre-certification processes are time-consuming
- Lack of proactive health monitoring leads to delayed interventions
- Poor communication between patients and providers
- Fragmented recovery tracking

### Our Solution
A unified platform with three integrated modules:
1. **PreCover**: Patient-centric health management
2. **AutoNav**: Intelligent provider search and booking
3. **Provider Portal**: Comprehensive patient management tools

---

## 🏗️ Architecture Overview

### Frontend Architecture
- **Framework**: Angular 17 with TypeScript
- **State Management**: Angular Signals for reactive state
- **Routing**: Angular Router with lazy loading ready
- **Styling**: TailwindCSS + Angular Material
- **Real-time Updates**: Simulated with setTimeout (ready for WebSocket)

### Component Hierarchy
```
AppComponent (Root)
├── AppShellComponent (Navigation & Layout)
│   ├── LoginComponent
│   ├── PreCover Module
│   │   ├── DashboardComponent
│   │   ├── MonitorComponent
│   │   ├── GoalsComponent
│   │   ├── AppointmentsComponent
│   │   ├── RecoveryPlanComponent
│   │   ├── ActionItemsComponent
│   │   └── ProviderChatComponent
│   ├── AutoNav Module
│   │   ├── SearchComponent (Find Care)
│   │   └── PrecertComponent
│   └── Provider Module
│       ├── ProviderDashboardComponent
│       ├── ProviderCasesComponent
│       ├── ProviderPatientDetailsComponent
│       ├── ProviderChatViewComponent
│       └── ProviderRecoveryBuilderComponent
└── Shared Components
    ├── ChatbotComponent (Reusable)
    └── AppStateService (Global State)
```

---

## 📊 Data Models & Interfaces

### Member Profile
```typescript
interface MemberProfile {
  name: string;
  memberId: string;
  planName: string;
  coverage: string;
  deductible: string;
  medicalHistory: string[];
  vitalThresholds: {
    hrMax: number;
    bpSysMax: number;
    bpDiaMax: number;
    spo2Min: number;
  };
}
```

### Vitals Sample
```typescript
interface VitalsSample {
  t: number;        // timestamp
  hr: number;       // heart rate
  spo2: number;     // oxygen saturation
  bpSys: number;    // systolic BP
  bpDia: number;    // diastolic BP
}
```

### Provider
```typescript
interface Provider {
  name: string;
  specialty: string;
  lat: number;
  lng: number;
  rating: number;
  network: 'in-network' | 'out-of-network';
}
```

### Appointment
```typescript
interface Appointment {
  id: string;
  patientName: string;
  time: string;
  type: string;
  status: 'upcoming' | 'in-progress' | 'completed';
  date: string;
  provider: string;
  specialty: string;
  location: string;
}
```

### Recovery Milestone
```typescript
interface Milestone {
  title: string;
  description: string;
  targetDate: string;
  status: 'completed' | 'in-progress' | 'pending';
  progress: number;
}
```

### Action Item
```typescript
interface ActionItem {
  id: string;
  title: string;
  description: string;
  category: 'medication' | 'exercise' | 'follow-up' | 'lifestyle';
  dueDate: string;
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
}
```

---

## 🔐 Authentication & Authorization

### Current Implementation (Hardcoded)
- **Member**: username: `member123`, password: `memberpassword`
- **Provider**: username: `provider123`, password: `providerpassword`
- Stored in localStorage: `userRole` = 'member' | 'provider'

### Session Management
- Login sets `userRole` in localStorage
- Logout clears `userRole` and `anomalyShown` flags
- Navigation shell hidden on login page
- No route guards (to be added with API)

### Future API Integration
```typescript
// POST /api/auth/login
{
  username: string;
  password: string;
}
// Response
{
  token: string;
  role: 'member' | 'provider';
  userId: string;
}
```

---

## 🎨 UI/UX Design Patterns

### Color Scheme
- **Primary (Tranquil)**: `#0891b2` (cyan-600)
- **Success**: Green shades
- **Warning**: Amber shades
- **Error**: Red shades
- **Info**: Blue shades

### Component Patterns
1. **Cards**: Rounded-xl with shadow, white/slate-800 background
2. **Buttons**: Material buttons with tranquil primary color
3. **Forms**: Material form fields with outline appearance
4. **Lists**: Hover effects with transition
5. **Badges**: Rounded-full with color-coded backgrounds
6. **Notifications**: Pulse animation for alerts

### Responsive Breakpoints
- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

---

## 🚀 Key Features Deep Dive

### 1. PreCover Dashboard
**Purpose**: Central hub for member health management

**Components**:
- Greeting with time-based message (Morning/Afternoon/Evening)
- Smartwatch connection status (simulated)
- Anomaly notification (appears 5s after login, once per session)
- Health profile card with:
  - Insurance plan details
  - Medical history
  - Personalized vital thresholds
- Quick access tiles (Monitor, Find Care, Recovery Plan, Action Items)
- Status chips (Vitals, Real-time, Location)

**State Management**:
- Uses AppStateService for vitals and profile
- LocalStorage for `anomalyShown` flag
- Signals for reactive updates

**Key Logic**:
```typescript
// Anomaly notification timing
setTimeout(() => {
  if (!localStorage.getItem('anomalyShown')) {
    this.showAnomalyNotification = true;
    localStorage.setItem('anomalyShown', 'true');
  }
}, 5000);
```

### 2. Vitals Monitor
**Purpose**: Real-time health metrics visualization

**Features**:
- Live vitals display (HR, SpO₂, BP Sys/Dia)
- Chart.js line chart for heart rate trends
- Mock data generator for demo
- Color-coded alerts for abnormal values

**Data Flow**:
1. AppStateService generates mock vitals every 2 seconds
2. MonitorComponent subscribes to vitals signal
3. Chart updates automatically via Angular change detection
4. Threshold breaches trigger alerts

**Chart Configuration**:
```typescript
{
  type: 'line',
  data: { datasets: [{ data: vitalHistory }] },
  options: {
    responsive: true,
    scales: { y: { min: 50, max: 120 } }
  }
}
```

### 3. Find Care (AutoNav Search)
**Purpose**: AI-powered provider search with booking

**Flow**:
1. **Chatbot Interaction**:
   - Text or voice input
   - Symptom analysis via keyword mapping
   - Specialty extraction (Orthopedics, Cardiology, etc.)
   - Default to "General" if no match

2. **Map Display**:
   - Leaflet map centered on Noida (28.5355, 77.3910)
   - Blue marker for member location
   - Red markers for providers
   - Popup with provider details

3. **Provider List**:
   - Filtered by specialty and network
   - Distance calculation from member location
   - Sorted by distance
   - Network badges (In-Network/Out-of-Network)

4. **Booking**:
   - Click "Book" opens availability modal
   - 8 time slots (2 dates, multiple times)
   - Visual distinction for booked slots
   - Confirmation on selection

**Specialty Mapping**:
```typescript
const keywords = {
  'knee|joint|arthritis': 'Orthopedics',
  'chest|heart|cardiac': 'Cardiology',
  'skin|rash|acne': 'Dermatology',
  'ear|nose|throat': 'ENT'
};
```

**Direct Navigation**:
- Query params: `?specialty=Orthopedics&skipChat=true`
- Skips chatbot, shows results immediately
- Used by anomaly notification link

### 4. Recovery Plan
**Purpose**: Visual timeline of recovery milestones

**Structure**:
- Overall progress bar (45%)
- 4 phases with individual progress
- Timeline visualization with connecting line
- Status icons (check_circle, pending, radio_button_unchecked)
- Color-coded badges (green/blue/gray)

**Phases**:
1. Immediate Post-Op (Weeks 1-2) - Completed
2. Early Rehabilitation (Weeks 3-6) - In Progress (65%)
3. Strength Building (Weeks 7-10) - Pending
4. Return to Activity (Weeks 11-16) - Pending

**Navigation**:
- Links to Action Items page
- Links to Appointments for follow-up

### 5. Action Items
**Purpose**: Daily task management for recovery

**Categories**:
- **Medication**: Red icon, medication-related tasks
- **Exercise**: Blue icon, PT and physical activities
- **Follow-up**: Purple icon, appointments and check-ups
- **Lifestyle**: Green icon, diet and self-care

**Features**:
- Interactive checkboxes (toggle completion)
- Real-time progress bar
- Priority badges (High/Medium/Low)
- Due dates
- Strikethrough for completed items
- Fade effect on completion

**State**:
- 7 hardcoded action items
- Completion tracked in component state
- Progress calculated dynamically

### 6. Provider Chat (Member Side)
**Purpose**: Real-time messaging with healthcare provider

**Features**:
- Chat header with provider avatar and specialty
- Message bubbles (member: right/blue, provider: left/white)
- Timestamps for each message
- Online status indicator
- Send button and Enter key support
- Auto-response simulation (2s delay)

**Message Flow**:
1. User types message
2. Message added to array with timestamp
3. UI updates immediately
4. Simulated provider response after 2 seconds

### 7. Provider Dashboard
**Purpose**: Central hub for provider workflow

**Sections**:
1. **Quick Stats** (4 cards):
   - Patients Today: 8
   - Pending Approvals: 3
   - Active Cases: 12 (clickable → cases page)
   - Unread Messages: 5

2. **Today's Appointments** (3 appointments):
   - Patient name, time, type
   - Click to view patient details

3. **Notifications** (3 types):
   - Case notifications (green)
   - Message notifications (blue)
   - Alert notifications (amber)
   - Unread badge count
   - Click to mark as read

4. **Consultation Tools**:
   - AI Consultation (speech synthesis)
   - Session recorder (speech-to-text)
   - Summary generation
   - Pre-cert form generation

### 8. Pending Cases
**Purpose**: Case management for providers

**Features**:
- 4 hardcoded cases with different statuses
- Severity badges (High/Medium/Low)
- Status badges (New/In-Progress/Pending-Approval/Resolved)
- Assigned date and last update
- Click to view patient details

**Case Structure**:
```typescript
{
  id: 'CASE-001',
  patientName: 'Rishabh Singh',
  issue: 'Knee pain with elevated inflammation markers',
  severity: 'high',
  status: 'new',
  assignedDate: '2024-10-08',
  lastUpdate: '10 min ago'
}
```

### 9. Patient Details
**Purpose**: Comprehensive patient information for providers

**Sections**:
1. **PHI (Personal Health Information)**:
   - DOB, Age, Gender
   - Member ID, Insurance Plan

2. **Current Vitals**:
   - HR, SpO₂, BP (Sys/Dia)
   - Abnormal values highlighted in red
   - Last updated timestamp

3. **Detected Issues**:
   - Amber alert box
   - AI-detected anomalies
   - Bullet list format

4. **Medical History**:
   - Chronic conditions
   - Past diagnoses
   - Relevant medical events

5. **Current Medications**:
   - Active prescriptions
   - Dosage and frequency

6. **Allergies**:
   - Red-highlighted warnings
   - Critical for safety

7. **Vital Thresholds**:
   - Personalized limits
   - Used for anomaly detection

**Quick Actions**:
- Chat with Patient
- Create Recovery Plan
- View Full History

### 10. Provider Chat View
**Purpose**: Provider-side messaging interface

**Features**:
- Same UI as member chat but reversed
- Provider messages: right-aligned (tranquil blue)
- Patient messages: left-aligned (white/dark)
- Patient avatar and ID in header
- Back button to patient details
- Auto-response simulation (3s delay)

### 11. Recovery Plan Builder
**Purpose**: Create custom recovery plans for patients

**Form Sections**:
1. **Plan Details**:
   - Plan title (text input)
   - Start date (date picker)
   - Estimated duration in weeks (number input)

2. **Recovery Milestones** (Dynamic):
   - Add/Remove milestone cards
   - Fields: Title, Description, Target Date, Duration
   - Numbered for clarity

3. **Action Items** (Dynamic):
   - Add/Remove action item cards
   - Fields: Title, Category (dropdown), Description, Due Date, Priority (dropdown)
   - Categories: Medication, Exercise, Follow-up, Lifestyle
   - Priorities: High, Medium, Low

**Validation**:
- Plan title required
- Start date required
- Save button disabled until valid

**On Save**:
- Logs plan object to console
- Shows success alert
- Navigates back to patient details

---

## 🔄 State Management

### AppStateService (Global)
**Location**: `src/app/shared/state/app-state.service.ts`

**Signals**:
```typescript
userName: WritableSignal<string>
memberProfile: WritableSignal<MemberProfile>
watchConnected: WritableSignal<boolean>
vitals: WritableSignal<VitalsSample | null>
```

**Computed Signals**:
```typescript
recentAlert: Signal<string | null>
statusLabel: Signal<'Normal' | 'Attention'>
```

**Methods**:
- `startVitalsSimulation()`: Generates mock vitals every 2s
- `stopVitalsSimulation()`: Clears interval
- Threshold checking for HR and BP

### LocalStorage Usage
- `userRole`: 'member' | 'provider'
- `anomalyShown`: 'true' (flag for notification)
- `precert_transcript`: Stored transcript for pre-cert
- `precert_specialty`: Guessed specialty for pre-cert

---

## 🗺️ Routing Configuration

```typescript
const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  
  // PreCover (Member)
  { path: 'precover', component: DashboardComponent },
  { path: 'precover/monitor', component: MonitorComponent },
  { path: 'precover/goals', component: GoalsComponent },
  { path: 'precover/appointments', component: AppointmentsComponent },
  { path: 'precover/recovery-plan', component: RecoveryPlanComponent },
  { path: 'precover/action-items', component: ActionItemsComponent },
  { path: 'precover/provider-chat/:appointmentId', component: ProviderChatComponent },
  
  // AutoNav
  { path: 'autonav/search', component: SearchComponent },
  { path: 'autonav/precert', component: PrecertComponent },
  
  // Provider
  { path: 'provider', component: ProviderDashboardComponent },
  { path: 'provider/cases', component: ProviderCasesComponent },
  { path: 'provider/patient/:patientId', component: ProviderPatientDetailsComponent },
  { path: 'provider/chat/:patientId', component: ProviderChatViewComponent },
  { path: 'provider/recovery-builder/:patientId', component: ProviderRecoveryBuilderComponent },
  
  { path: '**', redirectTo: 'login' }
];
```

---

## 🎭 Mock Data Strategy

All data is currently hardcoded for demonstration. Here's where to find it:

### Member Data
- **Profile**: `AppStateService.memberProfile`
- **Vitals**: Generated by `AppStateService.startVitalsSimulation()`
- **Appointments**: `AppointmentsComponent.appointments`
- **Recovery Plan**: `RecoveryPlanComponent.milestones`
- **Action Items**: `ActionItemsComponent.actionItems`

### Provider Data
- **Providers**: `SearchComponent.providers` (5 providers in Noida)
- **Appointments**: `ProviderDashboardComponent.upcomingAppointments`
- **Cases**: `ProviderCasesComponent.cases`
- **Patient Details**: `ProviderPatientDetailsComponent.patient`
- **Notifications**: `ProviderDashboardComponent.notifications`

### Location Data
- **Member Location**: Noida center (28.5355, 77.3910)
- **Provider Locations**: Scattered around Noida with realistic coordinates

---

## 🔌 API Integration Roadmap

### Phase 1: Authentication
- Replace hardcoded login with JWT tokens
- Implement route guards
- Add token refresh logic

### Phase 2: Member APIs
- Fetch member profile
- Stream real vitals via WebSocket
- Get appointments from database
- Sync recovery plan progress
- Update action item completion

### Phase 3: Provider APIs
- Fetch provider list with filters
- Real-time availability
- Create/update recovery plans
- Send/receive chat messages
- Upload consultation recordings

### Phase 4: AI/ML Integration
- Anomaly detection service
- NLP for chatbot
- Pre-cert auto-generation
- Symptom analysis

### Suggested Backend Structure
```
backend/
├── app/
│   ├── api/
│   │   ├── auth.py
│   │   ├── members.py
│   │   ├── providers.py
│   │   ├── vitals.py
│   │   ├── appointments.py
│   │   └── chat.py
│   ├── models/
│   │   ├── user.py
│   │   ├── member.py
│   │   ├── provider.py
│   │   ├── appointment.py
│   │   └── recovery_plan.py
│   ├── services/
│   │   ├── anomaly_detection.py
│   │   ├── nlp_service.py
│   │   └── precert_generator.py
│   └── main.py
├── requirements.txt
└── database.db
```

---

## 🧪 Testing Strategy

### Unit Tests (To Be Added)
- Component logic
- Service methods
- Utility functions

### Integration Tests
- Component interactions
- Routing flows
- State management

### E2E Tests
- Complete user journeys
- Cross-browser compatibility

---

## 🚀 Deployment Strategy

### Development
- `ng serve` for local development
- Hot reload enabled
- Source maps for debugging

### Staging
- `ng build --configuration staging`
- Environment-specific configs
- API endpoints pointing to staging

### Production
- `ng build --configuration production`
- AOT compilation
- Tree shaking
- Minification
- CDN for static assets

---

## 📈 Performance Optimizations

### Implemented
- Lazy loading ready (modules can be split)
- OnPush change detection where applicable
- Signals for efficient reactivity
- Debounced search inputs

### To Be Added
- Virtual scrolling for long lists
- Image lazy loading
- Service worker for PWA
- Code splitting by route

---

## 🔒 Security Considerations

### Current
- No sensitive data in localStorage (only flags)
- XSS protection via Angular sanitization
- CSRF protection ready for API

### To Be Added
- JWT token storage in httpOnly cookies
- API rate limiting
- Input validation on all forms
- HIPAA compliance measures
- Audit logging

---

## 🎯 Future Enhancements

### Short Term
1. Add loading states and skeletons
2. Error handling and retry logic
3. Offline mode with service worker
4. Push notifications for alerts
5. Export reports (PDF/CSV)

### Long Term
1. Mobile app (React Native/Flutter)
2. Wearable device integration
3. Telemedicine video calls
4. AI-powered diagnosis suggestions
5. Multi-language support
6. Insurance claim automation

---

## 📚 Learning Resources

### Angular
- [Official Docs](https://angular.io/docs)
- [Angular Material](https://material.angular.io/)
- [RxJS](https://rxjs.dev/)

### Maps
- [Leaflet Docs](https://leafletjs.com/)
- [Leaflet Tutorials](https://leafletjs.com/examples.html)

### Charts
- [Chart.js Docs](https://www.chartjs.org/docs/)

### TailwindCSS
- [Tailwind Docs](https://tailwindcss.com/docs)
- [Tailwind UI](https://tailwindui.com/)

---

## 🤝 Team Collaboration Tips

1. **Pull Before Push**: Always `git pull` before starting work
2. **Branch Naming**: `feature/feature-name`, `bugfix/bug-name`
3. **Commit Messages**: Clear and descriptive
4. **Code Reviews**: Review each other's PRs
5. **Communication**: Use GitHub issues for tracking
6. **Documentation**: Update this file when adding features

---

## 🎓 Onboarding Checklist for New Team Members

- [ ] Clone repository
- [ ] Install Node.js and npm
- [ ] Install Angular CLI globally
- [ ] Run `npm install` in ui directory
- [ ] Start dev server with `ng serve`
- [ ] Login with demo credentials
- [ ] Explore member portal features
- [ ] Explore provider portal features
- [ ] Read this context document
- [ ] Review code structure
- [ ] Ask questions in team chat

---

## 📞 Key Contacts

- **Project Lead**: [Name]
- **Frontend Lead**: [Name]
- **Backend Lead**: [Name]
- **UI/UX Designer**: [Name]

---

**Last Updated**: October 8, 2024
**Version**: 1.0.0
**Status**: Hackathon MVP Complete - Ready for API Integration

---

This context document should be shared with all team members and updated as the project evolves. Use it as a reference when working with AI assistants like Windsurf to maintain consistency and understanding across the team.
