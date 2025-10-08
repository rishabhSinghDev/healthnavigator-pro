import { Component } from '@angular/core';

@Component({
  selector: 'app-goals',
  templateUrl: './goals.component.html',
  styleUrls: ['./goals.component.scss']
})
export class GoalsComponent {
  goals = [
    { key: 'steps', title: 'Daily Steps', target: 8000, current: 5200, unit: 'steps' },
    { key: 'diet', title: 'Anti-inflammatory Diet', target: 100, current: 65, unit: '%' },
    { key: 'sleep', title: 'Sleep', target: 7, current: 5.5, unit: 'hrs' },
  ];

  progress(goal: any) {
    const pct = Math.min(100, Math.round((goal.current / goal.target) * 100));
    return isNaN(pct) ? 0 : pct;
  }

  markDone(goal: any) {
    // Visual increment only (mock)
    if (goal.key === 'steps') goal.current = Math.min(goal.target, goal.current + 1000);
    if (goal.key === 'diet') goal.current = Math.min(goal.target, goal.current + 10);
    if (goal.key === 'sleep') goal.current = Math.min(goal.target, +(goal.current + 0.5).toFixed(1));
  }
}
