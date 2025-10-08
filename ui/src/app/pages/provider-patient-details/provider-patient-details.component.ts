import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

interface PatientDetails {
  id: string;
  name: string;
  dob: string;
  age: number;
  gender: string;
  memberId: string;
  planName: string;
  medicalHistory: string[];
  currentVitals: {
    hr: number;
    spo2: number;
    bpSys: number;
    bpDia: number;
    lastUpdated: string;
  };
  detectedIssues: string[];
  vitalThresholds: {
    hrMax: number;
    bpSysMax: number;
    bpDiaMax: number;
    spo2Min: number;
  };
  currentMedications: string[];
  allergies: string[];
}

@Component({
  selector: 'app-provider-patient-details',
  templateUrl: './provider-patient-details.component.html',
  styleUrls: ['./provider-patient-details.component.scss']
})
export class ProviderPatientDetailsComponent implements OnInit {
  patientId: string = '';
  patient: PatientDetails = {
    id: 'PAT-001',
    name: 'Rishabh Singh',
    dob: '1995-06-15',
    age: 29,
    gender: 'Male',
    memberId: 'MEM-2024-001',
    planName: 'Premium Health Plus',
    medicalHistory: [
      'Hypertension (diagnosed 2020)',
      'Type 2 Diabetes (managed)',
      'Previous knee injury (2019)',
      'Seasonal allergies'
    ],
    currentVitals: {
      hr: 78,
      spo2: 97,
      bpSys: 128,
      bpDia: 82,
      lastUpdated: '2 hours ago'
    },
    detectedIssues: [
      'Elevated inflammation markers in knee joint',
      'Irregular knee joint mobility patterns detected',
      'Pain threshold exceeded during movement'
    ],
    vitalThresholds: {
      hrMax: 105,
      bpSysMax: 140,
      bpDiaMax: 90,
      spo2Min: 94
    },
    currentMedications: [
      'Ibuprofen 400mg - Twice daily',
      'Metformin 500mg - Once daily',
      'Lisinopril 10mg - Once daily'
    ],
    allergies: [
      'Penicillin',
      'Pollen'
    ]
  };

  constructor(private route: ActivatedRoute, private router: Router) {}

  ngOnInit(): void {
    this.patientId = this.route.snapshot.paramMap.get('patientId') || 'PAT-001';
  }

  startChat() {
    this.router.navigate(['/provider/chat', this.patientId]);
  }

  createRecoveryPlan() {
    this.router.navigate(['/provider/recovery-builder', this.patientId]);
  }

  viewFullHistory() {
    alert('Full medical history view (to be implemented)');
  }

  isVitalAbnormal(vital: string, value: number): boolean {
    switch(vital) {
      case 'hr': return value > this.patient.vitalThresholds.hrMax;
      case 'bpSys': return value > this.patient.vitalThresholds.bpSysMax;
      case 'bpDia': return value > this.patient.vitalThresholds.bpDiaMax;
      case 'spo2': return value < this.patient.vitalThresholds.spo2Min;
      default: return false;
    }
  }
}
