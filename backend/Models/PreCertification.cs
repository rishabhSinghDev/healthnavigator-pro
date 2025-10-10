namespace HealthNavigatorPro.API.Models
{
    public class PreCertification
    {
        public string PreCertId { get; set; } = string.Empty;
        public string AppointmentId { get; set; } = string.Empty;
        public string MemberId { get; set; } = string.Empty;
        public string ProviderId { get; set; } = string.Empty;
        
        // Patient Information
        public PatientInfo Patient { get; set; } = new();
        
        // Provider Information
        public ProviderInfo Provider { get; set; } = new();
        
        // Service Information
        public ServiceInfo Service { get; set; } = new();
        
        public string Status { get; set; } = "draft"; // draft, submitted, approved, denied
        public DateTime CreatedDate { get; set; }
        public DateTime? SubmittedDate { get; set; }
        public DateTime? ReviewedDate { get; set; }
        public string? TrackingNumber { get; set; }
        public string? ReviewNotes { get; set; }
    }

    public class PatientInfo
    {
        public string MemberId { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public DateTime DateOfBirth { get; set; }
        public string Gender { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PlanName { get; set; } = string.Empty;
        public string PlanId { get; set; } = string.Empty;
        public List<string> MedicalHistory { get; set; } = new();
        public List<string> CurrentMedications { get; set; } = new();
    }

    public class ProviderInfo
    {
        public string ProviderId { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string NPI { get; set; } = string.Empty;
        public string Specialty { get; set; } = string.Empty;
        public string Network { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
    }

    public class ServiceInfo
    {
        public DateTime ServiceDate { get; set; }
        public string AppointmentType { get; set; } = string.Empty;
        public string Reason { get; set; } = string.Empty;
        public List<DiagnosisCode> DiagnosisCodes { get; set; } = new();
        public List<ProcedureCode> ProcedureCodes { get; set; } = new();
        public string ClinicalNotes { get; set; } = string.Empty;
        public string ClinicalJustification { get; set; } = string.Empty;
    }

    public class DiagnosisCode
    {
        public string Code { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public bool IsPrimary { get; set; }
    }

    public class ProcedureCode
    {
        public string Code { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int Quantity { get; set; } = 1;
    }
}
