import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  username = '';
  password = '';
  errorMessage = '';
  loading = false;

  constructor(
    private router: Router,
    private apiService: ApiService
  ) {}

  login() {
    this.errorMessage = '';
    this.loading = true;
    
    // Call API service for authentication
    this.apiService.login(this.username, this.password).subscribe(
      response => {
        this.loading = false;
        if (response) {
          // Store authentication data
          localStorage.setItem('token', response.token);
          localStorage.setItem('userId', response.userId);
          localStorage.setItem('userRole', response.role);
          localStorage.setItem('userName', response.name);
          localStorage.removeItem('anomalyShown'); // Clear flag on fresh login
          
          // Navigate based on role
          if (response.role === 'member') {
            this.router.navigateByUrl('/precover');
          } else if (response.role === 'provider') {
            this.router.navigateByUrl('/provider');
          }
        } else {
          this.errorMessage = 'Invalid credentials. Try member123/memberpassword or provider123/providerpassword';
        }
      },
      error => {
        this.loading = false;
        console.error('Login error:', error);
        // Fallback to hardcoded for demo
        if (this.username === 'member123' && this.password === 'memberpassword') {
          localStorage.setItem('userRole', 'member');
          localStorage.setItem('userId', 'MEM-2024-001');
          localStorage.setItem('userName', 'Rishabh');
          localStorage.removeItem('anomalyShown');
          this.router.navigateByUrl('/precover');
        } else if (this.username === 'provider123' && this.password === 'providerpassword') {
          localStorage.setItem('userRole', 'provider');
          localStorage.setItem('userId', 'PROV-001');
          localStorage.setItem('userName', 'Dr. Sharma');
          this.router.navigateByUrl('/provider');
        } else {
          this.errorMessage = 'Invalid credentials. Try member123/memberpassword or provider123/providerpassword';
        }
      }
    );
  }
}
