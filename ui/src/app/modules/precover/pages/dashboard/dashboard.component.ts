import { Component, OnInit, OnDestroy } from '@angular/core';
import { AppStateService } from '../../../../shared/state/app-state.service';
import { ApiService } from '../../../../services/api.service';
import { VoiceCallService } from '../../../../services/voice-call.service';
import { computed } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, interval } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {
  name = this.state.userName;
  watchConnected = this.state.watchConnected;
  statusLabel = this.state.statusLabel;
  recentAlert = this.state.recentAlert;
  profile = this.state.memberProfile;
  entered = false;
  showAnomalyNotification = false;
  showAnomalyDialog = false;
  currentAnomaly: any = null;
  showVoiceCall = false;
  
  private subscriptions: Subscription[] = [];
  private vitalsCheckInterval?: Subscription;
  
  greeting = computed(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  });

  constructor(
    private state: AppStateService, 
    private router: Router,
    private apiService: ApiService,
    private voiceCallService: VoiceCallService
  ) {
    setTimeout(() => (this.entered = true), 50);
  }

  ngOnInit() {
    // Load member profile from API
    this.loadMemberProfile();
    
    // Start vitals monitoring
    this.startVitalsMonitoring();
    
    // Check for anomalies after initial delay
    const anomalyShown = localStorage.getItem('anomalyShown');
    if (!anomalyShown) {
      setTimeout(() => {
        this.checkForAnomalies();
      }, 5000);
    }
    
    // Subscribe to voice call state
    this.subscriptions.push(
      this.voiceCallService.callState$.subscribe(state => {
        this.showVoiceCall = state.isActive;
        
        // Handle call completion
        if (state.status === 'completed' && state.aiRecommendation) {
          // Auto-book appointment if severity is high
          if (state.aiRecommendation.severityScore >= 7) {
            this.autoBookAppointment();
          }
        }
      })
    );
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    if (this.vitalsCheckInterval) {
      this.vitalsCheckInterval.unsubscribe();
    }
  }

  private loadMemberProfile() {
    const memberId = localStorage.getItem('userId') || 'MEM-2024-001';
    
    console.log('📋 Loading member profile for:', memberId);
    
    this.apiService.getMemberProfile(memberId).subscribe(
      profile => {
        console.log('✅ Profile received from backend:', profile);
        if (profile) {
          this.state.memberProfile.set(profile);
          this.state.userName.set(profile.name.split(' ')[0]);
          console.log('✅ Profile updated in state');
        }
      },
      error => {
        console.error('❌ Error loading profile:', error);
      }
    );
  }

  private startVitalsMonitoring() {
    const memberId = localStorage.getItem('userId') || 'MEM-2024-001';
    
    // Check vitals every 10 seconds
    this.vitalsCheckInterval = interval(10000).subscribe(() => {
      this.apiService.getCurrentVitals(memberId).subscribe(
        vitals => {
          if (vitals) {
            this.state.vitals.set(vitals);
            
            // Check for anomalies
            const thresholds = this.state.memberProfile().vitalThresholds;
            if (vitals.hr > thresholds.hrMax || 
                vitals.bpSys > thresholds.bpSysMax) {
              this.handleVitalAnomaly(vitals);
            }
          }
        }
      );
    });
  }

  private checkForAnomalies() {
    // Simulate anomaly detection for demo
    const memberId = localStorage.getItem('userId') || 'MEM-2024-001';
    
    this.apiService.getCurrentVitals(memberId).subscribe(vitals => {
      // Force an anomaly for demo
      vitals.hr = 110; // Elevated heart rate
      
      this.state.vitals.set(vitals);
      this.handleVitalAnomaly(vitals);
    });
  }

  private handleVitalAnomaly(vitals: any) {
    const thresholds = this.state.memberProfile().vitalThresholds;
    let anomalyType = '';
    let anomalyValue = 0;
    
    if (vitals.hr > thresholds.hrMax) {
      anomalyType = 'ElevatedHeartRate';
      anomalyValue = vitals.hr;
    } else if (vitals.bpSys > thresholds.bpSysMax) {
      anomalyType = 'HighBloodPressure';
      anomalyValue = vitals.bpSys;
    }
    
    if (anomalyType && !localStorage.getItem('anomalyShown')) {
      this.currentAnomaly = { type: anomalyType, value: anomalyValue };
      this.showAnomalyDialog = true;
      localStorage.setItem('anomalyShown', 'true');
      
      // Report anomaly to backend
      const memberId = localStorage.getItem('userId') || 'MEM-2024-001';
      this.apiService.reportAnomaly(memberId, anomalyType, anomalyValue).subscribe();
    }
  }

  handleAnomalyResponse(needsHelp: boolean) {
    this.showAnomalyDialog = false;
    
    if (needsHelp && this.currentAnomaly) {
      // Initiate AI voice call
      const memberId = localStorage.getItem('userId') || 'MEM-2024-001';
      this.voiceCallService.startCall(memberId, this.currentAnomaly.type);
    } else {
      // User is fine, just log it
      console.log('User declined assistance');
    }
  }

  private autoBookAppointment() {
    const memberId = localStorage.getItem('userId') || 'MEM-2024-001';
    
    this.voiceCallService.bookAppointmentFromRecommendation(memberId).subscribe(
      response => {
        console.log('Appointment auto-booked:', response);
        
        // Show success notification
        this.showBookingConfirmation(response);
        
        // Navigate to appointments after a delay
        setTimeout(() => {
          this.router.navigate(['/precover/appointments']);
        }, 3000);
      },
      error => {
        console.error('Error booking appointment:', error);
      }
    );
  }

  private showBookingConfirmation(appointment: any) {
    // You can implement a snackbar or dialog here
    alert(`Appointment booked with ${appointment.providerName} on ${new Date(appointment.scheduledTime).toLocaleString()}`);
  }

  startSimulation() {
    // Navigate to monitor with simulation flag
    this.router.navigate(['/precover/monitor'], { queryParams: { simulate: 'true' } });
  }

  goMonitor() { 
    this.router.navigateByUrl('/precover/monitor'); 
  }
  
  goFindCare() { 
    this.router.navigateByUrl('/autonav/search'); 
  }
  
  goToSpecialists() {
    // Navigate to Find Care with pre-set specialty based on anomaly
    let specialty = 'Cardiology';
    if (this.currentAnomaly?.type === 'HighBloodPressure') {
      specialty = 'Internal Medicine';
    }
    
    this.router.navigate(['/autonav/search'], { 
      queryParams: { 
        specialty: specialty, 
        skipChat: 'true',
        fromAnomaly: 'true'
      } 
    });
  }
  
  dismissNotification() {
    this.showAnomalyNotification = false;
    this.showAnomalyDialog = false;
  }
}
