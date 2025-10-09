import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-clinical-notes-dialog',
  templateUrl: './clinical-notes-dialog.component.html',
  styleUrls: ['./clinical-notes-dialog.component.scss']
})
export class ClinicalNotesDialogComponent implements OnInit {
  saving = false;
  
  // Clinical Notes Data
  clinicalNotes = {
    notesId: '',
    memberId: '',
    patientName: '',
    providerId: '',
    providerName: '',
    appointmentId: '',
    visitDate: new Date(),
    chiefComplaint: '',
    diagnoses: [] as any[],
    prescriptions: [] as any[],
    procedures: [] as any[],
    subjectiveNotes: '',
    objectiveNotes: '',
    assessment: '',
    plan: '',
    followUpInstructions: '',
    followUpDate: null as Date | null
  };

  // Temporary inputs for adding items
  newDiagnosis = { code: '', description: '', isPrimary: false };
  newPrescription = { medicationName: '', dosage: '', frequency: '', duration: '', instructions: '' };
  newProcedure = { code: '', description: '', justification: '' };

  // Common ICD-10 codes for quick selection
  commonICDCodes = [
    { code: 'M25.561', description: 'Pain in right knee' },
    { code: 'I10', description: 'Essential hypertension' },
    { code: 'E11.9', description: 'Type 2 diabetes mellitus' },
    { code: 'R07.9', description: 'Chest pain, unspecified' },
    { code: 'M79.3', description: 'Myalgia' },
    { code: 'G43.909', description: 'Migraine, unspecified' },
    { code: 'J06.9', description: 'Acute upper respiratory infection' },
    { code: 'R51', description: 'Headache' }
  ];

  // Common CPT codes
  commonCPTCodes = [
    { code: '99213', description: 'Office visit - Established patient' },
    { code: '99214', description: 'Office visit - Complex' },
    { code: '97110', description: 'Physical therapy' },
    { code: '73560', description: 'X-ray knee' },
    { code: '93000', description: 'ECG' },
    { code: '80053', description: 'Comprehensive metabolic panel' }
  ];

  constructor(
    public dialogRef: MatDialogRef<ClinicalNotesDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    console.log('Clinical Notes Dialog opened for:', {
      memberId: this.data.memberId,
      patientName: this.data.patientName,
      appointmentId: this.data.appointmentId
    });
    
    // Initialize with fresh data
    this.clinicalNotes = {
      notesId: '',
      memberId: this.data.memberId,
      patientName: this.data.patientName,
      providerId: localStorage.getItem('userId') || '',
      providerName: localStorage.getItem('userName') || '',
      appointmentId: this.data.appointmentId || '',
      visitDate: new Date(),
      chiefComplaint: '',
      diagnoses: [],
      prescriptions: [],
      procedures: [],
      subjectiveNotes: '',
      objectiveNotes: '',
      assessment: '',
      plan: '',
      followUpInstructions: '',
      followUpDate: null
    };
    
    // Pre-populate with appointment reason if available
    if (this.data.appointmentReason) {
      this.clinicalNotes.chiefComplaint = this.data.appointmentReason;
    }
    
    // Pre-populate subjective with medical history
    if (this.data.medicalHistory && this.data.medicalHistory.length > 0) {
      this.clinicalNotes.subjectiveNotes = 'Relevant Medical History:\n' + this.data.medicalHistory.join('\n');
    }
    
    // Add detected issues to subjective notes
    if (this.data.detectedIssues && this.data.detectedIssues.length > 0) {
      this.clinicalNotes.subjectiveNotes += '\n\nDetected Issues:\n' + this.data.detectedIssues.join('\n');
    }
    
    // Load existing notes if editing (this will override pre-populated data)
    if (this.data.appointmentId) {
      this.loadExistingNotes();
    }
  }

  loadExistingNotes(): void {
    this.apiService.getClinicalNotesByAppointment(this.data.appointmentId).subscribe(
      notes => {
        if (notes) {
          // Completely replace with existing notes, don't merge
          this.clinicalNotes = {
            notesId: notes.notesId || '',
            memberId: notes.memberId || this.clinicalNotes.memberId,
            patientName: notes.patientName || this.clinicalNotes.patientName,
            providerId: notes.providerId || this.clinicalNotes.providerId,
            providerName: notes.providerName || this.clinicalNotes.providerName,
            appointmentId: notes.appointmentId || this.clinicalNotes.appointmentId,
            visitDate: notes.visitDate || this.clinicalNotes.visitDate,
            chiefComplaint: notes.chiefComplaint || '',
            diagnoses: notes.diagnoses || [],
            prescriptions: notes.prescriptions || [],
            procedures: notes.procedures || [],
            subjectiveNotes: notes.subjectiveNotes || '',
            objectiveNotes: notes.objectiveNotes || '',
            assessment: notes.assessment || '',
            plan: notes.plan || '',
            followUpInstructions: notes.followUpInstructions || '',
            followUpDate: notes.followUpDate || null
          };
        }
      },
      error => {
        console.log('No existing notes found for this appointment');
        // Keep the pre-populated data if no existing notes
      }
    );
  }

  addDiagnosis(): void {
    if (this.newDiagnosis.code && this.newDiagnosis.description) {
      this.clinicalNotes.diagnoses.push({ ...this.newDiagnosis });
      this.newDiagnosis = { code: '', description: '', isPrimary: false };
    }
  }

  selectCommonICD(code: any): void {
    this.newDiagnosis.code = code.code;
    this.newDiagnosis.description = code.description;
  }

  removeDiagnosis(index: number): void {
    this.clinicalNotes.diagnoses.splice(index, 1);
  }

  addPrescription(): void {
    if (this.newPrescription.medicationName) {
      this.clinicalNotes.prescriptions.push({ ...this.newPrescription });
      this.newPrescription = { medicationName: '', dosage: '', frequency: '', duration: '', instructions: '' };
    }
  }

  removePrescription(index: number): void {
    this.clinicalNotes.prescriptions.splice(index, 1);
  }

  addProcedure(): void {
    if (this.newProcedure.code && this.newProcedure.description) {
      this.clinicalNotes.procedures.push({ ...this.newProcedure });
      this.newProcedure = { code: '', description: '', justification: '' };
    }
  }

  selectCommonCPT(code: any): void {
    this.newProcedure.code = code.code;
    this.newProcedure.description = code.description;
  }

  removeProcedure(index: number): void {
    this.clinicalNotes.procedures.splice(index, 1);
  }

  saveClinicalNotes(): void {
    this.saving = true;
    
    this.apiService.saveClinicalNotes(this.clinicalNotes).subscribe(
      response => {
        this.saving = false;
        console.log('Clinical notes saved:', response);
        this.dialogRef.close({ success: true, notesId: response.notesId });
      },
      error => {
        this.saving = false;
        console.error('Error saving clinical notes:', error);
        alert('Error saving clinical notes. Please try again.');
      }
    );
  }

  cancel(): void {
    this.dialogRef.close();
  }
}
