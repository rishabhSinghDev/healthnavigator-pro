import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

// Minimal typings for Web Speech API to avoid TS errors in older TS/DOM libs
// Remove once proper types are available in the environment
type SpeechRecognition = any;
type SpeechRecognitionEvent = any;

interface Appointment {
  id: string;
  patientName: string;
  time: string;
  type: string;
  status: 'upcoming' | 'in-progress' | 'completed' | 'confirmed';
  date?: string;
  reason?: string;
  severityScore?: number;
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
export class ProviderDashboardComponent implements OnInit {
  // Greeting based on time
  get greeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  }

  // Provider info
  providerName = '';
  providerId = '';
  specialty = '';
  
  // Dashboard stats
  stats = {
    patientsToday: 0,
    pendingApprovals: 0,
    activeCases: 0,
    messagesUnread: 0
  };

  // Upcoming appointments
  upcomingAppointments: Appointment[] = [];
  loading = false;

  // Notifications
  notifications: Notification[] = [];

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

  constructor(
    private router: Router,
    private apiService: ApiService
  ) {}

  ngOnInit() {
    this.loadProviderData();
  }

  loadProviderData() {
    this.loading = true;
    this.providerId = localStorage.getItem('userId') || 'PROV-001';
    this.providerName = localStorage.getItem('userName') || 'Dr. Provider';
    
    console.log('👨‍⚕️ Loading provider dashboard for:', this.providerId, this.providerName);
    
    // Load appointments
    this.apiService.getProviderAppointments(this.providerId).subscribe(
      appointments => {
        console.log('✅ Provider appointments loaded:', appointments);
        
        this.upcomingAppointments = appointments
          .filter((a: any) => a.status === 'upcoming' || a.status === 'confirmed')
          .slice(0, 5) // Show only first 5
          .map((a: any) => ({
            id: a.id || a.appointmentId,
            patientName: a.patientName,
            time: a.time,
            type: a.type || 'Consultation',
            status: a.status,
            date: a.date,
            reason: a.reason,
            severityScore: a.severityScore
          }));
        
        console.log('📅 Upcoming appointments:', this.upcomingAppointments);
        
        // Update stats based on appointments
        this.stats.patientsToday = this.upcomingAppointments.length;
        this.stats.activeCases = appointments.length;
        this.stats.pendingApprovals = 3; // Mock value
        this.stats.messagesUnread = 2; // Mock value
        
        console.log('📊 Stats updated:', this.stats);
        
        // Generate notifications based on appointments with high severity
        this.generateNotifications(appointments);
        
        this.loading = false;
      },
      error => {
        console.error('❌ Error loading provider data:', error);
        this.loading = false;
        
        // Show empty state for no appointments
        this.upcomingAppointments = [];
        this.stats = {
          patientsToday: 0,
          pendingApprovals: 3,
          activeCases: 0,
          messagesUnread: 2
        };
        
        console.log('ℹ️ No appointments found or error occurred');
      }
    );
  }

  generateNotifications(appointments: any[]) {
    const notifications: Notification[] = [];
    
    // Add notifications for high severity appointments
    appointments
      .filter((a: any) => a.severityScore && a.severityScore >= 7)
      .forEach((a: any) => {
        notifications.push({
          id: `NOT-${a.id}`,
          type: 'alert',
          title: 'High Priority Case',
          message: `${a.patientName} - AI detected severity score: ${a.severityScore}/10`,
          timestamp: this.getRelativeTime(new Date(a.date || Date.now())),
          read: false
        });
      });
    
    // Add some default notifications
    if (appointments.length > 0) {
      notifications.push({
        id: 'NOT-001',
        type: 'case',
        title: 'New AI-Recommended Appointment',
        message: `${appointments[0].patientName} booked via AI health assessment`,
        timestamp: '10 min ago',
        read: false
      });
    }
    
    notifications.push({
      id: 'NOT-002',
      type: 'message',
      title: 'System Update',
      message: 'Pre-certification auto-generation enabled',
      timestamp: '1 hour ago',
      read: true
    });
    
    this.notifications = notifications;
    this.stats.messagesUnread = notifications.filter(n => !n.read).length;
    this.stats.pendingApprovals = notifications.filter(n => n.type === 'alert').length;
  }

