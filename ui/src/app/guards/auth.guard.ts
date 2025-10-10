import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  
  constructor(private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | Promise<boolean> | boolean {
    
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('userRole');
    const userId = localStorage.getItem('userId');
    
    console.log('🔒 AuthGuard check:', { token, userRole, userId, url: state.url });
    
    // Check if user is authenticated
    if (!token || !userRole || !userId) {
      console.log('❌ No authentication found - redirecting to login');
      this.router.navigate(['/login']);
      return false;
    }
    
    // Check role-based access
    if (state.url.startsWith('/provider')) {
      if (userRole !== 'provider') {
        console.log('❌ Not a provider - redirecting to member dashboard');
        this.router.navigate(['/precover']);
        return false;
      }
    } else if (state.url.startsWith('/precover') || state.url.startsWith('/autonav')) {
      if (userRole !== 'member') {
        console.log('❌ Not a member - redirecting to provider dashboard');
        this.router.navigate(['/provider']);
        return false;
      }
    }
    
    console.log('✅ Authentication valid - allowing access');
    return true;
  }
}
