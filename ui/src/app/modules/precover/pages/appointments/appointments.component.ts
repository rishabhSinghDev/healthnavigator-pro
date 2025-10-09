import { Component, OnInit, Inject } from '@angular/core';
import { ApiService } from '../../../../services/api.service';
import { Router } from '@angular/router';
import { MatDialog, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

interface Appointment {
  id: string;
  date: string;
  time: string;
  provider: string;
  specialty: string;
  status: 'completed' | 'upcoming' | 'cancelled' | 'confirmed';
  location: string;
  patientName?: string;
  type?: string;
}

@Component({
  selector: 'app-appointments',
  templateUrl: './appointments.component.html',
  styleUrls: ['./appointments.component.scss']
})
export class AppointmentsComponent implements OnInit {
  appointments: Appointment[] = [];
  loading = false;

  constructor(
    private apiService: ApiService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.loadAppointments();
  }

  loadAppointments() {
    this.loading = true;
    const memberId = localStorage.getItem('userId') || 'MEM-2024-001';
    
    this.apiService.getAppointments(memberId).subscribe(
      appointments => {
        this.appointments = appointments.map(a => ({
          id: a.id || a.appointmentId,
          date: a.date,
          time: a.time,
          provider: a.provider || a.providerName,
          specialty: a.specialty,
          status: a.status as any,
          location: a.location,
          patientName: a.patientName,
          type: a.type
        }));
        this.loading = false;
      },
      error => {
        console.error('Error loading appointments:', error);
        this.loading = false;
        // Fallback to some default data for demo
        this.appointments = [
          {
            id: 'APT-001',
            date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
            time: '10:00 AM',
            provider: 'Dr. Priya Patel',
            specialty: 'Orthopedics',
            status: 'upcoming',
            location: 'Max Hospital, Sector 19, Noida'
          }
        ];
      }
    );
  }

  get upcomingAppointments() {
    return this.appointments.filter(a => a.status === 'upcoming' || a.status === 'confirmed');
  }

  get pastAppointments() {
    return this.appointments.filter(a => a.status === 'completed');
  }

  cancelAppointment(id: string) {
    const appointment = this.appointments.find(a => a.id === id);
    if (appointment) {
      appointment.status = 'cancelled';
      // In a real app, this would call an API to cancel
      console.log('Appointment cancelled:', id);
    }
  }

  rescheduleAppointment(id: string) {
    // Navigate to search page to reschedule
    const appointment = this.appointments.find(a => a.id === id);
    if (appointment) {
      this.router.navigate(['/autonav/search'], { 
        queryParams: { 
          specialty: appointment.specialty,
          skipChat: 'true',
          reschedule: id
        } 
      });
    }
  }

  joinChat(appointmentId: string) {
    this.router.navigate(['/precover/provider-chat', appointmentId]);
  }

  createPreCert(appointmentId: string) {
    this.loading = true;
    this.apiService.getPreCertDataFromAppointment(appointmentId).subscribe(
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
            // Optionally refresh appointments or show success message
          }
        });
      },
      error => {
        console.error('Error loading precert data:', error);
        this.loading = false;
      }
    );
  }

  getStatusColor(status: string): string {
    switch(status) {
      case 'confirmed':
      case 'upcoming':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200';
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-200';
    }
  }
}

