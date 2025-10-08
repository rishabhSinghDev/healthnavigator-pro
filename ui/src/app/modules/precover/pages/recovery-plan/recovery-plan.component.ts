import { Component } from '@angular/core';

interface Milestone {
  title: string;
  description: string;
  targetDate: string;
  status: 'completed' | 'in-progress' | 'pending';
  progress: number;
}

@Component({
  selector: 'app-recovery-plan',
  templateUrl: './recovery-plan.component.html',
  styleUrls: ['./recovery-plan.component.scss']
})
export class RecoveryPlanComponent {
  planTitle = 'Post-Knee Surgery Recovery Plan';
  providerName = 'Dr. Sharma - Noida Knee & Joint Care';
  startDate = '2024-09-01';
  estimatedCompletion = '2024-12-01';
  overallProgress = 45;

  milestones: Milestone[] = [
    {
      title: 'Phase 1: Immediate Post-Op (Weeks 1-2)',
      description: 'Rest, ice, compression, elevation. Pain management and wound care.',
      targetDate: '2024-09-14',
      status: 'completed',
      progress: 100
    },
    {
      title: 'Phase 2: Early Rehabilitation (Weeks 3-6)',
      description: 'Begin gentle range-of-motion exercises. Physical therapy 3x/week.',
      targetDate: '2024-10-12',
      status: 'in-progress',
      progress: 65
    },
    {
      title: 'Phase 3: Strength Building (Weeks 7-10)',
      description: 'Progressive resistance training. Increase weight-bearing activities.',
      targetDate: '2024-11-09',
      status: 'pending',
      progress: 0
    },
    {
      title: 'Phase 4: Return to Activity (Weeks 11-16)',
      description: 'Sport-specific training. Full return to normal activities.',
      targetDate: '2024-12-01',
      status: 'pending',
      progress: 0
    }
  ];

  getStatusColor(status: string): string {
    switch(status) {
      case 'completed': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
      case 'in-progress': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
      case 'pending': return 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300';
      default: return 'bg-slate-100 text-slate-600';
    }
  }

  getStatusIcon(status: string): string {
    switch(status) {
      case 'completed': return 'check_circle';
      case 'in-progress': return 'pending';
      case 'pending': return 'radio_button_unchecked';
      default: return 'radio_button_unchecked';
    }
  }
}
