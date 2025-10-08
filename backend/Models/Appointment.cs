namespace HealthNavigatorPro.API.Models
{
    public class Appointment
    {
        public string AppointmentId { get; set; } = string.Empty;
        public string MemberId { get; set; } = string.Empty;
        public string ProviderId { get; set; } = string.Empty;
        public string ProviderName { get; set; } = string.Empty;
        public string PatientName { get; set; } = string.Empty;
        public DateTime ScheduledTime { get; set; }
        public string Type { get; set; } = string.Empty;
        public string Status { get; set; } = "upcoming";
        public string Specialty { get; set; } = string.Empty;
        public string Location { get; set; } = string.Empty;
        public string Reason { get; set; } = string.Empty;
        public AICallSummary? AICallSummary { get; set; }
        public ClinicalNotes? ClinicalNotes { get; set; }
        public int? SeverityScore { get; set; }
    }

    public class AICallSummary
    {
        public string CallId { get; set; } = string.Empty;
        public DateTime CallTime { get; set; }
        public List<CallTranscript> Transcript { get; set; } = new();
        public List<string> SymptomsIdentified { get; set; } = new();
        public string RecommendedSpecialty { get; set; } = string.Empty;
        public int SeverityScore { get; set; }
        public bool RequiresImmediate { get; set; }
    }

    public class CallTranscript
    {
        public string Speaker { get; set; } = string.Empty;
        public string Text { get; set; } = string.Empty;
        public DateTime Timestamp { get; set; }
    }

    public class ClinicalNotes
    {
        public string NotesId { get; set; } = string.Empty;
        public string AppointmentId { get; set; } = string.Empty;
        public string Notes { get; set; } = string.Empty;
        public List<string> Diagnosis { get; set; } = new();
        public List<string> Prescriptions { get; set; } = new();
        public DateTime CreatedDate { get; set; }
    }
}