// PreCert Dialog Component
@Component({
  selector: 'app-precert-dialog',
  template: `
    <div class="precert-dialog">
      <div class="flex justify-between items-center mb-4 pb-4 border-b">
        <div class="flex-1">
          <h2 class="text-2xl font-semibold">Pre-Certification Request</h2>
          <div class="text-sm text-slate-500 mt-1">PreCert ID: {{ data.preCertId }}</div>
        </div>
        <button mat-icon-button (click)="closeDialog()">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <!-- Approval Probability Indicator -->
      <div *ngIf="!readonly" class="mb-4 p-4 rounded-lg border-2" 
           [ngClass]="approvalProbability >= 85 ? 'bg-green-50 border-green-400 dark:bg-green-900/20' : approvalProbability >= 70 ? 'bg-amber-50 border-amber-400 dark:bg-amber-900/20' : 'bg-red-50 border-red-400 dark:bg-red-900/20'">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <mat-icon [ngClass]="approvalProbability >= 85 ? 'text-green-600' : approvalProbability >= 70 ? 'text-amber-600' : 'text-red-600'">
              {{ approvalProbability >= 85 ? 'check_circle' : approvalProbability >= 70 ? 'warning' : 'error' }}
            </mat-icon>
            <div>
              <div class="font-semibold text-lg">Approval Probability: {{ approvalProbability }}%</div>
              <div class="text-sm text-slate-600 dark:text-slate-400">{{ getApprovalMessage() }}</div>
            </div>
          </div>
          <button mat-stroked-button size="small" (click)="recalculateApproval()">
            <mat-icon>refresh</mat-icon>
            <span class="ml-1">Recalculate</span>
          </button>
        </div>
      </div>

      <div class="dialog-content space-y-6 max-h-[70vh] overflow-y-auto pr-2">
        <!-- Patient Information Section -->
        <div class="section">
          <div class="section-header flex items-center gap-2 mb-3">
            <mat-icon class="text-primary">person</mat-icon>
            <h3 class="text-lg font-semibold">Patient Information</h3>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/30 p-4 rounded-lg">
            <div>
              <label class="text-xs text-slate-500 dark:text-slate-400">Member ID</label>
              <div class="font-medium">{{ data.patient.memberId }}</div>
            </div>
            <div>
              <label class="text-xs text-slate-500 dark:text-slate-400">Name</label>
              <div class="font-medium">{{ data.patient.name }}</div>
            </div>
            <div>
              <label class="text-xs text-slate-500 dark:text-slate-400">Date of Birth</label>
              <div class="font-medium">{{ data.patient.dateOfBirth | date }}</div>
            </div>
            <div>
              <label class="text-xs text-slate-500 dark:text-slate-400">Gender</label>
              <div class="font-medium">{{ data.patient.gender }}</div>
            </div>
            <div>
              <label class="text-xs text-slate-500 dark:text-slate-400">Phone</label>
              <div class="font-medium">{{ data.patient.phone }}</div>
            </div>
            <div>
              <label class="text-xs text-slate-500 dark:text-slate-400">Email</label>
              <div class="font-medium">{{ data.patient.email }}</div>
            </div>
            <div class="md:col-span-2">
              <label class="text-xs text-slate-500 dark:text-slate-400">Insurance Plan</label>
              <div class="font-medium">{{ data.patient.planName }} ({{ data.patient.planId }})</div>
            </div>
            <div class="md:col-span-2" *ngIf="data.patient.medicalHistory?.length">
              <label class="text-xs text-slate-500 dark:text-slate-400">Medical History</label>
              <ul class="list-disc list-inside text-sm space-y-1 mt-1">
                <li *ngFor="let history of data.patient.medicalHistory">{{ history }}</li>
              </ul>
            </div>
            <div class="md:col-span-2" *ngIf="data.patient.currentMedications?.length">
              <label class="text-xs text-slate-500 dark:text-slate-400">Current Medications</label>
              <ul class="list-disc list-inside text-sm space-y-1 mt-1">
                <li *ngFor="let med of data.patient.currentMedications">{{ med }}</li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Provider Information Section -->
        <div class="section">
          <div class="section-header flex items-center gap-2 mb-3">
            <mat-icon class="text-primary">local_hospital</mat-icon>
            <h3 class="text-lg font-semibold">Provider Information</h3>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/30 p-4 rounded-lg">
            <div>
              <label class="text-xs text-slate-500 dark:text-slate-400">Provider Name</label>
              <div class="font-medium">{{ data.provider.name }}</div>
            </div>
            <div>
              <label class="text-xs text-slate-500 dark:text-slate-400">NPI</label>
              <div class="font-medium">{{ data.provider.npi }}</div>
            </div>
            <div>
              <label class="text-xs text-slate-500 dark:text-slate-400">Specialty</label>
              <div class="font-medium">{{ data.provider.specialty }}</div>
            </div>
            <div>
              <label class="text-xs text-slate-500 dark:text-slate-400">Network Status</label>
              <div class="font-medium">
                <span class="px-2 py-1 rounded text-xs" 
                      [ngClass]="data.provider.network === 'in-network' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200' : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200'">
                  {{ data.provider.network | titlecase }}
                </span>
              </div>
            </div>
            <div class="md:col-span-2">
              <label class="text-xs text-slate-500 dark:text-slate-400">Address</label>
              <div class="font-medium">{{ data.provider.address }}</div>
            </div>
            <div>
              <label class="text-xs text-slate-500 dark:text-slate-400">Phone</label>
              <div class="font-medium">{{ data.provider.phone }}</div>
            </div>
          </div>
        </div>

        <!-- Service Information Section -->
        <div class="section">
          <div class="section-header flex items-center gap-2 mb-3">
            <mat-icon class="text-primary">medical_services</mat-icon>
            <h3 class="text-lg font-semibold">Service Information</h3>
          </div>
          <div class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/30 p-4 rounded-lg">
              <div>
                <label class="text-xs text-slate-500 dark:text-slate-400">Service Date</label>
                <div class="font-medium">{{ data.service.serviceDate | date: 'medium' }}</div>
              </div>
              <div>
                <label class="text-xs text-slate-500 dark:text-slate-400">Appointment Type</label>
                <div class="font-medium">{{ data.service.appointmentType }}</div>
              </div>
              <div class="md:col-span-2">
                <label class="text-xs text-slate-500 dark:text-slate-400">Reason for Visit</label>
                <div class="font-medium">{{ data.service.reason }}</div>
              </div>
            </div>

            <!-- Diagnosis Codes -->
            <div class="bg-slate-50 dark:bg-slate-800/30 p-4 rounded-lg">
              <div class="flex items-center justify-between mb-2">
                <label class="text-sm font-semibold">Diagnosis Codes (ICD-10)</label>
                <button *ngIf="!readonly" mat-mini-fab color="primary" class="!w-8 !h-8" (click)="addDiagnosisCode()">
                  <mat-icon class="!text-sm">add</mat-icon>
                </button>
              </div>
              <div class="space-y-2">
                <div *ngFor="let diag of data.service.diagnosisCodes; let i = index" 
                     class="flex items-center justify-between p-2 bg-white dark:bg-slate-700 rounded border">
                  <div class="flex-1">
                    <input *ngIf="!readonly" matInput type="text" [(ngModel)]="diag.code" 
                           class="font-mono font-semibold text-primary bg-transparent border-none outline-none mb-1" 
                           placeholder="ICD-10 Code"/>
                    <div *ngIf="readonly" class="font-mono font-semibold text-primary">{{ diag.code }}</div>
                    <input *ngIf="!readonly" matInput type="text" [(ngModel)]="diag.description" 
                           class="text-sm text-slate-600 dark:text-slate-400 bg-transparent border-none outline-none w-full" 
                           placeholder="Description"/>
                    <div *ngIf="readonly" class="text-sm text-slate-600 dark:text-slate-400">{{ diag.description }}</div>
                  </div>
                  <div class="flex items-center gap-2">
                    <span *ngIf="diag.isPrimary" class="px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200 text-xs rounded">Primary</span>
                    <button *ngIf="!readonly && !diag.isPrimary" mat-icon-button (click)="setPrimaryDiagnosis(i)">
                      <mat-icon class="!text-sm">star_border</mat-icon>
                    </button>
                    <button *ngIf="!readonly && data.service.diagnosisCodes.length > 1" mat-icon-button color="warn" (click)="removeDiagnosisCode(i)">
                      <mat-icon class="!text-sm">delete</mat-icon>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Procedure Codes -->
            <div class="bg-slate-50 dark:bg-slate-800/30 p-4 rounded-lg">
              <div class="flex items-center justify-between mb-2">
                <label class="text-sm font-semibold">Procedure Codes (CPT)</label>
                <button *ngIf="!readonly" mat-mini-fab color="primary" class="!w-8 !h-8" (click)="addProcedureCode()">
                  <mat-icon class="!text-sm">add</mat-icon>
                </button>
              </div>
              <div class="space-y-2">
                <div *ngFor="let proc of data.service.procedureCodes; let i = index" 
                     class="flex items-center justify-between p-2 bg-white dark:bg-slate-700 rounded border gap-2">
                  <div class="flex-1">
                    <input *ngIf="!readonly" matInput type="text" [(ngModel)]="proc.code" 
                           class="font-mono font-semibold text-primary bg-transparent border-none outline-none mb-1" 
                           placeholder="CPT Code"/>
                    <div *ngIf="readonly" class="font-mono font-semibold text-primary">{{ proc.code }}</div>
                    <input *ngIf="!readonly" matInput type="text" [(ngModel)]="proc.description" 
                           class="text-sm text-slate-600 dark:text-slate-400 bg-transparent border-none outline-none w-full" 
                           placeholder="Description"/>
                    <div *ngIf="readonly" class="text-sm text-slate-600 dark:text-slate-400">{{ proc.description }}</div>
                  </div>
                  <div class="flex items-center gap-2">
                    <input *ngIf="!readonly" matInput type="number" [(ngModel)]="proc.quantity" 
                           class="w-16 text-sm text-center border rounded px-2 py-1" min="1"/>
                    <span *ngIf="readonly" class="text-sm text-slate-500">Qty: {{ proc.quantity }}</span>
                    <button *ngIf="!readonly && data.service.procedureCodes.length > 1" mat-icon-button color="warn" (click)="removeProcedureCode(i)">
                      <mat-icon class="!text-sm">delete</mat-icon>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Clinical Justification -->
            <div class="bg-slate-50 dark:bg-slate-800/30 p-4 rounded-lg">
              <label class="text-sm font-semibold mb-2 block">Clinical Justification</label>
              <textarea *ngIf="!readonly" matInput [(ngModel)]="data.service.clinicalJustification" 
                        rows="6" 
                        class="w-full text-sm bg-white dark:bg-slate-700 p-3 rounded border resize-y"
                        placeholder="Enter clinical justification..."></textarea>
              <div *ngIf="readonly" class="text-sm whitespace-pre-line bg-white dark:bg-slate-700 p-3 rounded border">{{ data.service.clinicalJustification }}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="dialog-actions flex justify-end gap-3 mt-6 pt-4 border-t">
        <button mat-stroked-button (click)="closeDialog()">{{ readonly ? 'Close' : 'Cancel' }}</button>
        <button *ngIf="!readonly" mat-raised-button color="primary" class="!bg-tranquil-600 hover:!bg-tranquil-700" (click)="submitPreCert()">
          <mat-icon>send</mat-icon>
          <span class="ml-1">Submit Pre-Certification</span>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .precert-dialog {
      padding: 20px;
    }
    .dialog-content::-webkit-scrollbar {
      width: 8px;
    }
    .dialog-content::-webkit-scrollbar-track {
      background: #f1f1f1;
    }
    .dialog-content::-webkit-scrollbar-thumb {
      background: #888;
      border-radius: 4px;
    }
    .dialog-content::-webkit-scrollbar-thumb:hover {
      background: #555;
    }
  `]
})
export class PreCertDialogComponent {
  readonly: boolean = false;
  approvalProbability: number = 0;

