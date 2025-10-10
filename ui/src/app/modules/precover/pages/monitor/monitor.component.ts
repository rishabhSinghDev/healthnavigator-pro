import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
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
  @ViewChild('transcriptContainer') transcriptContainer?: ElementRef<HTMLDivElement>;
  chart?: Chart;
  isSimulation = false;
  showThresholdAlert = false;
  showPhysicalActivityPrompt = false;
  showCallPrompt = false;
  showTextForm = false;
  showAllGoodMessage = false;
  showAICallInterface = false;
  aiCallActive = false;
  aiCallTranscript: string[] = [];
  userResponses: any = {};
  
  // Text form data
  textFormData = {
    condition: '',
    mentalHealth: '',
    physicalVisit: '',
    preferredDate: '',
    preferredTime: ''
  };
  
  // Speech recognition
  private recognition: any;
  private synthesis = window.speechSynthesis;
  isListening = false;
  currentQuestion = 0;
  
  aiQuestions = [
    { id: 'symptoms', text: 'What symptoms or issues are you experiencing right now?' },
    { id: 'duration', text: 'How long have you been experiencing these symptoms?' },
    { id: 'severity', text: 'On a scale of 1 to 10, how severe is your discomfort?' },
    { id: 'mentalHealth', text: 'How are you feeling mentally? Any anxiety or stress?' },
    { id: 'physicalVisit', text: 'Are you comfortable with an in-person visit to a healthcare provider?' },
    { id: 'preferredDate', text: 'What date would work best for you? Please say the date.' },
    { id: 'timing', text: 'What time would work best for you? Morning, afternoon, or evening?' }
  ];

  showProviderButton = false;

  constructor(
    public state: AppStateService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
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
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {
        // Already stopped
      }
    }
    this.synthesis.cancel();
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
      // Start AI call
      this.startAICall();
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

  startAICall() {
    this.showAICallInterface = true;
    this.aiCallActive = true;
    this.currentQuestion = 0;
    this.aiCallTranscript = [];
    this.userResponses = {};
    
    // Initialize speech recognition
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.lang = 'en-US';
      
      this.recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        this.handleUserResponse(transcript);
      };
      
      this.recognition.onerror = () => {
        this.isListening = false;
      };
      
      this.recognition.onend = () => {
        this.isListening = false;
      };
    }
    
    // Start with first question
    this.askQuestion();
  }

  askQuestion() {
    if (this.currentQuestion >= this.aiQuestions.length) {
      this.endAICall();
      return;
    }
    
    const question = this.aiQuestions[this.currentQuestion];
    this.aiCallTranscript.push(`AI: ${question.text}`);
    this.scrollToBottom();
    
    // Speak the question
    this.speak(question.text);
  }

  speak(text: string) {
    if (this.synthesis) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1;
      utterance.pitch = 1;
      utterance.onend = () => {
        // Start listening after AI finishes speaking
        if (this.currentQuestion < this.aiQuestions.length) {
          setTimeout(() => this.startListening(), 500);
        }
      };
      this.synthesis.speak(utterance);
    }
  }

  startListening() {
    if (this.recognition && !this.isListening) {
      this.isListening = true;
      this.recognition.start();
      // Scroll when listening indicator appears
      this.scrollToBottom();
    }
  }

  handleUserResponse(transcript: string) {
    const question = this.aiQuestions[this.currentQuestion];
    this.userResponses[question.id] = transcript;
    this.aiCallTranscript.push(`You: ${transcript}`);
    this.scrollToBottom();
    
    // Move to next question
    this.currentQuestion++;
    setTimeout(() => this.askQuestion(), 1000);
  }

  skipQuestion() {
    const question = this.aiQuestions[this.currentQuestion];
    this.userResponses[question.id] = 'Skipped';
    this.aiCallTranscript.push(`You: [Skipped]`);
    this.scrollToBottom();
    this.currentQuestion++;
    this.askQuestion();
  }

  scrollToBottom() {
    // Force change detection first
    this.cdr.detectChanges();
    
    // Immediate scroll attempt
    this.performScroll();
    
    // Then scroll with multiple attempts to ensure it works
    setTimeout(() => {
      this.performScroll();
    }, 100);
    
    setTimeout(() => {
      this.performScroll();
    }, 300);
    
    setTimeout(() => {
      this.performScroll();
    }, 600);
  }

  private performScroll() {
    if (this.transcriptContainer) {
      const element = this.transcriptContainer.nativeElement;
      // Use scrollTop for instant scroll
      element.scrollTop = element.scrollHeight;
      console.log('Scrolled to:', element.scrollHeight, 'Current scrollTop:', element.scrollTop);
    }
  }

  endAICall() {
    this.aiCallActive = false;
    this.isListening = false;
    
    // Cancel any ongoing speech synthesis
    if (this.synthesis) {
      this.synthesis.cancel();
    }
    
    // Properly stop and dispose of speech recognition
    if (this.recognition) {
      try {
        // Remove event listeners to prevent memory leaks
        this.recognition.onresult = null;
        this.recognition.onerror = null;
        this.recognition.onend = null;
        
        // Stop the recognition
        this.recognition.stop();
        
        // Abort to immediately release microphone
        this.recognition.abort();
      } catch (e) {
        console.log('Recognition already stopped');
      }
      
      // Clear the recognition object
      this.recognition = null;
    }
    
    // Analyze responses and recommend specialist
    this.analyzeAndRecommend();
  }

  analyzeAndRecommend() {
    // Simple keyword-based analysis
    const symptoms = this.userResponses['symptoms']?.toLowerCase() || '';
    let specialty = 'General';
    
    if (symptoms.includes('chest') || symptoms.includes('heart') || symptoms.includes('breath')) {
      specialty = 'Cardiology';
    } else if (symptoms.includes('knee') || symptoms.includes('joint') || symptoms.includes('pain')) {
      specialty = 'Orthopedics';
    } else if (symptoms.includes('skin') || symptoms.includes('rash')) {
      specialty = 'Dermatology';
    }
    
    // Show summary
    const summary = `Based on your responses, I recommend seeing a ${specialty} specialist. I've found available providers near you. Click the button below to view them.`;
    this.speak(summary);
    this.aiCallTranscript.push(`AI: ${summary}`);
    this.scrollToBottom();
    
    // Show button instead of auto-navigation
    setTimeout(() => {
      this.showProviderButton = true;
      this.scrollToBottom();
    }, 3000);
  }

  navigateToProviders() {
    const symptoms = this.userResponses['symptoms']?.toLowerCase() || '';
    let specialty = 'General';
    
    if (symptoms.includes('chest') || symptoms.includes('heart') || symptoms.includes('breath')) {
      specialty = 'Cardiology';
    } else if (symptoms.includes('knee') || symptoms.includes('joint') || symptoms.includes('pain')) {
      specialty = 'Orthopedics';
    } else if (symptoms.includes('skin') || symptoms.includes('rash')) {
      specialty = 'Dermatology';
    }
    
    this.router.navigate(['/autonav/search'], { 
      queryParams: { specialty, skipChat: 'true' } 
    });
  }

  cancelAICall() {
    this.aiCallActive = false;
    this.showAICallInterface = false;
    this.synthesis.cancel();
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {
        // Already stopped
      }
    }
    this.router.navigateByUrl('/precover');
  }
}
