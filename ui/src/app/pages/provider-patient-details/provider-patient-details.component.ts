import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { MatDialog } from '@angular/material/dialog';
import { PreCertDialogComponent } from '../../modules/precover/pages/appointments/appointments.component';
import { ClinicalNotesDialogComponent } from '../clinical-notes-dialog/clinical-notes-dialog.component';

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
  clinicalNotes: any[] = [];
  hasClinicalNotes = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    // Subscribe to route parameter changes to handle navigation between patients
    this.route.paramMap.subscribe(params => {
      const newPatientId = params.get('patientId') || 'MEM-2024-001';
      console.log('Loading patient details for:', newPatientId);
      
      if (newPatientId !== this.patientId) {
        // Clear old data when switching patients
        console.log('Clearing old data, switching from', this.patientId, 'to', newPatientId);
        this.clearPatientData();
      }
      this.patientId = newPatientId;
      this.loadPatientData();
    });
  }

  clearPatientData(): void {
    this.patient = null;
    this.appointments = [];
    this.clinicalNotes = [];
    this.hasClinicalNotes = false;
    this.submittedPreCerts = [];
    this.appointmentPreCertMap.clear();
  }

  loadPatientData(): void {
    this.loading = true;
    this.apiService.getPatientDetails(this.patientId).subscribe(
      data => {
        this.patient = data;
        this.appointments = data.appointments || [];
        this.loading = false;
        this.loadSubmittedPreCerts();
        this.loadClinicalNotes();
      },
      error => {
        console.error('Error loading patient data:', error);
        this.loading = false;
        alert('Error loading patient data. Please ensure backend is running.');
      }
    );
  }

  loadClinicalNotes(): void {
    if (!this.patient) return;
    
    console.log(`Loading clinical notes for patient: ${this.patient.memberId}`);
    
    this.apiService.getClinicalNotesByPatient(this.patient.memberId).subscribe(
      notes => {
        this.clinicalNotes = notes || [];
        this.hasClinicalNotes = notes && notes.length > 0;
        console.log(`Loaded ${this.clinicalNotes.length} clinical notes for patient ${this.patient?.memberId}`);
      },
      error => {
        console.log('No clinical notes found or error loading', error);
        this.clinicalNotes = [];
        this.hasClinicalNotes = false;
      }
    );
  }

  loadSubmittedPreCerts(): void {
    if (!this.patient) return;
    
    console.log(`Loading submitted pre-certs for patient: ${this.patient.memberId}`);
    
    // Fetch from backend
    this.apiService.getMemberPreCerts(this.patient.memberId).subscribe(
      preCerts => {
        console.log(`Loaded ${preCerts?.length || 0} pre-certs:`, preCerts);
        this.submittedPreCerts = preCerts || [];
        
        // Build map of appointments with precerts
        this.appointmentPreCertMap.clear();
        this.submittedPreCerts.forEach((pc: any) => {
          console.log(`Mapping pre-cert ${pc.preCertId} to appointment ${pc.appointmentId}`);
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

  takeClinicalNotes(appointmentId?: string): void {
    if (!this.patient) return;

    const appointment = appointmentId 
      ? this.appointments.find(a => a.id === appointmentId || a.appointmentId === appointmentId)
      : this.appointments[0];

    const dialogRef = this.dialog.open(ClinicalNotesDialogComponent, {
      width: '95vw',
      maxWidth: '1400px',
      maxHeight: '90vh',
      data: {
        memberId: this.patient.memberId,
        patientName: this.patient.name,
        appointmentId: appointmentId || (this.appointments.length > 0 ? this.appointments[0].id : ''),
        medicalHistory: this.patient.medicalHistory,
        currentMedications: this.patient.currentMedications,
        allergies: this.patient.allergies,
        appointmentReason: appointment?.reason || '',
        detectedIssues: this.patient.detectedIssues
      },
      disableClose: false
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.success) {
        console.log('Clinical notes saved:', result.notesId);
        this.loadClinicalNotes(); // Reload notes
        this.hasClinicalNotes = true;
      }
    });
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
    if (!this.hasClinicalNotes) {
      alert('Please take clinical notes first. Clinical notes are required to generate accurate pre-certification.');
      return;
    }

    // If no appointment ID provided, use the first upcoming appointment or create one
    const apptId = appointmentId || (this.appointments.length > 0 ? this.appointments[0].id || this.appointments[0].appointmentId : 'APT-001');
    
    this.loading = true;
    
    // Get clinical notes for this appointment
    this.apiService.getClinicalNotesByAppointment(apptId).subscribe(
      clinicalNotes => {
        // Get base precert data from appointment
        this.apiService.getPreCertDataFromAppointment(apptId).subscribe(
          preCertData => {
            this.loading = false;
            
            // Merge clinical notes data into precert data
            if (clinicalNotes) {
              preCertData.service.diagnosisCodes = clinicalNotes.diagnoses || preCertData.service.diagnosisCodes;
              preCertData.service.procedureCodes = clinicalNotes.procedures.map((p: any) => ({
                code: p.code,
                description: p.description
              })) || preCertData.service.procedureCodes;
              preCertData.service.clinicalJustification = this.buildClinicalJustification(clinicalNotes);
            }
            
            // Open precert dialog with the enhanced data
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
      },
      error => {
        console.log('No clinical notes found, using default precert data');
        // Fallback to basic precert without clinical notes
        this.apiService.getPreCertDataFromAppointment(apptId).subscribe(
          preCertData => {
            this.loading = false;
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
                this.loadSubmittedPreCerts();
              }
            });
          },
          err => {
            console.error('Error loading precert data:', err);
            this.loading = false;
            alert('Error loading pre-certification data. Please try again.');
          }
        );
      }
    );
  }

  buildClinicalJustification(clinicalNotes: any): string {
    let justification = '';
    
    // Add chief complaint
    if (clinicalNotes.chiefComplaint) {
      justification += `Chief Complaint: ${clinicalNotes.chiefComplaint}\n\n`;
    }
    
    // Add assessment
    if (clinicalNotes.assessment) {
      justification += `Assessment: ${clinicalNotes.assessment}\n\n`;
    }
    
    // Add plan
    if (clinicalNotes.plan) {
      justification += `Treatment Plan: ${clinicalNotes.plan}\n\n`;
    }
    
    // Add objective findings
    if (clinicalNotes.objectiveNotes) {
      justification += `Clinical Findings: ${clinicalNotes.objectiveNotes}\n\n`;
    }
    
    // Add procedures justification
    if (clinicalNotes.procedures && clinicalNotes.procedures.length > 0) {
      justification += 'Procedures:\n';
      clinicalNotes.procedures.forEach((proc: any) => {
        justification += `- ${proc.description} (${proc.code}): ${proc.justification}\n`;
      });
    }
    
    return justification || 'Based on clinical evaluation and patient history, the requested services are medically necessary.';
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