  constructor(
    public dialogRef: MatDialogRef<PreCertDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private apiService: ApiService
  ) {
    this.readonly = data.readonly || false;
    this.calculateApprovalProbability();
  }

  closeDialog(): void {
    this.dialogRef.close();
  }

  calculateApprovalProbability(): void {
    // Calculate approval probability based on ICD-10 and CPT code combinations
    const diagCodes = this.data.service.diagnosisCodes.map((d: any) => d.code).join(',');
    const procCodes = this.data.service.procedureCodes.map((p: any) => p.code).join(',');
    
    // High probability combinations
    if ((diagCodes.includes('R07.9') && procCodes.includes('93000')) || // Chest pain + ECG
        (diagCodes.includes('I10') && procCodes.includes('99214'))) {    // Hypertension + Office visit
      this.approvalProbability = 92;
    }
    // Medium-high probability
    else if ((diagCodes.includes('M25.561') && procCodes.includes('97110')) || // Knee pain + Therapy
             (diagCodes.includes('E11.9') && procCodes.includes('82947'))) {    // Diabetes + Glucose test
      this.approvalProbability = 85;
    }
    // Medium probability
    else if (diagCodes.includes('M79.3') || diagCodes.includes('I10')) {
      this.approvalProbability = 75;
    }
    // Lower probability
    else if (diagCodes.includes('Z00.00')) { // General exam
      this.approvalProbability = 68;
    }
    // Default
    else {
      this.approvalProbability = 70;
    }

    // Adjust based on clinical justification length and quality
    const justificationLength = this.data.service.clinicalJustification?.length || 0;
    if (justificationLength > 200) {
      this.approvalProbability = Math.min(95, this.approvalProbability + 3);
    }
  }

