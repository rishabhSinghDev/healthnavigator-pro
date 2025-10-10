namespace HealthNavigatorPro.API.Models
{
    public class ClinicalNotes
    {
        public string NotesId { get; set; } = string.Empty;
        public string MemberId { get; set; } = string.Empty;
        public string PatientName { get; set; } = string.Empty;
        public string ProviderId { get; set; } = string.Empty;
        public string ProviderName { get; set; } = string.Empty;
        public string AppointmentId { get; set; } = string.Empty;
        public DateTime VisitDate { get; set; }
        
        // Chief Complaint
        public string ChiefComplaint { get; set; } = string.Empty;
        
        // Diagnosis
        public List<DiagnosisItem> Diagnoses { get; set; } = new List<DiagnosisItem>();
        
        // Prescriptions
        public List<PrescriptionItem> Prescriptions { get; set; } = new List<PrescriptionItem>();
        
        // Procedures/Treatment Plan
        public List<ProcedureItem> Procedures { get; set; } = new List<ProcedureItem>();
        
        // Clinical Notes
        public string SubjectiveNotes { get; set; } = string.Empty; // Patient's description
        public string ObjectiveNotes { get; set; } = string.Empty; // Physical exam findings
        public string Assessment { get; set; } = string.Empty; // Doctor's assessment
        public string Plan { get; set; } = string.Empty; // Treatment plan
        
        // Follow-up
        public string FollowUpInstructions { get; set; } = string.Empty;
        public DateTime? FollowUpDate { get; set; }
        
        // Timestamps
        public DateTime CreatedDate { get; set; }
        public DateTime? LastModifiedDate { get; set; }
    }
    
    public class DiagnosisItem
    {
        public string Code { get; set; } = string.Empty; // ICD-10 code
        public string Description { get; set; } = string.Empty;
        public bool IsPrimary { get; set; }
    }
    
    public class PrescriptionItem
    {
        public string MedicationName { get; set; } = string.Empty;
        public string Dosage { get; set; } = string.Empty;
        public string Frequency { get; set; } = string.Empty;
        public string Duration { get; set; } = string.Empty;
        public string Instructions { get; set; } = string.Empty;
    }
    
    public class ProcedureItem
    {
        public string Code { get; set; } = string.Empty; // CPT code
        public string Description { get; set; } = string.Empty;
        public string Justification { get; set; } = string.Empty;
    }
}
