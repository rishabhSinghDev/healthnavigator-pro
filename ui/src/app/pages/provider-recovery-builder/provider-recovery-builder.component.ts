import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

interface Milestone {
  title: string;
  description: string;
  targetDate: string;
  durationWeeks: number;
}

interface ActionItem {
  title: string;
  description: string;
  category: 'medication' | 'exercise' | 'follow-up' | 'lifestyle';
  dueDate: string;
  priority: 'high' | 'medium' | 'low';
}

@Component({
  selector: 'app-provider-recovery-builder',
  templateUrl: './provider-recovery-builder.component.html',
  styleUrls: ['./provider-recovery-builder.component.scss']
})
export class ProviderRecoveryBuilderComponent implements OnInit {
  patientId: string = '';
  patientName = 'Rishabh Singh';
  
  // Plan Details
  planTitle = '';
  startDate = '';
  estimatedDuration = 12; // weeks
  
  // Milestones
  milestones: Milestone[] = [
    { title: '', description: '', targetDate: '', durationWeeks: 2 }
  ];
  
  // Action Items
  actionItems: ActionItem[] = [
    { title: '', description: '', category: 'medication', dueDate: '', priority: 'medium' }
  ];

  constructor(private route: ActivatedRoute, private router: Router) {}

  ngOnInit(): void {
    this.patientId = this.route.snapshot.paramMap.get('patientId') || 'PAT-001';
    // Set default start date to today
    const today = new Date();
    this.startDate = today.toISOString().split('T')[0];
  }

  addMilestone() {
    this.milestones.push({ title: '', description: '', targetDate: '', durationWeeks: 2 });
  }

  removeMilestone(index: number) {
    if (this.milestones.length > 1) {
      this.milestones.splice(index, 1);
    }
  }

  addActionItem() {
    this.actionItems.push({ title: '', description: '', category: 'medication', dueDate: '', priority: 'medium' });
  }

  removeActionItem(index: number) {
    if (this.actionItems.length > 1) {
      this.actionItems.splice(index, 1);
    }
  }

  savePlan() {
    const plan = {
      patientId: this.patientId,
      planTitle: this.planTitle,
      startDate: this.startDate,
      estimatedDuration: this.estimatedDuration,
      milestones: this.milestones,
      actionItems: this.actionItems
    };
    
    console.log('Recovery Plan Created:', plan);
    alert(`Recovery plan "${this.planTitle}" created successfully for ${this.patientName}!`);
    this.router.navigate(['/provider/patient', this.patientId]);
  }

  cancel() {
    this.router.navigate(['/provider/patient', this.patientId]);
  }
}