  recalculateApproval(): void {
    this.calculateApprovalProbability();
  }

  getApprovalMessage(): string {
    if (this.approvalProbability >= 85) {
      return 'High likelihood of approval. Strong code combination and documentation.';
    } else if (this.approvalProbability >= 70) {
      return 'Moderate likelihood of approval. Consider adding more clinical justification.';
    } else {
      return 'Lower likelihood of approval. Review code selection and add detailed justification.';
    }
  }

  addDiagnosisCode(): void {
    this.data.service.diagnosisCodes.push({
      code: '',
      description: '',
      isPrimary: false
    });
  }

  removeDiagnosisCode(index: number): void {
    this.data.service.diagnosisCodes.splice(index, 1);
    // If we removed the primary, make the first one primary
    if (!this.data.service.diagnosisCodes.some((d: any) => d.isPrimary) && this.data.service.diagnosisCodes.length > 0) {
      this.data.service.diagnosisCodes[0].isPrimary = true;
    }
    this.recalculateApproval();
  }

  setPrimaryDiagnosis(index: number): void {
    // Set all to not primary
    this.data.service.diagnosisCodes.forEach((d: any) => d.isPrimary = false);
    // Set the selected one as primary
    this.data.service.diagnosisCodes[index].isPrimary = true;
  }

