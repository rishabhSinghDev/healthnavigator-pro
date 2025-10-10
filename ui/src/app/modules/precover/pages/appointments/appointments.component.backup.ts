import { Component } from '@angular/core';

interface Appointment {
  id: string;
  date: string;
  time: string;
  provider: string;
  specialty: string;
  status: 'completed' | 'upcoming' | 'cancelled';
  location: string;
}

@Component({
  selector: 'app-appointments',
  templateUrl: './appointments.component.html',
  styleUrls: ['./appointments.component.scss']
})
export class AppointmentsComponent {
  appointments: Appointment[] = [
    {
      id: 'APT-001',
      date: '2024-10-15',
      time: '10:00 AM',
      provider: 'Noida Knee & Joint Care',
      specialty: 'Orthopedics',
      status: 'upcoming',
      location: 'Sector 62, Noida'
    },
    {
      id: 'APT-002',
      date: '2024-09-28',
      time: '2:30 PM',
      provider: 'HeartCare Noida',
      specialty: 'Cardiology',
      status: 'completed',
      location: 'Sector 18, Noida'
    },
    {
      id: 'APT-003',
      date: '2024-09-15',
      time: '11:00 AM',
      provider: 'Metro ENT Center',
      specialty: 'ENT',
      status: 'completed',
      location: 'Sector 15, Noida'
    },
    {
      id: 'APT-004',
      date: '2024-08-22',
      time: '3:00 PM',
      provider: 'Sunrise Dermatology',
      specialty: 'Dermatology',
      status: 'cancelled',
      location: 'Sector 50, Noida'
    }
  ];

  get upcomingAppointments() {
    return this.appointments.filter(a => a.status === 'upcoming');
  }

  get pastAppointments() {
    return this.appointments.filter(a => a.status === 'completed' || a.status === 'cancelled');
  }

  getStatusColor(status: string): string {
    switch(status) {
      case 'upcoming': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
      case 'completed': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
      case 'cancelled': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300';
      default: return 'bg-slate-100 text-slate-700';
    }
  }
}
