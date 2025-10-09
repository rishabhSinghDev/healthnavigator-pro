import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-provider-intake',
  templateUrl: './provider-intake.component.html',
  styleUrls: ['./provider-intake.component.scss']
})
export class ProviderIntakeComponent {
  constructor(private router: Router) {}

  startIntakeCall() {
    // TODO: Start AI intake call (to be implemented by teammate)
    alert('AI Intake Call feature will be implemented by teammate. This will gather patient information and create an appointment.');
  }

  goBack() {
    this.router.navigateByUrl('/provider');
  }
}
