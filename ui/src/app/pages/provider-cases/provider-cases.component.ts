import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

interface Case {
  id: string;
  patientName: string;
  patientId: string;
  issue: string;
  severity: 'high' | 'medium' | 'low';
  status: 'new' | 'in-progress' | 'pending-approval' | 'resolved';
  assignedDate: string;
  lastUpdate: string;
}

@Component({
  selector: 'app-provider-cases',
  templateUrl: './provider-cases.component.html',
  styleUrls: ['./provider-cases.component.scss']
})
export class ProviderCasesComponent implements OnInit {
  cases: Case[] = [];
  loading = false;
  providerId: string = '';
  providerName: string = '';

  constructor(
    private router: Router,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    // Get logged-in provider info from localStorage
    this.providerId = localStorage.getItem('userId') || 'PROV-001';
    this.providerName = localStorage.getItem('userName') || 'Dr. Rajesh Sharma';
    this.loadCases();
  }

  loadCases(): void {
    this.loading = true;
    console.log('🔍 Loading cases for provider:', this.providerId);
    
    // Fetch appointments for this provider
    this.apiService.getProviderAppointments(this.providerId).subscribe(
      appointments => {
        console.log('✅ Received appointments:', appointments);
        
        // Convert appointments to cases format
        this.cases = appointments.map((appt: any) => {
          const patientId = this.getPatientIdFromMemberId(appt.memberId || 'MEM-2024-001');
          console.log(`Converting: memberId=${appt.memberId} → patientId=${patientId}`);
          
          return {
            id: appt.id,
            patientName: appt.patientName,
            patientId: patientId,
            issue: appt.reason || appt.type,
            severity: this.determineSeverity(appt.severityScore),
            status: this.mapStatus(appt.status),
            assignedDate: appt.date,
            lastUpdate: this.calculateLastUpdate(appt.date)
          };
        });
        
        console.log('📊 Final cases:', this.cases);
        this.loading = false;
      },
      error => {
        console.error('❌ Error loading cases:', error);
        this.loading = false;
        // Show empty state
        this.cases = [];
      }
    );
  }

  getPatientIdFromMemberId(memberId: string): string {
    // Convert MEM-2024-001 to PAT-001
    return memberId.replace('MEM-2024-', 'PAT-');
  }

  determineSeverity(severityScore?: number): 'high' | 'medium' | 'low' {
    if (!severityScore) return 'medium';
    if (severityScore >= 7) return 'high';
    if (severityScore >= 4) return 'medium';
    return 'low';
  }

  mapStatus(appointmentStatus: string): 'new' | 'in-progress' | 'pending-approval' | 'resolved' {
    switch(appointmentStatus) {
      case 'upcoming':
      case 'confirmed':
        return 'new';
      case 'in-progress':
        return 'in-progress';
      case 'completed':
        return 'resolved';
      default:
        return 'new';
    }
  }

  calculateLastUpdate(appointmentDate: string): string {
    const date = new Date(appointmentDate);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  }

  viewPatientDetails(patientId: string) {
    this.router.navigate(['/provider/patient', patientId]);
  }

  getSeverityColor(severity: string): string {
    switch(severity) {
      case 'high': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300';
      case 'medium': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300';
      case 'low': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
      default: return 'bg-slate-100 text-slate-600';
    }
  }

  getStatusColor(status: string): string {
    switch(status) {
      case 'new': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
      case 'in-progress': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300';
      case 'pending-approval': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300';
      case 'resolved': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
      default: return 'bg-slate-100 text-slate-600';
    }
  }
}
