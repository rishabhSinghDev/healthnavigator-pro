import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { MatDialog } from '@angular/material/dialog';
import { PreCertDialogComponent } from '../../modules/precover/pages/appointments/appointments.component';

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
  patient: PatientDetails | null = null;
  appointments: any[] = [];
  loading = false;
  submittedPreCerts: any[] = [];
  appointmentPreCertMap: Map<string, boolean> = new Map();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.patientId = this.route.snapshot.paramMap.get('patientId') || 'PAT-001';
    this.loadPatientData();
  }

  loadPatientData(): void {
    this.loading = true;
    this.apiService.getPatientDetails(this.patientId).subscribe(
      data => {
        this.patient = data;
        this.appointments = data.appointments || [];
        this.loading = false;
        this.loadSubmittedPreCerts();
      },
      error => {
        console.error('Error loading patient data:', error);
        this.loading = false;
        alert('Error loading patient data. Please ensure backend is running.');
      }
    );
  }

  loadSubmittedPreCerts(): void {
    if (!this.patient) return;
    
    // Fetch from backend
    this.apiService.getMemberPreCerts(this.patient.memberId).subscribe(
      preCerts => {
        this.submittedPreCerts = preCerts;
        
        // Build map of appointments with precerts
        this.appointmentPreCertMap.clear();
        this.submittedPreCerts.forEach((pc: any) => {
          this.appointmentPreCertMap.set(pc.appointmentId, true);
        });
      },
      error => {
        console.error('Error loading precerts:', error);
        // Fallback to empty list
        this.submittedPreCerts = [];
      }
    );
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

  createPreCert(appointmentId?: string): void {
    // If no appointment ID provided, use the first upcoming appointment or create one
    const apptId = appointmentId || (this.appointments.length > 0 ? this.appointments[0].id || this.appointments[0].appointmentId : 'APT-001');
    
    this.loading = true;
    this.apiService.getPreCertDataFromAppointment(apptId).subscribe(
      preCertData => {
        this.loading = false;
        // Open precert dialog with the data
        const dialogRef = this.dialog.open(PreCertDialogComponent, {
          width: '90vw',
          maxWidth: '1200px',
          maxHeight: '90vh',
          data: preCertData,
          disableClose: false
        });

        dialogRef.afterClosed().subscribe(result => {
          if (result === 'submitted') {
            console.log('PreCert submitted successfully');
            this.loadSubmittedPreCerts(); // Reload to show the new precert
          }
        });
      },
      error => {
        console.error('Error loading precert data:', error);
        this.loading = false;
        alert('Error loading pre-certification data. Please try again.');
      }
    );
  }

  hasPreCert(appointmentId?: string): boolean {
    if (!appointmentId) return false;
    return this.appointmentPreCertMap.has(appointmentId);
  }

  viewPreCert(preCert: any): void {
    // Open the precert in readonly mode
    const dialogRef = this.dialog.open(PreCertDialogComponent, {
      width: '90vw',
      maxWidth: '1200px',
      maxHeight: '90vh',
      data: { ...preCert, readonly: true },
      disableClose: false
    });
  }

  getStatusBadgeClass(status: string): string {
    switch(status.toLowerCase()) {
      case 'submitted':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200';
      case 'approved':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200';
      case 'denied':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200';
      case 'pending':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-200';
    }
  }

  getDiagnosisCodes(preCert: any): string {
    return preCert.service.diagnosisCodes.map((d: any) => d.code).join(', ');
  }

  getProcedureCodes(preCert: any): string {
    return preCert.service.procedureCodes.map((p: any) => p.code).join(', ');
  }
}
