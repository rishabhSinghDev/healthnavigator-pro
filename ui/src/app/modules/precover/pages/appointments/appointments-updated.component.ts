import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../../services/api.service';
import { Router } from '@angular/router';

interface Appointment {
  id: string;
  date: string;
  time: string;
  provider: string;
  specialty: string;
  status: 'completed' | 'upcoming' | 'cancelled' | 'confirmed';
  location: string;
  patientName?: string;
  type?: string;
}

@Component({
  selector: 'app-appointments',
  templateUrl: './appointments.component.html',
  styleUrls: ['./appointments.component.scss']
})
export class AppointmentsComponent implements OnInit {
  appointments: Appointment[] = [];
  loading = false;

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadAppointments();
  }

  loadAppointments() {
    this.loading = true;
    const memberId = localStorage.getItem('userId') || 'MEM-2024-001';
    
    this.apiService.getAppointments(memberId).subscribe(
      appointments => {
        this.appointments = appointments.map(a => ({
          id: a.id || a.appointmentId,
          date: a.date,
          time: a.time,
          provider: a.provider || a.providerName,
          specialty: a.specialty,
          status: a.status as any,
          location: a.location,
          patientName: a.patientName,
          type: a.type
        }));
        this.loading = false;
      },
      error => {
        console.error('Error loading appointments:', error);
        this.loading = false;
        // Fallback to some default data for demo
        this.appointments = [
          {
            id: 'APT-001',
            date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
            time: '10:00 AM',
            provider: 'Dr. Priya Patel',
            specialty: 'Orthopedics',
            status: 'upcoming',
            location: 'Max Hospital, Sector 19, Noida'
          }
        ];
      }
    );
  }

  get upcomingAppointments() {
    return this.appointments.filter(a => a.status === 'upcoming' || a.status === 'confirmed');
  }

  get pastAppointments() {
    return this.appointments.filter(a => a.status === 'completed');
  }

  cancelAppointment(id: string) {
    const appointment = this.appointments.find(a => a.id === id);
    if (appointment) {
      appointment.status = 'cancelled';
      // In a real app, this would call an API to cancel
      console.log('Appointment cancelled:', id);
    }
  }

  rescheduleAppointment(id: string) {
    // Navigate to search page to reschedule
    const appointment = this.appointments.find(a => a.id === id);
    if (appointment) {
      this.router.navigate(['/autonav/search'], { 
        queryParams: { 
          specialty: appointment.specialty,
          skipChat: 'true',
          reschedule: id
        } 
      });
    }
  }

  joinChat(appointmentId: string) {
    this.router.navigate(['/precover/provider-chat', appointmentId]);
  }
}
