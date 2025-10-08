import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-precert',
  templateUrl: './precert.component.html',
  styleUrls: ['./precert.component.scss']
})
export class PrecertComponent implements OnInit {
  patientName = 'Arjun Sharma';
  dob = '1983-09-12';
  specialty = '';
  transcript = '';

  icdSuggestions: string[] = [];
  cptSuggestions: string[] = [];
  selectedICD: string[] = [];
  selectedCPT: string[] = [];

  approvalPct = 0;

  ngOnInit(): void {
    const t = localStorage.getItem('precert_transcript') || '';
    const s = localStorage.getItem('precert_specialty') || '';
    if (t) this.transcript = t;
    if (s) this.specialty = s;
    if (t || s) {
      // optional: auto suggest on load
      this.suggestCodes();
      localStorage.removeItem('precert_transcript');
      localStorage.removeItem('precert_specialty');
    }
  }

  suggestCodes() {
    const t = (this.transcript + ' ' + this.specialty).toLowerCase();
    const icd: string[] = [];
    const cpt: string[] = [];
    if (t.includes('knee') || t.includes('orthoped')) {
      icd.push('M25.561'); // Pain in right knee
      cpt.push('73721');   // MRI, joint, lower extremity
    }
    if (t.includes('chest') || t.includes('cardio') || t.includes('heart')) {
      icd.push('R07.9');   // Chest pain, unspecified
      cpt.push('93000');   // ECG
    }
    if (t.includes('derma') || t.includes('skin') || t.includes('rash')) {
      icd.push('L20.9');   // Atopic dermatitis, unspecified
      cpt.push('11102');   // Tangential biopsy of skin
    }
    if (icd.length === 0) icd.push('Z13.89'); // Encounter for screening
    if (cpt.length === 0) cpt.push('99203');  // Office/outpatient visit

    this.icdSuggestions = icd;
    this.cptSuggestions = cpt;
    // Simple approval heuristic
    this.approvalPct = this.estimateApproval(icd, cpt);
  }

  toggleICD(code: string) {
    if (this.selectedICD.includes(code)) this.selectedICD = this.selectedICD.filter(c => c !== code);
    else this.selectedICD = [...this.selectedICD, code];
  }
  toggleCPT(code: string) {
    if (this.selectedCPT.includes(code)) this.selectedCPT = this.selectedCPT.filter(c => c !== code);
    else this.selectedCPT = [...this.selectedCPT, code];
  }

  private estimateApproval(icd: string[], cpt: string[]) {
    const combo = `${icd.sort().join(',')}:${cpt.sort().join(',')}`;
    if (combo.includes('R07.9') && combo.includes('93000')) return 95;
    if (combo.includes('M25.561') && combo.includes('73721')) return 88;
    return 72;
  }

  routeToPayer() {
    alert(`Routed to payer with ICD: ${this.selectedICD.join(', ')} and CPT: ${this.selectedCPT.join(', ')}`);
  }
  routeToTeam() {
    alert('Routed to medical team for review.');
  }
}
