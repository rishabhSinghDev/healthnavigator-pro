import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-app-shell',
  templateUrl: './app-shell.component.html',
  styleUrls: ['./app-shell.component.scss']
})
export class AppShellComponent {
  @Input() isDark = false;
  @Input() title = '';
  @Output() themeToggle = new EventEmitter<boolean>();

  constructor(private router: Router) {}

  onThemeToggle(checked: boolean) {
    this.themeToggle.emit(checked);
  }

  logout() {
    localStorage.removeItem('userRole');
    localStorage.removeItem('anomalyShown');
    this.router.navigateByUrl('/login');
  }
}
