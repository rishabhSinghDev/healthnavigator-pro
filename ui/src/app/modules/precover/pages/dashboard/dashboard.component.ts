import { Component } from '@angular/core';
import { AppStateService } from '../../../../shared/state/app-state.service';
import { computed } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {
  name = this.state.userName;
  watchConnected = this.state.watchConnected;
  statusLabel = this.state.statusLabel;
  recentAlert = this.state.recentAlert;
  profile = this.state.memberProfile;
  entered = false;
  showAnomalyNotification = false;

  greeting = computed(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  });

  constructor(private state: AppStateService, private router: Router) {
    setTimeout(() => (this.entered = true), 50);
    // Show anomaly notification only once after login (check localStorage flag)
    const anomalyShown = localStorage.getItem('anomalyShown');
    if (!anomalyShown) {
      setTimeout(() => {
        this.showAnomalyNotification = true;
        localStorage.setItem('anomalyShown', 'true');
      }, 5000);
    }
  }

  goMonitor() { this.router.navigateByUrl('/precover/monitor'); }
  goFindCare() { this.router.navigateByUrl('/autonav/search'); }
  
  goToSpecialists() {
    // Navigate to Find Care with pre-set Orthopedics specialty (most providers)
    this.router.navigate(['/autonav/search'], { queryParams: { specialty: 'Orthopedics', skipChat: 'true' } });
  }
  
  dismissNotification() {
    this.showAnomalyNotification = false;
  }
}
