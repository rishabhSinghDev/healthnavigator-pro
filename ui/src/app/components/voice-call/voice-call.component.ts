import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { VoiceCallService, CallState } from '../../services/voice-call.service';

@Component({
  selector: 'app-voice-call',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './voice-call.component.html',
  styleUrls: ['./voice-call.component.scss']
})
export class VoiceCallComponent implements OnInit, OnDestroy {
  callState: CallState | null = null;
  isSpeaking = false;
  isMuted = false;
  private subscription?: Subscription;
  
  constructor(
    private voiceCallService: VoiceCallService,
    private router: Router
  ) {}
  
  ngOnInit() {
    this.subscription = this.voiceCallService.callState$.subscribe(state => {
      this.callState = state;
      
      // Check if AI is speaking based on transcript
      if (state.transcript.length > 0) {
        const lastEntry = state.transcript[state.transcript.length - 1];
        this.isSpeaking = lastEntry.speaker === 'AI';
        
        // Reset speaking indicator after a delay
        if (this.isSpeaking) {
          setTimeout(() => {
            this.isSpeaking = false;
          }, 3000);
        }
      }
    });
  }
  
  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
  
  toggleMute() {
    this.isMuted = !this.isMuted;
    // In a real implementation, this would control the microphone
  }
  
  endCall() {
    this.voiceCallService.endCall();
  }
  
  bookAppointment() {
    const memberId = localStorage.getItem('userId') || 'MEM-2024-001';
    
    this.voiceCallService.bookAppointmentFromRecommendation(memberId).subscribe(
      response => {
        console.log('Appointment booked:', response);
        // Navigate to appointments page
        this.router.navigate(['/precover/appointments']);
        this.voiceCallService.endCall();
      },
      error => {
        console.error('Error booking appointment:', error);
      }
    );
  }
  
  getStatusMessage(): string {
    if (!this.callState) return '';
    
    switch (this.callState.status) {
      case 'connecting':
        return 'Connecting to AI Health Assistant...';
      case 'in-progress':
        return 'AI Health Assessment in Progress';
      case 'analyzing':
        return 'Analyzing your responses...';
      case 'completed':
        return 'Assessment Complete';
      default:
        return '';
    }
  }
  
  getStatusIcon(): string {
    if (!this.callState) return 'phone';
    
    switch (this.callState.status) {
      case 'connecting':
        return 'phone_in_talk';
      case 'in-progress':
        return 'record_voice_over';
      case 'analyzing':
        return 'psychology';
      case 'completed':
        return 'check_circle';
      default:
        return 'phone';
    }
  }
}
