import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';

interface Notification {
  id: string;
  type: 'appointment' | 'message' | 'alert';
  title: string;
  message: string;
  time: string;
  read: boolean;
  patientId?: string;
}

@Component({
  selector: 'app-app-shell',
  templateUrl: './app-shell.component.html',
  styleUrls: ['./app-shell.component.scss']
})
export class AppShellComponent {
  @Input() isDark = false;
  @Input() title = '';
  @Output() themeToggle = new EventEmitter<boolean>();

  notifications: Notification[] = [
    {
      id: '1',
      type: 'appointment',
      title: 'New Appointment Scheduled',
      message: 'Rishabh Singh - Tomorrow at 10:00 AM',
      time: '5 min ago',
      read: false,
      patientId: 'PAT-001'
    },
    {
      id: '2',
      type: 'appointment',
      title: 'Appointment Rescheduled',
      message: 'Priya Sharma - Moved to Friday 2:00 PM',
      time: '1 hour ago',
      read: false,
      patientId: 'PAT-002'
    },
    {
      id: '3',
      type: 'message',
      title: 'New Message',
      message: 'Amit Kumar: "How should I take the medication?"',
      time: '2 hours ago',
      read: false,
      patientId: 'PAT-003'
    },
    {
      id: '4',
      type: 'alert',
      title: 'Recovery Plan Alert',
      message: 'Neha Gupta is not following the recovery plan',
      time: '3 hours ago',
      read: false,
      patientId: 'PAT-004'
    },
    {
      id: '5',
      type: 'appointment',
      title: 'Appointment Cancelled',
      message: 'Rahul Verma cancelled appointment for today',
      time: '1 day ago',
      read: true,
      patientId: 'PAT-005'
    }
  ];

  get isMemberPortal(): boolean {
    return localStorage.getItem('userRole') === 'member';
  }

  get isProviderPortal(): boolean {
    return localStorage.getItem('userRole') === 'provider';
  }

  get unreadCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }

  constructor(private router: Router) {}

  onThemeToggle(checked: boolean) {
    this.themeToggle.emit(checked);
  }

  logout() {
    localStorage.removeItem('userRole');
    localStorage.removeItem('anomalyShown');
    this.router.navigateByUrl('/login');
  }

  handleNotificationClick(notification: Notification) {
    notification.read = true;
    
    if (notification.type === 'appointment') {
      // Navigate to patient details
      if (notification.patientId) {
        this.router.navigate(['/provider/patient', notification.patientId]);
      }
    } else if (notification.type === 'message') {
      // Navigate to chat
      if (notification.patientId) {
        this.router.navigate(['/provider/chat', notification.patientId]);
      }
    } else if (notification.type === 'alert') {
      // Navigate to patient details
      if (notification.patientId) {
        this.router.navigate(['/provider/patient', notification.patientId]);
      }
    }
  }

  getNotificationIcon(type: string): string {
    switch(type) {
      case 'appointment': return 'event';
      case 'message': return 'message';
      case 'alert': return 'warning';
      default: return 'notifications';
    }
  }

  getNotificationColor(type: string): string {
    switch(type) {
      case 'appointment': return 'text-blue-600';
      case 'message': return 'text-green-600';
      case 'alert': return 'text-amber-600';
      default: return 'text-slate-600';
    }
  }
}
