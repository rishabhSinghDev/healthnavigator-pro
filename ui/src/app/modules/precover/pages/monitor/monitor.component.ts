import { Component } from '@angular/core';
import { AfterViewInit, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { AppStateService } from '../../../../shared/state/app-state.service';
import { Chart, ChartConfiguration, LineController, LineElement, PointElement, LinearScale, Tooltip, Legend, CategoryScale } from 'chart.js';

@Component({
  selector: 'app-monitor',
  templateUrl: './monitor.component.html',
  styleUrls: ['./monitor.component.scss']
})
export class MonitorComponent implements AfterViewInit, OnDestroy {
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;
  chart?: Chart;

  constructor(public state: AppStateService) {
    Chart.register(LineController, LineElement, PointElement, LinearScale, Tooltip, Legend, CategoryScale);
  }

  ngAfterViewInit(): void {
    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;
    const cfg: ChartConfiguration<'line'> = {
      type: 'line',
      data: { labels: [], datasets: [{ label: 'Heart Rate (bpm)', borderColor: '#41ae9a', backgroundColor: 'rgba(65,174,154,0.2)', data: [], tension: 0.35, pointRadius: 0 }] },
      options: { responsive: true, scales: { x: { display: false }, y: { suggestedMin: 55, suggestedMax: 110 } }, plugins: { legend: { display: false } }, animation: { duration: 300 } }
    };
    this.chart = new Chart(ctx, cfg);

    // Subscribe to signal changes by polling in an interval for simplicity (Angular 16 without effect())
    const push = () => {
      const s = this.state.vitals();
      if (!this.chart || !s) return;
      const labels = this.chart.data.labels as any[];
      const ds = this.chart.data.datasets[0].data as number[];
      labels.push('');
      ds.push(s.hr);
      if (labels.length > 30) { labels.shift(); ds.shift(); }
      this.chart.update();
    };
    this._timer = setInterval(push, 1000) as any;
  }

  private _timer: any;
  ngOnDestroy(): void {
    if (this._timer) clearInterval(this._timer);
    this.chart?.destroy();
  }
}
