import { Component } from '@angular/core';
import { Router } from '@angular/router';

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
export class ProviderCasesComponent {
  cases: Case[] = [
    {
      id: 'CASE-001',
      patientName: 'Rishabh Singh',
      patientId: 'PAT-001',
      issue: 'Knee pain with elevated inflammation markers',
      severity: 'high',
      status: 'new',
      assignedDate: '2024-10-08',
      lastUpdate: '10 min ago'
    },
    {
      id: 'CASE-002',
      patientName: 'Priya Sharma',
      patientId: 'PAT-002',
      issue: 'Irregular heartbeat detected',
      severity: 'high',
      status: 'in-progress',
      assignedDate: '2024-10-07',
      lastUpdate: '2 hours ago'
    },
    {
      id: 'CASE-003',
      patientName: 'Amit Kumar',
      patientId: 'PAT-003',
      issue: 'Post-op follow-up required',
      severity: 'medium',
      status: 'pending-approval',
      assignedDate: '2024-10-06',
      lastUpdate: '1 day ago'
    },
    {
      id: 'CASE-004',
      patientName: 'Neha Gupta',
      patientId: 'PAT-004',
      issue: 'Routine diabetes check',
      severity: 'low',
      status: 'in-progress',
      assignedDate: '2024-10-05',
      lastUpdate: '2 days ago'
    }
  ];

  constructor(private router: Router) {}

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