  addProcedureCode(): void {
    this.data.service.procedureCodes.push({
      code: '',
      description: '',
      quantity: 1
    });
  }

  removeProcedureCode(index: number): void {
    this.data.service.procedureCodes.splice(index, 1);
    this.recalculateApproval();
  }

  submitPreCert(): void {
    // Validate required fields
    if (!this.data.service.diagnosisCodes.some((d: any) => d.code)) {
      alert('Please add at least one diagnosis code.');
      return;
    }
    if (!this.data.service.procedureCodes.some((p: any) => p.code)) {
      alert('Please add at least one procedure code.');
      return;
    }

    // Submit the precert data
    const submitData = {
      preCertId: this.data.preCertId,
      appointmentId: this.data.appointmentId,
      memberId: this.data.memberId,
      providerId: this.data.providerId,
      icdCodes: this.data.service.diagnosisCodes.filter((d: any) => d.code).map((d: any) => d.code),
      cptCodes: this.data.service.procedureCodes.filter((p: any) => p.code).map((p: any) => p.code),
      clinicalJustification: this.data.service.clinicalJustification
    };

    console.log('Submitting pre-cert with data:', submitData);

    this.apiService.submitPreCert(submitData).subscribe(
      response => {
        console.log('PreCert submitted:', response);
        
        // Store submitted precert in localStorage for display
        const submittedPreCerts = JSON.parse(localStorage.getItem('submittedPreCerts') || '[]');
        submittedPreCerts.push({
          ...this.data,
          status: 'submitted',
          submittedDate: new Date().toISOString(),
          trackingNumber: response.trackingNumber,
          estimatedReviewTime: response.estimatedReviewTime,
          approvalProbability: this.approvalProbability
        });
        localStorage.setItem('submittedPreCerts', JSON.stringify(submittedPreCerts));
        
        alert(`Pre-Certification submitted successfully!\nTracking Number: ${response.trackingNumber}\nEstimated Review Time: ${response.estimatedReviewTime}\nApproval Probability: ${this.approvalProbability}%`);
        this.dialogRef.close('submitted');
      },
      error => {
        console.error('Error submitting precert:', error);
        alert('Error submitting pre-certification. Please try again.');
      }
    );
  }
}
