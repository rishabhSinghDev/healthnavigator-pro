using Microsoft.AspNetCore.Mvc;
using HealthNavigatorPro.API.Models;
using HealthNavigatorPro.API.Services;

namespace HealthNavigatorPro.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ClinicalNotesController : ControllerBase
    {
        private readonly MockDataStore _dataStore;

        public ClinicalNotesController()
        {
            _dataStore = MockDataStore.Instance;
        }

        [HttpPost]
        public IActionResult SaveClinicalNotes([FromBody] ClinicalNotes notes)
        {
            if (string.IsNullOrEmpty(notes.NotesId))
            {
                notes.NotesId = $"NOTES-{DateTime.Now:yyyyMMddHHmmss}";
            }
            
            notes.CreatedDate = DateTime.Now;
            _dataStore.SaveClinicalNotes(notes);

            return Ok(new
            {
                success = true,
                notesId = notes.NotesId,
                message = "Clinical notes saved successfully"
            });
        }

        [HttpGet("appointment/{appointmentId}")]
        public IActionResult GetByAppointment(string appointmentId)
        {
            var notes = _dataStore.GetClinicalNotesByAppointment(appointmentId);
            if (notes == null)
                return NotFound(new { message = "No clinical notes found for this appointment" });

            return Ok(notes);
        }

        [HttpGet("patient/{memberId}")]
        public IActionResult GetByPatient(string memberId)
        {
            var notes = _dataStore.GetClinicalNotesByPatient(memberId);
            return Ok(notes);
        }

        [HttpGet("provider/{providerId}")]
        public IActionResult GetByProvider(string providerId)
        {
            var notes = _dataStore.GetClinicalNotesByProvider(providerId);
            return Ok(notes);
        }
    }
}
