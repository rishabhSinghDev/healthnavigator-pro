import { Injectable } from '@angular/core';
import { Observable, interval, map, startWith } from 'rxjs';

export interface VitalsSample {
  t: number; // epoch ms
  hr: number; // heart rate bpm
  spo2: number; // %
  bpSys: number; // systolic
  bpDia: number; // diastolic
}

@Injectable({ providedIn: 'root' })
export class VitalsService {
  // Simple mock generator producing smoothish vitals
  streamMockVitals(periodMs = 1000): Observable<VitalsSample> {
    const baseHr = 72;
    const baseSp = 98;
    const baseSys = 118;
    const baseDia = 76;
    let phase = Math.random() * Math.PI * 2;
    return interval(periodMs).pipe(
      startWith(0),
      map((i) => {
        phase += 0.3;
        const wobble = Math.sin(phase) * 3;
        const hr = Math.round(baseHr + wobble + (Math.random() - 0.5) * 2);
        const spo2 = Math.round(baseSp + (Math.random() - 0.5) * 1);
        const bpSys = Math.round(baseSys + wobble + (Math.random() - 0.5) * 3);
        const bpDia = Math.round(baseDia + (Math.random() - 0.5) * 2);
        return { t: Date.now(), hr, spo2, bpSys, bpDia };
      })
    );
  }
}
