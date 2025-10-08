# HealthNavigator Pro - AI-Powered Healthcare Platform

A comprehensive healthcare platform featuring PreCover (Member Portal), AutoNav (Provider Search), and Provider Portal with AI-powered consultation tools.

## 🚀 Project Overview

HealthNavigator Pro is a hackathon project that combines three powerful modules:

1. **PreCover (Member Portal)**: Patient-facing features including vitals monitoring, provider search, appointment management, recovery plans, and action items
2. **AutoNav**: AI-powered provider search with chatbot, interactive maps, and booking system
3. **Provider Portal**: Healthcare provider tools including patient management, consultation recording, chat, and recovery plan creation

## 📋 Prerequisites

Before you begin, ensure you have the following installed on your system:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Angular CLI** (v17 or higher)
- **Git** - [Download](https://git-scm.com/)

## 🛠️ Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Hackathon_2.0
```

### 2. Install Angular CLI Globally

```bash
npm install -g @angular/cli
```

### 3. Navigate to UI Directory

```bash
cd ui
```

### 4. Install Project Dependencies

```bash
npm install
```

This will install all required packages including:
- Angular Material
- Leaflet (for maps)
- Chart.js (for vitals visualization)
- TailwindCSS (for styling)
- And all other dependencies listed in `package.json`

### 5. Start the Development Server

```bash
ng serve
```

Or alternatively:

```bash
npm start
```

The application will be available at: **http://localhost:4200**

## 🔑 Login Credentials

### Member Portal
- **Username**: `member123`
- **Password**: `memberpassword`
- **Access**: PreCover dashboard, vitals monitoring, provider search, appointments, recovery plans

### Provider Portal
- **Username**: `provider123`
- **Password**: `providerpassword`
- **Access**: Provider dashboard, patient management, consultation tools, recovery plan builder

## 📁 Project Structure

```
Hackathon_2.0/
├── ui/                                    # Angular frontend application
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/               # Shared components
│   │   │   │   └── app-shell/           # Main layout shell
│   │   │   ├── modules/
│   │   │   │   ├── precover/            # Member portal module
│   │   │   │   │   └── pages/
│   │   │   │   │       ├── dashboard/   # Member dashboard
│   │   │   │   │       ├── monitor/     # Vitals monitoring
│   │   │   │   │       ├── goals/       # Recovery goals
│   │   │   │   │       ├── appointments/# Appointment history
│   │   │   │   │       ├── recovery-plan/# Recovery timeline
│   │   │   │   │       ├── action-items/# Daily tasks
│   │   │   │   │       └── provider-chat/# Chat with provider
│   │   │   │   └── autonav/             # Provider search module
│   │   │   │       └── pages/
│   │   │   │           ├── search/      # Find Care with chatbot
│   │   │   │           └── precert/     # Pre-certification
│   │   │   ├── pages/
│   │   │   │   ├── login/               # Login page
│   │   │   │   ├── provider-dashboard/  # Provider main dashboard
│   │   │   │   ├── provider-cases/      # Pending cases list
│   │   │   │   ├── provider-patient-details/ # Patient PHI & vitals
│   │   │   │   ├── provider-chat-view/  # Provider chat interface
│   │   │   │   └── provider-recovery-builder/ # Recovery plan form
│   │   │   ├── shared/
│   │   │   │   ├── components/
│   │   │   │   │   └── chatbot/        # Reusable chatbot component
│   │   │   │   └── state/
│   │   │   │       └── app-state.service.ts # Global state management
│   │   │   ├── app-routing.module.ts    # Route definitions
│   │   │   └── app.module.ts            # Main module
│   │   ├── assets/                      # Static assets
│   │   └── styles.scss                  # Global styles
│   ├── package.json                     # Dependencies
│   └── tailwind.config.js              # TailwindCSS configuration
└── README.md                            # This file
```

## 🎨 Key Features

### Member Portal (PreCover)
- ✅ **Dashboard**: Health profile, insurance details, medical history, vital thresholds
- ✅ **Vitals Monitor**: Real-time heart rate chart, live vitals display
- ✅ **Anomaly Notifications**: AI-detected health issues with provider recommendations
- ✅ **Find Care (AutoNav)**: 
  - Voice/text chatbot for symptom analysis
  - Interactive Leaflet map with provider locations
  - In-network/out-of-network filtering
  - Availability calendar for booking
- ✅ **Appointments**: History with upcoming/past appointments, chat with provider
- ✅ **Recovery Plan**: 4-phase timeline with progress tracking
- ✅ **Action Items**: Categorized tasks (Medication, Exercise, Follow-up, Lifestyle)
- ✅ **Provider Chat**: Real-time messaging with healthcare providers

### Provider Portal
- ✅ **Dashboard**: 
  - Quick stats (Patients Today, Pending Approvals, Active Cases, Messages)
  - Today's appointments
  - Notifications (Case, Message, Alert types)
- ✅ **Pending Cases**: Case management with severity and status tracking
- ✅ **Patient Details**:
  - PHI (Personal Health Information)
  - Current vitals with abnormal highlighting
  - Medical history and medications
  - Allergies (red-highlighted)
  - AI-detected issues
- ✅ **Provider Chat**: Message patients directly
- ✅ **Recovery Plan Builder**: 
  - Create custom recovery plans
  - Add milestones with timelines
  - Assign action items to patients
- ✅ **Consultation Tools**:
  - Voice recording with speech-to-text
  - AI summary generation
  - Pre-certification form generation

## 🔧 Technology Stack

### Frontend
- **Framework**: Angular 17
- **UI Library**: Angular Material
- **Styling**: TailwindCSS
- **Maps**: Leaflet
- **Charts**: Chart.js
- **State Management**: Angular Signals
- **Speech Recognition**: Web Speech API

### Key Dependencies
```json
{
  "@angular/material": "^17.x",
  "leaflet": "^1.9.x",
  "chart.js": "^4.x",
  "tailwindcss": "^3.x"
}
```

## 🚦 Development Workflow

### Running the Application
```bash
cd ui
ng serve
```

### Building for Production
```bash
ng build --configuration production
```

### Running Tests
```bash
ng test
```

### Linting
```bash
ng lint
```

## 🌐 API Integration (Future)

Currently, the application uses hardcoded data for demonstration. The architecture is designed for easy API integration:

### Planned API Endpoints
```
POST   /api/auth/login              # Authentication
GET    /api/providers/search        # Provider search
GET    /api/vitals/stream          # Real-time vitals (WebSocket)
POST   /api/anomaly/detect         # Anomaly detection
POST   /api/chatbot/analyze        # NLP for symptom analysis
POST   /api/precert/suggest        # Pre-cert generation
GET    /api/appointments/:userId   # Appointment history
POST   /api/recovery-plan/create   # Create recovery plan
GET    /api/patient/:id            # Patient details
POST   /api/chat/send              # Send message
```

### Backend Stack (Planned)
- **Framework**: FastAPI (Python)
- **Database**: SQLite (for hackathon), PostgreSQL (production)
- **Real-time**: WebSocket for vitals streaming
- **AI/ML**: OpenAI API for NLP and analysis

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop (1920x1080 and above)
- Laptop (1366x768)
- Tablet (768x1024)
- Mobile (375x667 and above)

## 🎯 Demo Flow

### Member Journey
1. Login as member
2. View dashboard with health profile
3. Wait 5 seconds for anomaly notification
4. Click "View Specialists Near You"
5. See pre-filtered Orthopedics providers
6. Book appointment with availability calendar
7. View appointment history
8. Chat with provider
9. Check recovery plan progress
10. Complete action items

### Provider Journey
1. Login as provider
2. View dashboard with stats and notifications
3. Click "Active Cases" to see pending cases
4. Select a patient case
5. Review patient details (PHI, vitals, history)
6. Chat with patient
7. Create recovery plan with milestones
8. Add action items for patient
9. Save and assign plan

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill the process using port 4200
pkill -f "ng serve"
# Or use a different port
ng serve --port 4201
```

### Module Not Found Errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Compilation Errors
```bash
# Clear Angular cache
ng cache clean
# Rebuild
ng serve
```

## 👥 Team Collaboration

### Git Workflow
1. Pull latest changes: `git pull origin main`
2. Create feature branch: `git checkout -b feature/your-feature`
3. Make changes and commit: `git commit -m "Description"`
4. Push to remote: `git push origin feature/your-feature`
5. Create Pull Request on GitHub

### Code Style
- Use Angular style guide
- Follow existing component structure
- Add comments for complex logic
- Keep components focused and small

## 📝 License

This project is created for hackathon purposes.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📞 Support

For questions or issues, please contact the development team.

---

**Built with ❤️ for Healthcare Innovation Hackathon 2024**
