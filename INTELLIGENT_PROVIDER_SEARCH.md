# Intelligent Provider Search - Symptom-Based Doctor Recommendations

## Overview
Implemented intelligent provider search that recommends the most relevant doctors based on patient symptoms/conditions. The system analyzes search queries and returns 1-2 highly relevant doctors (mix of in-network and out-of-network).

---

## Backend Implementation

### **1. Added 10 Doctors with Different Specialties**

**File**: `/backend/Services/MockDataStore.cs`

| Provider ID | Name | Specialty | Network | Focus Areas |
|------------|------|-----------|---------|-------------|
| PROV-001 | Dr. Rajesh Sharma | Cardiology | In-network | Chest pain, heart issues |
| PROV-002 | Dr. Priya Patel | Orthopedics | In-network | Joint pain, bone issues |
| PROV-003 | Dr. Amit Kumar | Internal Medicine | In-network | Fever, general illness |
| PROV-004 | Dr. Sarah Johnson | Dermatology | Out-of-network | Skin issues, rash |
| PROV-005 | Dr. Mohammed Ali | ENT | In-network | Throat, ear, cough |
| PROV-006 | Dr. Neha Gupta | Pulmonology | In-network | Breathing, asthma |
| PROV-007 | Dr. Vikram Singh | Gastroenterology | Out-of-network | Stomach pain, digestion |
| PROV-008 | Dr. Ananya Reddy | Neurology | In-network | Headache, migraine |
| PROV-009 | Dr. Ritu Malhotra | Pediatrics | In-network | Children's issues |
| PROV-010 | Dr. Suresh Verma | General Physician | In-network | General checkup, fever |

---

### **2. Dynamic Appointment Slots (4 Today + 4 Tomorrow)**

**Updated Method**: `GenerateDynamicAvailability()`

**Today's Slots** (based on current date):
- 10:00 AM - 10:30 AM
- 11:30 AM - 12:00 PM
- 3:00 PM - 3:30 PM
- 4:30 PM - 5:00 PM

**Tomorrow's Slots**:
- 9:00 AM - 9:30 AM
- 10:30 AM - 11:00 AM
- 2:00 PM - 2:30 PM
- 3:30 PM - 4:00 PM

✅ **Always dynamic** - Updates automatically based on today's date

---

### **3. Intelligent Symptom-to-Specialty Mapping**

**New Method**: `GetRecommendedSpecialties(string searchQuery)`

**Mapping Logic:**

#### **Cardiology**
**Keywords**: chest pain, heart, cardiac, chest, palpitation, angina
**Returns**: Cardiology specialists

#### **ENT**
**Keywords**: throat, ear, nose, sinus, tonsil, hearing
**Returns**: ENT specialists

#### **Pulmonology**
**Keywords**: breathing, cough, asthma, lung, respiratory, shortness of breath
**Returns**: Pulmonology specialists

#### **Gastroenterology**
**Keywords**: stomach, abdomen, digestion, nausea, diarrhea, constipation, stomach pain, belly
**Returns**: Gastroenterology specialists

#### **Neurology**
**Keywords**: headache, migraine, dizz, seizure, numbness, head
**Returns**: Neurology specialists

#### **Orthopedics**
**Keywords**: knee, joint, bone, fracture, arthritis, back pain, neck pain, shoulder, hip
**Returns**: Orthopedics specialists

#### **Dermatology**
**Keywords**: skin, rash, acne, itch, allergy, hair, nail
**Returns**: Dermatology specialists

#### **Pediatrics**
**Keywords**: child, baby, infant, pediatric, kid
**Returns**: Pediatrics specialists

#### **General Physician / Internal Medicine**
**Keywords**: fever, cold, flu, tired, fatigue, weakness, general, checkup, sick
**Returns**: General Physician or Internal Medicine specialists

#### **Default (No Match)**
**Returns**: General Physician + Internal Medicine

---

### **4. Smart Provider Search API**

**Updated Endpoint**: `GET /api/providers?query={symptom}`

**File**: `/backend/Controllers/ProvidersController.cs`

