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
  ) {
    // Clear any existing session on login page load
    this.clearSession();
  }

  clearSession() {
    console.log('🔓 Clearing session data');
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('anomalyShown');
  }

  login() {
    this.errorMessage = '';
    this.loading = true;
    
    console.log('🔐 Attempting login with:', this.username);
    
    // Call API service for authentication
    this.apiService.login(this.username, this.password).subscribe(
      response => {
        this.loading = false;
        console.log('✅ Login response:', response);
        
        if (response) {
          // Store authentication data
          localStorage.setItem('token', response.token);
          localStorage.setItem('userId', response.userId);
          localStorage.setItem('userRole', response.role);
          localStorage.setItem('userName', response.name);
          localStorage.removeItem('anomalyShown'); // Clear flag on fresh login
          
          console.log('✅ Stored in localStorage:', {
            userId: response.userId,
            userRole: response.role,
            userName: response.name
          });
          
          // Navigate based on role
          if (response.role === 'member') {
            console.log('➡️ Navigating to /precover');
            this.router.navigateByUrl('/precover');
          } else if (response.role === 'provider') {
            console.log('➡️ Navigating to /provider');
            this.router.navigateByUrl('/provider');
          } else {
            console.warn('⚠️ Unknown role:', response.role);
          }
        } else {
          console.error('❌ Empty response from login');
          this.errorMessage = 'Invalid credentials. Please check your username and password.';
        }
      },
      error => {
        this.loading = false;
        console.error('Login error:', error);
        
        // Show appropriate error message
        if (error.status === 401) {
          this.errorMessage = 'Invalid username or password. Please try again.';
        } else if (error.status === 0) {
          this.errorMessage = 'Cannot connect to server. Please ensure backend is running on port 5000.';
        } else {
          this.errorMessage = 'Login failed. Please try again.';
        }
      }
    );
  }
}
