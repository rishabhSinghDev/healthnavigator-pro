import { Injectable, Signal, WritableSignal, computed, signal } from '@angular/core';

export interface VitalsSample {
  t: number;
  hr: number;
  spo2: number;
  bpSys: number;
  bpDia: number;
}

export interface MemberProfile {
  name: string;
  memberId: string;
  planName: string;
  coverage: string;
  deductible: string;
  medicalHistory: string[];
  vitalThresholds: {
    hrMax: number;
    bpSysMax: number;
    bpDiaMax: number;
    spo2Min: number;
  };
}

@Injectable({ providedIn: 'root' })
export class AppStateService {
  // User profile (hardcoded for demo; can be updated from a settings screen later)
  userName: WritableSignal<string> = signal('Rishabh');

  // Member health profile
  memberProfile: WritableSignal<MemberProfile> = signal({
    name: 'Rishabh Singh',
    memberId: 'MEM-2024-001',
    planName: 'Premium Health Plus',
    coverage: '$500,000 Annual Maximum',
    deductible: '$1,500 / $3,000 Family',
    medicalHistory: [
      'Hypertension (diagnosed 2020)',
      'Type 2 Diabetes (managed)',
      'Previous knee injury (2019)',
      'Seasonal allergies'
    ],
    vitalThresholds: {
      hrMax: 105,
      bpSysMax: 140,
      bpDiaMax: 90,
      spo2Min: 94
    }
  });

  // Smartwatch connection status (simulated)
  watchConnected: WritableSignal<boolean> = signal(false);

  // Vitals live sample
  vitals: WritableSignal<VitalsSample | null> = signal<VitalsSample | null>(null);

  // Simple rolling counters for threshold breaches
  private highHrCount = 0;
  private highBpCount = 0;

  // Thresholds (from member profile)
  private get hrHigh() { return this.memberProfile().vitalThresholds.hrMax; }
  private get sysHigh() { return this.memberProfile().vitalThresholds.bpSysMax; }

  // Derived alert message
  recentAlert: Signal<string | null> = computed(() => {
    if (this.highBpCount >= 3) return 'Irregular BP detected';
    if (this.highHrCount >= 3) return 'Elevated heart rate detected';
    return null;
  });

  // Overall status label
  statusLabel: Signal<'Normal' | 'Attention'> = computed(() => (this.recentAlert() ? 'Attention' : 'Normal'));

  constructor() {
    // Simulate async watch connect
    setTimeout(() => this.watchConnected.set(true), 1200);

    // Start vitals generator loop
    let phase = Math.random() * Math.PI * 2;
    setInterval(() => {
      phase += 0.3;
      const wobble = Math.sin(phase) * 3;
      const hr = Math.round(72 + wobble + (Math.random() - 0.5) * 2);
      const spo2 = Math.round(98 + (Math.random() - 0.5) * 1);
      const bpSys = Math.round(118 + wobble + (Math.random() - 0.5) * 3);
      const bpDia = Math.round(76 + (Math.random() - 0.5) * 2);
      const sample: VitalsSample = { t: Date.now(), hr, spo2, bpSys, bpDia };
      this.vitals.set(sample);

      // Update breach counters
      this.highHrCount = hr > this.hrHigh ? Math.min(this.highHrCount + 1, 10) : Math.max(this.highHrCount - 1, 0);
      this.highBpCount = bpSys > this.sysHigh ? Math.min(this.highBpCount + 1, 10) : Math.max(this.highBpCount - 1, 0);
    }, 1000);
  }
}