**Search Logic:**
1. Parse search query (e.g., "chest pain")
2. Get recommended specialties from mapping
3. Filter providers by those specialties
4. Rank by:
   - Relevance (specialty match)
   - Rating (higher is better)
   - Distance (closer is better)
5. Return **top 2 in-network** + **top 2 out-of-network**

**Example API Call:**
```
GET /api/providers?query=chest pain
```

**Response:**
```json
[
  {
    "providerId": "PROV-001",
    "name": "Dr. Rajesh Sharma",
    "specialty": "Cardiology",
    "rating": 4.8,
    "network": "in-network",
    "consultationFee": 1500,
    "availability": [ /* 8 slots */ ]
  },
  {
    "providerId": "PROV-003",
    "name": "Dr. Amit Kumar",
    "specialty": "Internal Medicine",
    "rating": 4.7,
    "network": "in-network"
  }
]
```

---

## Search Examples

### **Example 1: Chest Pain**
```
Query: "chest pain"
Recommended Specialties: Cardiology
Returns:
✅ Dr. Rajesh Sharma (Cardiology, in-network)
✅ Dr. Amit Kumar (Internal Medicine, in-network - backup)
```

### **Example 2: Fever**
```
Query: "fever"
Recommended Specialties: General Physician, Internal Medicine
Returns:
✅ Dr. Suresh Verma (General Physician, in-network)
✅ Dr. Amit Kumar (Internal Medicine, in-network)
```

### **Example 3: Headache**
```
Query: "headache"
Recommended Specialties: Neurology
Returns:
✅ Dr. Ananya Reddy (Neurology, in-network)
✅ General Physician as backup
```

### **Example 4: Stomach Pain**
```
Query: "stomach pain"
Recommended Specialties: Gastroenterology
Returns:
✅ Dr. Vikram Singh (Gastroenterology, out-of-network)
✅ Dr. Amit Kumar (Internal Medicine, in-network - backup)
```

### **Example 5: Cough**
```
Query: "cough"
Recommended Specialties: Pulmonology, ENT
Returns:
✅ Dr. Neha Gupta (Pulmonology, in-network)
✅ Dr. Mohammed Ali (ENT, in-network)
```

### **Example 6: Knee Pain**
```
Query: "knee pain"
Recommended Specialties: Orthopedics
Returns:
✅ Dr. Priya Patel (Orthopedics, in-network)
✅ General Physician as backup
```

### **Example 7: Skin Rash**
```
Query: "skin rash"
Recommended Specialties: Dermatology
Returns:
✅ Dr. Sarah Johnson (Dermatology, out-of-network)
✅ Dr. Suresh Verma (General Physician, in-network - backup)
```

---

## How It Works (Flow)

### **Member Journey:**

1. **Member opens "Find Care" section**
2. **Enters symptom**: "chest pain"
3. **Frontend calls**: `GET /api/providers?query=chest pain`
4. **Backend analyzes**:
   - Detects keywords: "chest", "pain"
   - Maps to specialty: Cardiology
   - Finds doctors: Dr. Rajesh Sharma (Cardiology)
5. **Returns**: Top 2 relevant doctors
6. **Frontend displays**: 
   - Doctor cards with specialty badges
   - **8 appointment slots** (4 today, 4 tomorrow)
   - Network status (in-network/out-of-network)
   - Ratings and reviews
7. **Member selects** time slot
8. **Appointment booked** with relevant specialist

---

## Frontend Integration

### **API Service Call**
```typescript
searchProviders(query: string): Observable<any[]> {
  return this.http.get<any[]>(
    `${this.baseUrl}/providers?query=${encodeURIComponent(query)}`,
    { headers: this.getHeaders() }
  );
}
```

### **Usage in Component**
```typescript
onSearch(searchTerm: string) {
  this.apiService.searchProviders(searchTerm).subscribe(
    providers => {
      this.providers = providers; // Top 2 relevant doctors
      // Each provider has 8 appointment slots (4 today, 4 tomorrow)
    }
  );
}
```

---

## Key Features

### ✅ **Intelligent Matching**
- Analyzes search query keywords
- Maps to relevant medical specialties
- Returns specialists, not generic doctors

