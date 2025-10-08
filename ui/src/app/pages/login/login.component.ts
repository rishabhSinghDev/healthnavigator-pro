import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  username = '';
  password = '';
  errorMessage = '';

  constructor(private router: Router) {}

  login() {
    this.errorMessage = '';
    // Hardcoded credentials
    if (this.username === 'member123' && this.password === 'memberpassword') {
      localStorage.setItem('userRole', 'member');
      localStorage.removeItem('anomalyShown'); // Clear flag on fresh login
      this.router.navigateByUrl('/precover');
    } else if (this.username === 'provider123' && this.password === 'providerpassword') {
      localStorage.setItem('userRole', 'provider');
      this.router.navigateByUrl('/provider');
    } else {
      this.errorMessage = 'Invalid credentials. Try member123/memberpassword or provider123/providerpassword';
    }
  }
}
