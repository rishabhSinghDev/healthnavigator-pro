namespace HealthNavigatorPro.API.Models
{
    public class Provider
    {
        public string ProviderId { get; set; } = string.Empty;
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Specialty { get; set; } = string.Empty;
        public List<string> Qualifications { get; set; } = new();
        public int YearsOfExperience { get; set; }
        public Location Location { get; set; } = new();
        public float Rating { get; set; }
        public int ReviewCount { get; set; }
        public string Network { get; set; } = "in-network";
        public decimal ConsultationFee { get; set; }
        public List<string> Languages { get; set; } = new();
        public List<TimeSlot> Availability { get; set; } = new();
    }

    public class Location
    {
        public double Lat { get; set; }
        public double Lng { get; set; }
        public string Address { get; set; } = string.Empty;
        public double Distance { get; set; }
    }

    public class TimeSlot
    {
        public DateTime Date { get; set; }
        public TimeSpan StartTime { get; set; }
        public TimeSpan EndTime { get; set; }
        public bool IsAvailable { get; set; }
    }
}