### ✅ **Smart Ranking**
1. **Relevance**: Specialty match priority
2. **Rating**: Higher-rated doctors first
3. **Distance**: Closer doctors preferred
4. **Network**: In-network prioritized

### ✅ **Mixed Network Results**
- Top 2 **in-network** doctors (lower cost)
- Top 2 **out-of-network** doctors (more options)

### ✅ **Dynamic Availability**
- **4 slots today** - immediate care
- **4 slots tomorrow** - next-day care
- Always based on current date

### ✅ **Fallback Logic**
- No match? → Returns General Physician
- Ensures members always get doctor suggestions

---

## Testing the Feature

### **1. Start Backend**
```bash
cd backend
dotnet run
```

### **2. Test API Directly**

**Test Chest Pain:**
```bash
curl "http://localhost:5000/api/providers?query=chest%20pain"
```

**Test Fever:**
```bash
curl "http://localhost:5000/api/providers?query=fever"
```

**Test Headache:**
```bash
curl "http://localhost:5000/api/providers?query=headache"
```

### **3. Test in Frontend**
1. Login as member
2. Go to "Find Care" section
3. Enter: "chest pain"
4. **Expected**:
   - See Dr. Rajesh Sharma (Cardiology)
   - See 8 appointment slots
   - 4 slots for today's date
   - 4 slots for tomorrow's date

---

## Database Schema (Future)

When moving to production database:

### **symptom_specialty_mapping** table
```sql
CREATE TABLE symptom_specialty_mapping (
    id INT PRIMARY KEY,
    symptom_keyword VARCHAR(100),
    specialty VARCHAR(100),
    priority INT,
    created_at TIMESTAMP
);
```

### **Sample Data**
```sql
INSERT INTO symptom_specialty_mapping VALUES
(1, 'chest pain', 'Cardiology', 1),
(2, 'fever', 'General Physician', 1),
(3, 'headache', 'Neurology', 1),
(4, 'cough', 'Pulmonology', 1),
(5, 'cough', 'ENT', 2);
```

---

## API Documentation

### **Provider Search Endpoint**

**URL**: `GET /api/providers`

**Query Parameters**:
- `query` (string, optional): Symptom or condition to search
- `specialty` (string, optional): Direct specialty filter
- `lat` (double, optional): Latitude for distance calculation
- `lng` (double, optional): Longitude for distance calculation

**Response**: Array of provider objects

**Provider Object**:
```json
{
  "providerId": "string",
  "name": "string",
  "specialty": "string",
  "qualifications": ["string"],
  "yearsOfExperience": number,
  "location": {
    "lat": number,
    "lng": number,
    "address": "string",
    "distance": number
  },
  "rating": number,
  "reviewCount": number,
  "network": "in-network" | "out-of-network",
  "consultationFee": number,
  "languages": ["string"],
  "availability": [
    {
      "date": "2025-01-09",
      "startTime": "10:00:00",
      "endTime": "10:30:00",
      "isAvailable": true
    }
  ]
}
```

---

## Future Enhancements

1. **Machine Learning**: Train model on actual search patterns
2. **Synonym Recognition**: "tummy ache" → "stomach pain"
3. **Multi-symptom Search**: "fever and cough" → ENT + Internal Medicine
4. **Severity Detection**: Urgent keywords → Emergency care specialists
5. **Location-based**: Prioritize nearby doctors
6. **Insurance Coverage**: Filter by plan coverage
7. **Language Preference**: Match doctor's languages with patient
8. **Appointment History**: Prefer doctors patient has seen before
9. **Wait Time**: Show estimated wait time for each doctor
10. **Virtual Visits**: Flag doctors offering telemedicine

---

## Summary

✅ **10 Doctors** across different specialties
✅ **Intelligent Search** based on symptoms
✅ **Top 2 Recommendations** (1-2 in-network, 1-2 out-of-network)
✅ **Dynamic Slots** (4 today, 4 tomorrow - always current)
✅ **Smart Ranking** (relevance, rating, distance)
✅ **Fallback Logic** (General Physician if no match)

**The system now intelligently matches members with the right doctors based on their symptoms!** 🎯🏥
