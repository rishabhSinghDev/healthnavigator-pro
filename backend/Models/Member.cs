namespace HealthNavigatorPro.API.Models
{
    public class Member
    {
        public string MemberId { get; set; } = string.Empty;
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty; // In production, this should be hashed
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public DateTime DateOfBirth { get; set; }
        public string Gender { get; set; } = string.Empty;
        public InsurancePlan Plan { get; set; } = new();
        public List<string> MedicalHistory { get; set; } = new();
        public List<string> Allergies { get; set; } = new();
        public List<Medication> CurrentMedications { get; set; } = new();
        public VitalThresholds VitalThresholds { get; set; } = new();
    }

    public class InsurancePlan
    {
        public string PlanId { get; set; } = string.Empty;
        public string PlanName { get; set; } = string.Empty;
        public string Coverage { get; set; } = string.Empty;
        public string Deductible { get; set; } = string.Empty;
        public string CopayPrimary { get; set; } = string.Empty;
        public string CopaySpecialist { get; set; } = string.Empty;
    }

    public class Medication
    {
        public string Name { get; set; } = string.Empty;
        public string Dosage { get; set; } = string.Empty;
        public string Frequency { get; set; } = string.Empty;
        public DateTime StartDate { get; set; }
    }

    public class VitalThresholds
    {
        public int HeartRateMin { get; set; } = 60;
        public int HeartRateMax { get; set; } = 100;
        public int BloodPressureSysMax { get; set; } = 120;
        public int BloodPressureDiaMax { get; set; } = 80;
        public int SpO2Min { get; set; } = 95;
        public float TemperatureMax { get; set; } = 99.5f;
    }
}
