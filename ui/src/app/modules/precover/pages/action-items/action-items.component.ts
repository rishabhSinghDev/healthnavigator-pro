import { Component } from '@angular/core';

interface ActionItem {
  id: string;
  title: string;
  description: string;
  category: 'medication' | 'exercise' | 'follow-up' | 'lifestyle';
  dueDate: string;
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
}

@Component({
  selector: 'app-action-items',
  templateUrl: './action-items.component.html',
  styleUrls: ['./action-items.component.scss']
})
export class ActionItemsComponent {
  actionItems: ActionItem[] = [
    {
      id: 'ACT-001',
      title: 'Take pain medication',
      description: 'Ibuprofen 400mg, twice daily with food',
      category: 'medication',
      dueDate: '2024-10-08',
      completed: false,
      priority: 'high'
    },
    {
      id: 'ACT-002',
      title: 'Physical therapy session',
      description: 'Attend PT at Noida Rehab Center, 10:00 AM',
      category: 'exercise',
      dueDate: '2024-10-09',
      completed: false,
      priority: 'high'
    },
    {
      id: 'ACT-003',
      title: 'Complete home exercises',
      description: 'Leg raises (3 sets of 10), Ankle pumps (5 minutes)',
      category: 'exercise',
      dueDate: '2024-10-08',
      completed: true,
      priority: 'medium'
    },
    {
      id: 'ACT-004',
      title: 'Schedule follow-up appointment',
      description: 'Book 2-week check-up with Dr. Sharma',
      category: 'follow-up',
      dueDate: '2024-10-10',
      completed: false,
      priority: 'high'
    },
    {
      id: 'ACT-005',
      title: 'Apply ice pack',
      description: '20 minutes, 3 times daily to reduce swelling',
      category: 'lifestyle',
      dueDate: '2024-10-08',
      completed: true,
      priority: 'medium'
    },
    {
      id: 'ACT-006',
      title: 'Track daily steps',
      description: 'Aim for 2000 steps, gradually increasing',
      category: 'exercise',
      dueDate: '2024-10-08',
      completed: false,
      priority: 'low'
    },
    {
      id: 'ACT-007',
      title: 'Maintain healthy diet',
      description: 'High protein, anti-inflammatory foods',
      category: 'lifestyle',
      dueDate: '2024-10-08',
      completed: false,
      priority: 'medium'
    }
  ];

  get itemsByCategory() {
    return {
      medication: this.actionItems.filter(i => i.category === 'medication'),
      exercise: this.actionItems.filter(i => i.category === 'exercise'),
      'follow-up': this.actionItems.filter(i => i.category === 'follow-up'),
      lifestyle: this.actionItems.filter(i => i.category === 'lifestyle')
    };
  }

  get completedCount() {
    return this.actionItems.filter(i => i.completed).length;
  }

  get totalCount() {
    return this.actionItems.length;
  }

  toggleItem(item: ActionItem) {
    item.completed = !item.completed;
  }

  getCategoryIcon(category: string): string {
    switch(category) {
      case 'medication': return 'medication';
      case 'exercise': return 'fitness_center';
      case 'follow-up': return 'event';
      case 'lifestyle': return 'spa';
      default: return 'check_circle';
    }
  }

  getCategoryColor(category: string): string {
    switch(category) {
      case 'medication': return 'text-red-600';
      case 'exercise': return 'text-blue-600';
      case 'follow-up': return 'text-purple-600';
      case 'lifestyle': return 'text-green-600';
      default: return 'text-slate-600';
    }
  }

  getPriorityColor(priority: string): string {
    switch(priority) {
      case 'high': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300';
      case 'medium': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300';
      case 'low': return 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300';
      default: return 'bg-slate-100 text-slate-600';
    }
  }
}
