import { Component } from '@angular/core';
import { Router } from '@angular/router';

// Minimal typings for Web Speech API to avoid TS errors in older TS/DOM libs
// Remove once proper types are available in the environment
type SpeechRecognition = any;
type SpeechRecognitionEvent = any;

interface Appointment {
  id: string;
  patientName: string;
  time: string;
  type: string;
  status: 'upcoming' | 'in-progress' | 'completed';
}

interface Notification {
  id: string;
  type: 'message' | 'case' | 'alert';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

@Component({
  selector: 'app-provider-dashboard',
  templateUrl: './provider-dashboard.component.html',
  styleUrls: ['./provider-dashboard.component.scss']
})
export class ProviderDashboardComponent {
  // Greeting based on time
  get greeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  }

  // Dashboard stats
  stats = {
    patientsToday: 8,
    activeCases: 12
  };

  // Upcoming appointments
  upcomingAppointments: Appointment[] = [
    { id: 'APT-001', patientName: 'Rishabh Singh', time: '10:00 AM', type: 'Follow-up', status: 'upcoming' },
    { id: 'APT-002', patientName: 'Priya Sharma', time: '11:30 AM', type: 'Initial Consultation', status: 'upcoming' },
    { id: 'APT-003', patientName: 'Amit Kumar', time: '02:00 PM', type: 'Post-Op Check', status: 'upcoming' }
  ];

  // Notifications
  notifications: Notification[] = [
    {
      id: 'NOT-001',
      type: 'case',
      title: 'New Case Assignment',
      message: 'Rishabh Singh booked an appointment for knee pain',
      timestamp: '10 min ago',
      read: false
    },
    {
      id: 'NOT-002',
      type: 'message',
      title: 'New Message',
      message: 'Priya Sharma sent you a message',
      timestamp: '25 min ago',
      read: false
    },
    {
      id: 'NOT-003',
      type: 'alert',
      title: 'Vital Alert',
      message: 'Amit Kumar\'s BP reading exceeded threshold',
      timestamp: '1 hour ago',
      read: true
    }
  ];

  get unreadNotifications() {
    return this.notifications.filter(n => !n.read).length;
  }
  // Recording state
  isRecording = false;
  transcript = '';
  interim = '';
  private recognition?: SpeechRecognition;

  // Outputs
  summary = '';
  precertJson = '';

  // AI consultation simulation
  private tts = window.speechSynthesis;
  isAISession = false;

  get supported(): boolean {
    return typeof (window as any).webkitSpeechRecognition !== 'undefined' || typeof (window as any).SpeechRecognition !== 'undefined';
  }

  constructor(private router: Router) {}

  viewPatient(appointmentId: string) {
    // Extract patient ID from appointment (simplified)
    const patientId = 'PAT-001';
    this.router.navigate(['/provider/patient', patientId]);
  }

  viewCases() {
    this.router.navigateByUrl('/provider/cases');
  }

  markNotificationRead(notification: Notification) {
    notification.read = true;
  }

  getNotificationIcon(type: string): string {
    switch(type) {
      case 'message': return 'chat';
      case 'case': return 'folder';
      case 'alert': return 'warning';
      default: return 'notifications';
    }
  }

  getNotificationColor(type: string): string {
    switch(type) {
      case 'message': return 'text-blue-600';
      case 'case': return 'text-green-600';
      case 'alert': return 'text-amber-600';
      default: return 'text-slate-600';
    }
  }

  startRecording() {
    if (!this.supported || this.isRecording) return;
    const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    this.recognition = new SR();
    this.recognition.lang = 'en-US';
    this.recognition.continuous = true;
    this.recognition.interimResults = true;

    this.recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interimText = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          this.transcript += (this.transcript ? ' ' : '') + res[0].transcript.trim();
        } else {
          interimText += res[0].transcript;
        }
      }
      this.interim = interimText;
    };

    this.recognition.onerror = () => {
      this.isRecording = false;
    };

    this.recognition.onend = () => {
      this.isRecording = false;
      this.interim = '';
    };

    this.recognition.start();
    this.isRecording = true;
  }

  stopRecording() {
    if (!this.isRecording) return;
    this.recognition?.stop();
    this.isRecording = false;
  }

  clearTranscript() {
    this.transcript = '';
    this.interim = '';
    this.summary = '';
    this.precertJson = '';
  }

  generateSummary() {
    // Very simple heuristic summary for demo (replace with backend AI later)
    const text = this.transcript.trim();
    if (!text) {
      this.summary = 'No transcript available.';
      return;
    }
    const sentences = text.split(/[.!?]/).map(s => s.trim()).filter(Boolean);
    const first = sentences[0] || '';
    const keywords = ['chest pain','shortness of breath','dizziness','palpitations','fatigue'];
    const flagged = keywords.filter(k => text.toLowerCase().includes(k)).join(', ');
    this.summary = `Patient reported: ${first}. Key symptoms: ${flagged || 'none flagged'}. Suggested specialty: Cardiology.`;
  }

  generatePrecert() {
    // Build mock precert payload for demo
    const now = new Date();
    const payload = {
      precertId: `PC-${now.getTime()}`,
      patient: { name: 'Sarah Johnson', dob: '1988-03-12' },
      provider: { name: 'Mission Heart Center', npi: '1234567890' },
      diagnosisCodes: ['R07.9' /* Chest pain, unspecified */],
      procedureCodes: ['93000' /* ECG */],
      summary: this.summary || 'Clinical summary pending.',
      notes: this.transcript.slice(0, 800),
      createdAt: now.toISOString(),
    };
    this.precertJson = JSON.stringify(payload, null, 2);
  }

  // --- AI Consultation placeholder ---
  startAIConsultation() {
    if (this.isAISession) return;
    this.isAISession = true;
    const script = [
      'Hello, I am your virtual assistant. I will ask a few quick questions.',
      'Can you describe your primary concern today?',
      'How long have you had these symptoms?',
      'On a scale of one to ten, how severe is the discomfort?',
      'Thank you. I will summarize and prepare a precert draft.'
    ];
    let idx = 0;
    const speakNext = () => {
      if (!this.tts) { this.isAISession = false; return; }
      if (idx >= script.length) { this.isAISession = false; return; }
      const utter = new SpeechSynthesisUtterance(script[idx++]);
      utter.rate = 1;
      utter.pitch = 1;
      utter.onend = () => setTimeout(speakNext, 400);
      this.tts.speak(utter);
    };
    speakNext();
  }

  sendToPrecert() {
    // Store transcript and a guessed specialty then navigate
    const guess = this.summary.toLowerCase().includes('knee') ? 'Orthopedics'
      : this.summary.toLowerCase().includes('chest') ? 'Cardiology'
      : '';
    localStorage.setItem('precert_transcript', this.transcript || this.summary || '');
    localStorage.setItem('precert_specialty', guess);
    this.router.navigateByUrl('/autonav/precert');
  }
}