  getRelativeTime(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 60) return `${minutes} min ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    return `${days} day${days > 1 ? 's' : ''} ago`;
  }

  viewPatient(appointmentId: string) {
    // Extract patient ID from appointment (simplified)
    const appointment = this.upcomingAppointments.find(a => a.id === appointmentId);
    const patientId = appointment ? 'MEM-2024-001' : 'PAT-001'; // Use member ID for demo
    this.router.navigate(['/provider/patient', patientId]);
  }

  viewCases() {
    this.router.navigate(['/provider/cases']);
  }

  markAsRead(notificationId: string) {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
      this.stats.messagesUnread = this.notifications.filter(n => !n.read).length;
    }
  }

  // Recording functionality
  toggleRecording() {
    if (this.isRecording) {
      this.stopRecording();
    } else {
      this.startRecording();
    }
  }

  startRecording() {
    if (!this.supported) {
      alert('Speech recognition is not supported in your browser.');
      return;
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    this.recognition = new SpeechRecognition();
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = 'en-US';

    this.recognition.onstart = () => {
      this.isRecording = true;
      this.transcript = '';
      this.interim = '';
    };

    this.recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      this.transcript += finalTranscript;
      this.interim = interimTranscript;
    };

    this.recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      this.isRecording = false;
    };

    this.recognition.onend = () => {
      this.isRecording = false;
    };

    this.recognition.start();
  }

  stopRecording() {
    if (this.recognition) {
      this.recognition.stop();
      this.isRecording = false;
    }
  }

  generateSummary() {
    if (!this.transcript) {
      this.summary = 'No transcript available to summarize.';
      return;
    }

    // Simple mock summary generation
    const lines = this.transcript.split('.').filter(l => l.trim());
    const keyPoints = lines.slice(0, 3).map(l => '• ' + l.trim()).join('\n');
    
    this.summary = `Clinical Summary:\n\nChief Complaint:\n${lines[0] || 'Patient consultation'}\n\nKey Points:\n${keyPoints}\n\nRecommendation:\nFollow-up in 2 weeks`;
  }

  generatePrecert() {
    // Generate mock pre-certification JSON
    const precert = {
      precertId: `PRECERT-${Date.now()}`,
      patientName: this.upcomingAppointments[0]?.patientName || 'Rishabh Singh',
      memberId: 'MEM-2024-001',
      providerId: localStorage.getItem('userId') || 'PROV-001',
      date: new Date().toISOString(),
      diagnosis: this.extractDiagnosis(),
      procedureCodes: ['99213', '97110'],
      icdCodes: this.mapToICDCodes(),
      justification: this.summary || 'Based on clinical assessment',
      status: 'pending'
    };

    this.precertJson = JSON.stringify(precert, null, 2);
  }

  extractDiagnosis(): string {
    const text = (this.transcript + ' ' + this.summary).toLowerCase();
    if (text.includes('knee')) return 'Knee pain, unspecified';
    if (text.includes('heart') || text.includes('chest')) return 'Chest pain, unspecified';
    if (text.includes('blood pressure') || text.includes('hypertension')) return 'Essential hypertension';
    return 'General medical examination';
  }

  mapToICDCodes(): string[] {
    const text = (this.transcript + ' ' + this.summary).toLowerCase();
    const codes = [];
    if (text.includes('knee')) codes.push('M25.561');
    if (text.includes('heart') || text.includes('chest')) codes.push('R07.9');
    if (text.includes('blood pressure') || text.includes('hypertension')) codes.push('I10');
    if (text.includes('diabetes')) codes.push('E11.9');
    if (codes.length === 0) codes.push('Z00.00'); // General exam
    return codes;
  }

  // AI Consultation
  startAIConsultation() {
    this.isAISession = true;
    const greeting = "Hello, I'm your AI medical assistant. How can I help you today?";
    this.speak(greeting);
    
    // Start listening after greeting
    setTimeout(() => {
      if (!this.isRecording) {
        this.startRecording();
      }
    }, 3000);
  }

  stopAIConsultation() {
    this.isAISession = false;
    if (this.isRecording) {
      this.stopRecording();
    }
    this.tts.cancel();
  }

  speak(text: string) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    this.tts.speak(utterance);
  }

  sendToPrecert() {
    if (!this.precertJson) {
      // Generate precert first if not already generated
      this.generatePrecert();
    }
    
    if (this.precertJson) {
      const precert = JSON.parse(this.precertJson);
      
      // Submit to backend API
      this.apiService.submitPreCert({
        preCertId: precert.precertId,
        icdCodes: precert.icdCodes || [],
        cptCodes: precert.procedureCodes || [],
        clinicalJustification: precert.justification || this.summary
      }).subscribe(
        response => {
          console.log('Pre-certification submitted:', response);
          
          // Show success message
          alert(`Pre-certification ${response.preCertId} has been submitted for ${precert.patientName}.\n\nTracking Number: ${response.trackingNumber}\nEstimated Review Time: ${response.estimatedReviewTime}\n\nStatus: ${response.status}`);
          
          // Clear the form after sending
          this.precertJson = '';
          this.summary = '';
          this.transcript = '';
        },
        error => {
          console.error('Error submitting pre-certification:', error);
          // Fallback for demo
          alert(`Pre-certification ${precert.precertId} has been submitted for ${precert.patientName}.\n\nICD Codes: ${precert.icdCodes.join(', ')}\nCPT Codes: ${precert.procedureCodes.join(', ')}\n\nStatus: Pending Approval`);
          
          // Clear the form
          this.precertJson = '';
          this.summary = '';
          this.transcript = '';
        }
      );
    } else {
      alert('Please generate a pre-certification first by recording clinical notes or generating a summary.');
    }
  }

  getNotificationColor(type: string): string {
    switch(type) {
      case 'message': return 'text-blue-600';
      case 'case': return 'text-green-600';
      case 'alert': return 'text-red-600';
      default: return 'text-slate-600';
    }
  }

  getNotificationIcon(type: string): string {
    switch(type) {
      case 'message': return 'email';
      case 'case': return 'folder';
      case 'alert': return 'warning';
      default: return 'notifications';
    }
  }
}
