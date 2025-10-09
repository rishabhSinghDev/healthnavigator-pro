import { Component, OnInit } from '@angular/core';
import { AfterViewInit, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppStateService } from '../../../../shared/state/app-state.service';
import { Chart, ChartConfiguration, LineController, LineElement, PointElement, LinearScale, Tooltip, Legend, CategoryScale } from 'chart.js';

@Component({
  selector: 'app-monitor',
  templateUrl: './monitor.component.html',
  styleUrls: ['./monitor.component.scss']
})
export class MonitorComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;
  chart?: Chart;
  isSimulation = false;
  showThresholdAlert = false;
  showPhysicalActivityPrompt = false;
  showCallPrompt = false;
  showTextForm = false;
  showAllGoodMessage = false;
  
  // Text form data
  textFormData = {
    condition: '',
    mentalHealth: '',
    physicalVisit: '',
    preferredDate: '',
    preferredTime: ''
  };
  
  // Commented out for teammate to implement
  // private recognition: any;
  // private synthesis = window.speechSynthesis;

  constructor(
    public state: AppStateService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    Chart.register(LineController, LineElement, PointElement, LinearScale, Tooltip, Legend, CategoryScale);
  }

  ngOnInit(): void {
    // Check if this is a simulation
    this.route.queryParams.subscribe(params => {
      this.isSimulation = params['simulate'] === 'true';
      if (this.isSimulation) {
        this.startAnomalySimulation();
      }
    });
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
  private _simulationTimer: any;
  
  ngOnDestroy(): void {
    if (this._timer) clearInterval(this._timer);
    if (this._simulationTimer) clearTimeout(this._simulationTimer);
    // Commented out for teammate
    // if (this.recognition) this.recognition.stop();
    // this.synthesis.cancel();
    this.chart?.destroy();
  }

  startAnomalySimulation() {
    // After 8 seconds, simulate threshold breach (slower for better visibility)
    this._simulationTimer = setTimeout(() => {
      this.simulateThresholdBreach();
    }, 8000);
  }

  simulateThresholdBreach() {
    // Gradually increase heart rate for better visibility
    const s = this.state.vitals();
    if (s) {
      let currentHR = s.hr;
      const targetHR = 125; // Above threshold of 105
      
      // Gradually increase HR over 3 seconds
      const increaseInterval = setInterval(() => {
        if (currentHR < targetHR) {
          currentHR += 5;
          this.state.vitals.set({ ...s, hr: Math.min(currentHR, targetHR) });
        } else {
          clearInterval(increaseInterval);
          // Show threshold alert after HR reaches peak
          setTimeout(() => {
            this.showThresholdAlert = true;
            // After 3 seconds, show physical activity prompt
            setTimeout(() => {
              this.showThresholdAlert = false;
              this.showPhysicalActivityPrompt = true;
            }, 3000);
          }, 500);
        }
      }, 200);
    }
  }

  onPhysicalActivityResponse(wasExercising: boolean) {
    this.showPhysicalActivityPrompt = false;
    
    if (wasExercising) {
      // Show "all good" message in same card style
      this.showAllGoodMessage = true;
    } else {
      // Show call prompt
      this.showCallPrompt = true;
    }
  }

  onCallPromptResponse(wantsCall: boolean) {
    this.showCallPrompt = false;
    
    if (wantsCall) {
      // TODO: Start AI call (handled by teammate)
      alert('AI Call feature will be implemented by teammate');
      this.router.navigateByUrl('/precover');
    } else {
      // Show text form
      this.showTextForm = true;
    }
  }

  submitTextForm() {
    // Validate form
    if (!this.textFormData.condition || !this.textFormData.mentalHealth || 
        !this.textFormData.physicalVisit || !this.textFormData.preferredDate || 
        !this.textFormData.preferredTime) {
      alert('Please fill in all fields');
      return;
    }
    
    // Analyze condition text for specialty
    const condition = this.textFormData.condition.toLowerCase();
    let specialty = 'General';
    
    if (condition.includes('chest') || condition.includes('heart') || condition.includes('breath')) {
      specialty = 'Cardiology';
    } else if (condition.includes('knee') || condition.includes('joint') || condition.includes('pain')) {
      specialty = 'Orthopedics';
    } else if (condition.includes('skin') || condition.includes('rash')) {
      specialty = 'Dermatology';
    }
    
    // Navigate to Find Care with recommended specialty
    this.router.navigate(['/autonav/search'], { 
      queryParams: { specialty, skipChat: 'true' } 
    });
  }

  cancelTextForm() {
    this.showTextForm = false;
    this.router.navigateByUrl('/precover');
  }

  closeAllGoodMessage() {
    this.showAllGoodMessage = false;
    this.router.navigateByUrl('/precover');
  }

  cancelPhysicalActivityPrompt() {
    this.showPhysicalActivityPrompt = false;
    this.router.navigateByUrl('/precover');
  }

  cancelCallPrompt() {
    this.showCallPrompt = false;
    this.router.navigateByUrl('/precover');
  }

  // AI Call methods commented out for teammate to implement
  /*
  startAICall() {
    // To be implemented by teammate
  }
  */
}
