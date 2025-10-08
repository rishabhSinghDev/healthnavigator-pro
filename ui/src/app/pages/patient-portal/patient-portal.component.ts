import { Component } from '@angular/core';
import { AfterViewInit, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { VitalsService, VitalsSample } from '../../services/vitals.service';
import { Chart, ChartConfiguration, LineController, LineElement, PointElement, LinearScale, TimeScale, Tooltip, Legend, CategoryScale } from 'chart.js';
import * as L from 'leaflet';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-patient-portal',
  templateUrl: './patient-portal.component.html',
  styleUrls: ['./patient-portal.component.scss']
})
export class PatientPortalComponent implements AfterViewInit, OnDestroy {
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('mapContainer') mapContainer!: ElementRef<HTMLDivElement>;

  chart?: Chart;
  vitalsSub?: Subscription;
  latest?: VitalsSample;
  heartClass = 'text-tranquil-500';
  map?: L.Map;

  constructor(private vitals: VitalsService) {
    // Register chart components
    Chart.register(LineController, LineElement, PointElement, LinearScale, Tooltip, Legend, CategoryScale);
  }

  ngAfterViewInit(): void {
    this.initChart();
    this.initMap();
    this.vitalsSub = this.vitals.streamMockVitals(1000).subscribe((s) => {
      this.latest = s;
      this.updateHeartClass(s.hr);
      this.pushChartSample(s);
    });
  }

  ngOnDestroy(): void {
    this.vitalsSub?.unsubscribe();
    this.chart?.destroy();
    this.map?.remove();
  }

  private initChart() {
    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;
    const cfg: ChartConfiguration<'line'> = {
      type: 'line',
      data: {
        labels: [],
        datasets: [
          {
            label: 'Heart Rate (bpm)',
            borderColor: '#41ae9a',
            backgroundColor: 'rgba(65,174,154,0.2)',
            data: [],
            tension: 0.35,
            pointRadius: 0,
          },
        ],
      },
      options: {
        responsive: true,
        scales: {
          x: { display: false },
          y: { beginAtZero: false, suggestedMin: 55, suggestedMax: 110 },
        },
        plugins: { legend: { display: false } },
        animation: { duration: 300 },
      },
    };
    this.chart = new Chart(ctx, cfg);
  }

  private pushChartSample(s: VitalsSample) {
    if (!this.chart) return;
    const MAX_POINTS = 30;
    const labels = this.chart.data.labels as any[];
    const ds = this.chart.data.datasets[0].data as number[];
    labels.push('');
    ds.push(s.hr);
    if (labels.length > MAX_POINTS) {
      labels.shift();
      ds.shift();
    }
    this.chart.update();
  }

  private updateHeartClass(hr: number) {
    // Calm green in normal, amber elevated, red high
    if (hr < 60) this.heartClass = 'text-tranquil-400';
    else if (hr < 90) this.heartClass = 'text-tranquil-500';
    else if (hr < 110) this.heartClass = 'text-amber-500';
    else this.heartClass = 'text-red-500';
  }

  private initMap() {
    this.map = L.map(this.mapContainer.nativeElement, { zoomControl: false }).setView([37.7749, -122.4194], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    const providers = [
      { name: 'Bay Cardio Clinic', lat: 37.779, lng: -122.419 },
      { name: 'Mission Heart Center', lat: 37.759, lng: -122.414 },
      { name: 'Pacifica Cardiology', lat: 37.73, lng: -122.48 },
    ];
    providers.forEach(p => {
      L.marker([p.lat, p.lng]).addTo(this.map!).bindPopup(`<b>${p.name}</b>`);
    });
  }
}
