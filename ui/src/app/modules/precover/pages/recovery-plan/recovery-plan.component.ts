import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../../services/api.service';

interface Milestone {
  id?: string;
  title: string;
  description?: string;
  targetDate?: string;
  status: 'completed' | 'in-progress' | 'pending';
  progress: number;
}

@Component({
  selector: 'app-recovery-plan',
  templateUrl: './recovery-plan.component.html',
  styleUrls: ['./recovery-plan.component.scss']
})
export class RecoveryPlanComponent implements OnInit {
  planTitle: string | null = null;
  providerName: string | null = null;
  providerId: string | null = null;
  startDate: string | null = null;
  estimatedCompletion: string | null = null;
  overallProgress = 0;
  loading = false;
  hasPlan = false;
  message: string | null = null;

  milestones: Milestone[] = [];

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadRecoveryPlan();
  }

  loadRecoveryPlan() {
    this.loading = true;
    const memberId = localStorage.getItem('userId') || 'MEM-2024-001';
    
    console.log('📋 Loading recovery plan for:', memberId);
    
    this.apiService.getRecoveryPlan(memberId).subscribe(
      plan => {
        console.log('✅ Recovery plan response:', plan);
        
        if (plan && plan.planId) {
          this.hasPlan = true;
          this.planTitle = plan.title;
          this.providerName = plan.createdBy;
          this.providerId = plan.createdByProviderId;
          this.startDate = new Date(plan.startDate).toLocaleDateString();
          this.overallProgress = plan.overallProgress || 0;
          
          // Calculate estimated completion
          if (plan.durationWeeks) {
            const start = new Date(plan.startDate);
            const end = new Date(start);
            end.setDate(end.getDate() + (plan.durationWeeks * 7));
            this.estimatedCompletion = end.toLocaleDateString();
          }
          
          // Map milestones
          this.milestones = (plan.milestones || []).map((m: any) => ({
            id: m.id,
            title: m.title,
            status: m.status,
            progress: m.progress
          }));
        } else {
          this.hasPlan = false;
          this.message = plan.message || 'No recovery plan assigned yet.';
        }
        
        this.loading = false;
      },
      error => {
        console.error('❌ Error loading recovery plan:', error);
        this.loading = false;
        this.hasPlan = false;
        this.message = 'Unable to load recovery plan. Please try again later.';
      }
    );
  }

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
