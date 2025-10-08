import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  template: `
    <app-app-shell
      *ngIf="!isLoginPage"
      [isDark]="isDark"
      [title]="title"
      (themeToggle)="toggleTheme($event)">
    </app-app-shell>
    <router-outlet *ngIf="isLoginPage"></router-outlet>
  `
})
export class AppComponent {
  title = 'ui';

  isDark = false;

  constructor(private router: Router) {
    // Initialize theme from persisted preference or system
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') {
      this.isDark = true;
    } else if (saved === 'light') {
      this.isDark = false;
    } else {
      // fallback: prefer light for demo tranquility
      this.isDark = false;
    }
    this.applyTheme();

    // Update toolbar title from current route
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => {
      const url = this.router.url;
      this.title = this.computeTitle(url);
    });
    // initial
    this.title = this.computeTitle(this.router.url);
  }

  toggleTheme(checked: boolean) {
    this.isDark = checked;
    localStorage.setItem('theme', this.isDark ? 'dark' : 'light');
    this.applyTheme();
  }

  private applyTheme() {
    const root = document.documentElement;
    if (this.isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }

  private computeTitle(url: string): string {
    if (url.startsWith('/precover')) return 'PreCover';
    if (url.startsWith('/autonav')) return 'AutoNav';
    if (url.startsWith('/provider')) return 'Provider';
    if (url.startsWith('/login')) return 'Login';
    return 'AutoNav';
  }

  get isLoginPage(): boolean {
    return this.router.url.startsWith('/login');
  }
}
