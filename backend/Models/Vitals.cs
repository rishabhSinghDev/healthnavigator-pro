namespace HealthNavigatorPro.API.Models
{
    public class VitalsSample
    {
        public DateTime Timestamp { get; set; }
        public int HeartRate { get; set; }
        public int SpO2 { get; set; }
        public int BloodPressureSystolic { get; set; }
        public int BloodPressureDiastolic { get; set; }
        public float Temperature { get; set; }
        public int RespiratoryRate { get; set; }
    }

    public class VitalAnomaly
    {
        public string AnomalyId { get; set; } = string.Empty;
        public string Type { get; set; } = string.Empty;
        public double Value { get; set; }
        public DateTime Timestamp { get; set; }
        public bool RequiresAction { get; set; }
        public bool AICallInitiated { get; set; }
    }
}
