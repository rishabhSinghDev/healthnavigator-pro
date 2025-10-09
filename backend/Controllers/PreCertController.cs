using Microsoft.AspNetCore.Mvc;
using HealthNavigatorPro.API.Services;
using HealthNavigatorPro.API.Models;

namespace HealthNavigatorPro.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PreCertController : ControllerBase
    {
        private readonly MockDataStore _dataStore;

        public PreCertController()
        {
            _dataStore = MockDataStore.Instance;
        }

        [HttpPost("submit")]
        public IActionResult SubmitPreCert([FromBody] SubmitPreCertRequest request)
        {
            // Try to get existing precert or create new one
            var preCert = _dataStore.GetPreCertification(request.PreCertId);
            
            if (preCert == null)
            {
                // Fetch member and provider information
                var member = _dataStore.GetMember(request.MemberId ?? "");
                var provider = _dataStore.GetProvider(request.ProviderId ?? "");
                var appointment = _dataStore.GetAppointment(request.AppointmentId ?? "");
                
                if (member == null || provider == null)
                {
                    return BadRequest(new { message = "Member or provider not found" });
                }
                
                // Create new precert from submission data with full details
                preCert = new PreCertification
                {
                    PreCertId = request.PreCertId,
                    AppointmentId = request.AppointmentId,
                    MemberId = request.MemberId,
                    ProviderId = request.ProviderId,
                    Status = "submitted",
                    CreatedDate = DateTime.UtcNow,
                    SubmittedDate = DateTime.UtcNow,
                    Patient = new PatientInfo
                    {
                        MemberId = member.MemberId,
                        Name = member.Name,
                        DateOfBirth = member.DateOfBirth,
                        Gender = member.Gender,
                        Phone = member.Phone,
                        Email = member.Email,
                        PlanName = member.Plan.PlanName,
                        PlanId = member.Plan.PlanId,
                        MedicalHistory = member.MedicalHistory,
                        CurrentMedications = member.CurrentMedications.Select(m => $"{m.Name} - {m.Dosage} {m.Frequency}").ToList()
                    },
                    Provider = new ProviderInfo
                    {
                        ProviderId = provider.ProviderId,
                        Name = provider.Name,
                        NPI = GenerateNPI(provider.ProviderId),
                        Specialty = provider.Specialty,
                        Network = provider.Network,
                        Address = provider.Location.Address,
                        Phone = "(555) 123-4567"
                    },
                    Service = new ServiceInfo
                    {
                        ServiceDate = appointment?.ScheduledTime ?? DateTime.Now.AddDays(1),
                        AppointmentType = appointment?.Type ?? "Follow-up",
                        Reason = appointment?.Reason ?? "Medical consultation",
                        DiagnosisCodes = request.IcdCodes.Select(code => new DiagnosisCode
                        {
                            Code = code,
                            Description = GetICDDescription(code),
                            IsPrimary = code == request.IcdCodes.FirstOrDefault()
                        }).ToList(),
                        ProcedureCodes = request.CptCodes.Select(code => new ProcedureCode
                        {
                            Code = code,
                            Description = GetCPTDescription(code),
                            Quantity = 1
                        }).ToList(),
                        ClinicalJustification = request.ClinicalJustification
                    }
                };
            }
            else
            {
                // Update existing precert
                preCert.Status = "submitted";
                preCert.SubmittedDate = DateTime.UtcNow;
                preCert.Service.DiagnosisCodes = request.IcdCodes.Select(code => new DiagnosisCode
                {
                    Code = code,
                    Description = GetICDDescription(code),
                    IsPrimary = code == request.IcdCodes.FirstOrDefault()
                }).ToList();
                
                preCert.Service.ProcedureCodes = request.CptCodes.Select(code => new ProcedureCode
                {
                    Code = code,
                    Description = GetCPTDescription(code),
                    Quantity = 1
                }).ToList();
                
                preCert.Service.ClinicalJustification = request.ClinicalJustification;
            }

            // Save to data store
            _dataStore.AddPreCertification(preCert);

            return Ok(new
            {
                preCertId = preCert.PreCertId,
                status = "submitted",
                submissionDate = DateTime.UtcNow,
                estimatedReviewTime = "24-48 hours",
                trackingNumber = $"TRK-{Guid.NewGuid().ToString().Substring(0, 10).ToUpper()}"
            });
        }

        [HttpGet("member/{memberId}")]
        public IActionResult GetMemberPreCerts(string memberId)
        {
            var preCerts = _dataStore.GetPreCertifications(memberId);
            return Ok(preCerts);
        }

        [HttpGet("appointment/{appointmentId}")]
        public IActionResult GetPreCertDataFromAppointment(string appointmentId)
        {
            var appointment = _dataStore.GetAppointment(appointmentId);
            if (appointment == null)
                return NotFound(new { message = "Appointment not found" });

            var member = _dataStore.GetMember(appointment.MemberId);
            var provider = _dataStore.GetProvider(appointment.ProviderId);

            if (member == null || provider == null)
                return NotFound(new { message = "Member or provider not found" });

            // Extract diagnosis codes from medical history and clinical notes
            var diagnosisCodes = ExtractDiagnosisCodesFromAppointment(appointment, member);
            
            // Get CPT codes based on diagnosis
            var procedureCodes = GetProcedureCodesFromDiagnosis(diagnosisCodes);

            // Build clinical justification from appointment data
            var clinicalJustification = BuildClinicalJustification(appointment, member);

            var preCertData = new PreCertification
            {
                PreCertId = $"PRECERT-{DateTime.Now:yyyyMMddHHmmss}",
                AppointmentId = appointment.AppointmentId,
                MemberId = member.MemberId,
                ProviderId = provider.ProviderId,
                Patient = new PatientInfo
                {
                    MemberId = member.MemberId,
                    Name = member.Name,
                    DateOfBirth = member.DateOfBirth,
                    Gender = member.Gender,
                    Phone = member.Phone,
                    Email = member.Email,
                    PlanName = member.Plan.PlanName,
                    PlanId = member.Plan.PlanId,
                    MedicalHistory = member.MedicalHistory,
                    CurrentMedications = member.CurrentMedications.Select(m => $"{m.Name} - {m.Dosage} {m.Frequency}").ToList()
                },
                Provider = new ProviderInfo
                {
                    ProviderId = provider.ProviderId,
                    Name = provider.Name,
                    NPI = GenerateNPI(provider.ProviderId),
                    Specialty = provider.Specialty,
                    Network = provider.Network,
                    Address = provider.Location.Address,
                    Phone = "(555) 123-4567" // Mock phone
                },
                Service = new ServiceInfo
                {
                    ServiceDate = appointment.ScheduledTime,
                    AppointmentType = appointment.Type,
                    Reason = appointment.Reason,
                    DiagnosisCodes = diagnosisCodes,
                    ProcedureCodes = procedureCodes,
                    ClinicalNotes = ExtractClinicalNotes(appointment),
                    ClinicalJustification = clinicalJustification
                },
                Status = "draft",
                CreatedDate = DateTime.UtcNow
            };

            return Ok(preCertData);
        }

        [HttpPost("generate")]
        public IActionResult GeneratePreCert([FromBody] GeneratePreCertRequest request)
        {
            // Extract keywords from clinical notes
            var keywords = ExtractKeywords(request.ClinicalNotes);
            
            // Map to ICD codes
            var icdCodes = MapToICDCodes(keywords);
            
            // Get CPT codes based on ICD codes
            var cptCodes = GetCPTCodes(icdCodes);
            
            var member = _dataStore.GetMember(request.MemberId ?? "MEM-2024-001");
            var provider = _dataStore.GetProvider(request.ProviderId ?? "PROV-001");
            
            var preCert = new
            {
                preCertId = $"PRECERT-{DateTime.Now:yyyyMMddHHmmss}",
                appointmentId = request.AppointmentId,
                memberInfo = new
                {
                    name = member?.Name ?? "Rishabh Singh",
                    memberId = member?.MemberId ?? "MEM-2024-001",
                    planName = member?.Plan?.PlanName ?? "Premium Health Plus"
                },
                providerInfo = new
                {
                    name = provider?.Name ?? "Dr. Rajesh Sharma",
                    npi = "1234567890",
                    specialty = provider?.Specialty ?? "Cardiology"
                },
                diagnosisCodes = icdCodes.Select(code => new
                {
                    code,
                    description = GetICDDescription(code)
                }),
                procedureCodes = cptCodes.Select(code => new
                {
                    code,
                    description = GetCPTDescription(code)
                }),
                clinicalJustification = request.ClinicalNotes,
                status = "draft",
                createdDate = DateTime.UtcNow
            };
            
            return Ok(preCert);
        }

        private List<string> ExtractKeywords(string clinicalNotes)
        {
            var keywords = new List<string>();
            var notes = clinicalNotes.ToLower();
            
            // Medical condition keywords
            if (notes.Contains("knee") || notes.Contains("joint")) keywords.Add("knee");
            if (notes.Contains("chest") || notes.Contains("cardiac")) keywords.Add("chest");
            if (notes.Contains("hypertension") || notes.Contains("blood pressure")) keywords.Add("hypertension");
            if (notes.Contains("diabetes") || notes.Contains("glucose")) keywords.Add("diabetes");
            if (notes.Contains("pain")) keywords.Add("pain");
            if (notes.Contains("inflammation")) keywords.Add("inflammation");
            
            return keywords;
        }

        private List<string> MapToICDCodes(List<string> keywords)
        {
            var codes = new List<string>();
            
            foreach (var keyword in keywords)
            {
                switch (keyword)
                {
                    case "knee":
                        codes.Add("M25.561"); // Pain in right knee
                        break;
                    case "chest":
                        codes.Add("R07.9"); // Chest pain, unspecified
                        break;
                    case "hypertension":
                        codes.Add("I10"); // Essential hypertension
                        break;
                    case "diabetes":
                        codes.Add("E11.9"); // Type 2 diabetes
                        break;
                    case "pain":
                        if (!codes.Contains("M79.3"))
                            codes.Add("M79.3"); // Myalgia
                        break;
                    case "inflammation":
                        if (!codes.Contains("M79.89"))
                            codes.Add("M79.89"); // Other specified soft tissue disorders
                        break;
                }
            }
            
            // Default if no specific codes found
            if (codes.Count == 0)
            {
                codes.Add("Z00.00"); // General medical examination
            }
            
            return codes;
        }

        private List<string> GetCPTCodes(List<string> icdCodes)
        {
            var cptCodes = new HashSet<string>();
            var mappings = _dataStore.GetMedicalCodeMappings();
            
            foreach (var icd in icdCodes)
            {
                if (mappings.ContainsKey(icd))
                {
                    foreach (var cpt in mappings[icd])
                    {
                        cptCodes.Add(cpt);
                    }
                }
            }
            
            // Default CPT codes if none found
            if (cptCodes.Count == 0)
            {
                cptCodes.Add("99213"); // Office visit, established patient
                cptCodes.Add("99214"); // Office visit, moderate complexity
            }
            
            return cptCodes.ToList();
        }

        private string GetICDDescription(string code)
        {
            return code switch
            {
                "M25.561" => "Pain in right knee",
                "I10" => "Essential (primary) hypertension",
                "E11.9" => "Type 2 diabetes mellitus without complications",
                "R07.9" => "Chest pain, unspecified",
                "M79.3" => "Myalgia",
                "M79.89" => "Other specified soft tissue disorders",
                "Z00.00" => "Encounter for general adult medical examination without abnormal findings",
                _ => "Other specified condition"
            };
        }

        private string GetCPTDescription(string code)
        {
            return code switch
            {
                "99213" => "Office/outpatient visit, established patient, low complexity",
                "99214" => "Office/outpatient visit, established patient, moderate complexity",
                "97110" => "Therapeutic exercises",
                "97112" => "Neuromuscular reeducation",
                "93000" => "Electrocardiogram, routine ECG",
                "93010" => "Electrocardiogram interpretation",
                "80053" => "Comprehensive metabolic panel",
                "82947" => "Glucose; quantitative, blood",
                "73560" => "Radiologic examination, knee",
                "20610" => "Arthrocentesis, major joint",
                _ => "Medical service"
            };
        }

        private List<DiagnosisCode> ExtractDiagnosisCodesFromAppointment(Appointment appointment, Member member)
        {
            var codes = new List<DiagnosisCode>();
            var reasonLower = (appointment.Reason + " " + appointment.Specialty).ToLower();
            
            // Extract from clinical notes if available
            if (appointment.ClinicalNotes != null)
            {
                // Use diagnoses from clinical notes if available
                if (appointment.ClinicalNotes.Diagnoses != null && appointment.ClinicalNotes.Diagnoses.Any())
                {
                    foreach (var diagnosis in appointment.ClinicalNotes.Diagnoses)
                    {
                        codes.Add(new DiagnosisCode
                        {
                            Code = diagnosis.Code,
                            Description = diagnosis.Description,
                            IsPrimary = diagnosis.IsPrimary
                        });
                    }
                }
                else
                {
                    // Fallback to extracting from text notes
                    var notesText = $"{appointment.ClinicalNotes.ChiefComplaint} {appointment.ClinicalNotes.Assessment}".ToLower();
                    codes.AddRange(ExtractCodesFromText(notesText));
                }
            }
            
            // Extract from appointment reason and medical history
            codes.AddRange(ExtractCodesFromText(reasonLower));
            
            // Add codes from medical history
            foreach (var history in member.MedicalHistory)
            {
                codes.AddRange(ExtractCodesFromText(history.ToLower()));
            }
            
            // Remove duplicates and mark primary
            var uniqueCodes = codes.GroupBy(c => c.Code).Select((g, index) => 
            {
                var code = g.First();
                code.IsPrimary = index == 0;
                return code;
            }).ToList();
            
            // If no codes found, add a default
            if (!uniqueCodes.Any())
            {
                uniqueCodes.Add(new DiagnosisCode 
                { 
                    Code = "Z00.00", 
                    Description = "Encounter for general adult medical examination without abnormal findings",
                    IsPrimary = true
                });
            }
            
            return uniqueCodes;
        }

        private List<DiagnosisCode> ExtractCodesFromText(string text)
        {
            var codes = new List<DiagnosisCode>();
            
            if (text.Contains("knee") || text.Contains("orthoped"))
                codes.Add(new DiagnosisCode { Code = "M25.561", Description = "Pain in right knee" });
            
            if (text.Contains("chest") || text.Contains("cardiac") || text.Contains("cardio"))
                codes.Add(new DiagnosisCode { Code = "R07.9", Description = "Chest pain, unspecified" });
            
            if (text.Contains("hypertension") || text.Contains("blood pressure"))
                codes.Add(new DiagnosisCode { Code = "I10", Description = "Essential (primary) hypertension" });
            
            if (text.Contains("diabetes") || text.Contains("glucose"))
                codes.Add(new DiagnosisCode { Code = "E11.9", Description = "Type 2 diabetes mellitus without complications" });
            
            if (text.Contains("pain") && !codes.Any())
                codes.Add(new DiagnosisCode { Code = "M79.3", Description = "Myalgia" });
            
            return codes;
        }

        private List<ProcedureCode> GetProcedureCodesFromDiagnosis(List<DiagnosisCode> diagnosisCodes)
        {
            var procedures = new HashSet<string>();
            var mappings = _dataStore.GetMedicalCodeMappings();
            
            foreach (var diagnosis in diagnosisCodes)
            {
                if (mappings.ContainsKey(diagnosis.Code))
                {
                    foreach (var cpt in mappings[diagnosis.Code])
                    {
                        procedures.Add(cpt);
                    }
                }
            }
            
            // Default CPT codes if none found
            if (procedures.Count == 0)
            {
                procedures.Add("99213");
                procedures.Add("99214");
            }
            
            return procedures.Select(code => new ProcedureCode
            {
                Code = code,
                Description = GetCPTDescription(code),
                Quantity = 1
            }).ToList();
        }

        private string BuildClinicalJustification(Appointment appointment, Member member)
        {
            var justification = new System.Text.StringBuilder();
            
            justification.AppendLine($"Patient presents for {appointment.Type} appointment.");
            justification.AppendLine($"Chief Complaint: {appointment.Reason}");
            
            if (member.MedicalHistory.Any())
            {
                justification.AppendLine("\nRelevant Medical History:");
                foreach (var history in member.MedicalHistory.Take(3))
                {
                    justification.AppendLine($"- {history}");
                }
            }
            
            if (member.CurrentMedications.Any())
            {
                justification.AppendLine("\nCurrent Medications:");
                foreach (var med in member.CurrentMedications)
                {
                    justification.AppendLine($"- {med.Name} {med.Dosage}, {med.Frequency}");
                }
            }
            
            if (appointment.ClinicalNotes != null)
            {
                justification.AppendLine("\nClinical Documentation:");
                
                if (!string.IsNullOrEmpty(appointment.ClinicalNotes.ChiefComplaint))
                {
                    justification.AppendLine($"Chief Complaint: {appointment.ClinicalNotes.ChiefComplaint}");
                }
                
                if (!string.IsNullOrEmpty(appointment.ClinicalNotes.Assessment))
                {
                    justification.AppendLine($"\nAssessment: {appointment.ClinicalNotes.Assessment}");
                }
                
                if (!string.IsNullOrEmpty(appointment.ClinicalNotes.Plan))
                {
                    justification.AppendLine($"\nTreatment Plan: {appointment.ClinicalNotes.Plan}");
                }
            }
            
            if (appointment.AICallSummary != null && appointment.AICallSummary.SymptomsIdentified.Any())
            {
                justification.AppendLine("\nAI Assessment Findings:");
                foreach (var symptom in appointment.AICallSummary.SymptomsIdentified)
                {
                    justification.AppendLine($"- {symptom}");
                }
                justification.AppendLine($"Severity Score: {appointment.AICallSummary.SeverityScore}/10");
            }
            
            return justification.ToString();
        }

        private string ExtractClinicalNotes(Appointment appointment)
        {
            if (appointment.ClinicalNotes != null)
            {
                var notes = new System.Text.StringBuilder();
                
                if (!string.IsNullOrEmpty(appointment.ClinicalNotes.ChiefComplaint))
                    notes.AppendLine($"Chief Complaint: {appointment.ClinicalNotes.ChiefComplaint}");
                    
                if (!string.IsNullOrEmpty(appointment.ClinicalNotes.Assessment))
                    notes.AppendLine($"Assessment: {appointment.ClinicalNotes.Assessment}");
                    
                if (!string.IsNullOrEmpty(appointment.ClinicalNotes.Plan))
                    notes.AppendLine($"Plan: {appointment.ClinicalNotes.Plan}");
                
                if (notes.Length > 0)
                    return notes.ToString();
            }
            
            return $"Patient scheduled for {appointment.Type} - {appointment.Reason}";
        }

        private string GenerateNPI(string providerId)
        {
            // Generate a mock NPI based on provider ID
            var hash = Math.Abs(providerId.GetHashCode()) % 1000000000;
            return $"1{hash:D9}";
        }
    }

    public class GeneratePreCertRequest
    {
        public string? AppointmentId { get; set; }
        public string? MemberId { get; set; }
        public string? ProviderId { get; set; }
        public string ClinicalNotes { get; set; } = string.Empty;
    }

    public class SubmitPreCertRequest
    {
        public string PreCertId { get; set; } = string.Empty;
        public string? AppointmentId { get; set; }
        public string? MemberId { get; set; }
        public string? ProviderId { get; set; }
        public List<string> IcdCodes { get; set; } = new();
        public List<string> CptCodes { get; set; } = new();
        public string ClinicalJustification { get; set; } = string.Empty;
    }
}
