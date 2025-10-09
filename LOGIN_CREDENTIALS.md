# HealthNavigator Pro - Login Credentials

## 🏥 **HACKATHON-READY LOGIN SYSTEM**

All authentication is handled through the backend API (`/api/auth/login`). No hardcoded credentials in frontend!

---

## 👥 **MEMBER ACCOUNTS** (Patients)

### **Member 1: Rishabh Singh**
- **Username:** `rishabh`
- **Password:** `member123`
- **Profile:** 39-year-old male with hypertension, diabetes, knee injury
- **Plan:** Premium Health Plus
- **Member ID:** MEM-2024-001

### **Member 2: Priya Sharma**
- **Username:** `priya`
- **Password:** `member123`
- **Profile:** 32-year-old female with migraines, PCOS
- **Plan:** Standard Health
- **Member ID:** MEM-2024-002

### **Member 3: Amit Kumar**
- **Username:** `amit`
- **Password:** `member123`
- **Profile:** 66-year-old male with heart disease, diabetes, arthritis
- **Plan:** Gold Senior Care
- **Member ID:** MEM-2024-003

---

## 👨‍⚕️ **PROVIDER ACCOUNTS** (Doctors)

### **All providers use password:** `doctor123`

| Username | Name | Specialty | Provider ID |
|----------|------|-----------|-------------|
| `rajesh` | Dr. Rajesh Sharma | Cardiology | PROV-001 |
| `priyapatel` | Dr. Priya Patel | Orthopedics | PROV-002 |
| `amitkumar` | Dr. Amit Kumar | Internal Medicine | PROV-003 |
| `sarah` | Dr. Sarah Johnson | Dermatology | PROV-004 |
| `mohammed` | Dr. Mohammed Ali | ENT | PROV-005 |
| `neha` | Dr. Neha Gupta | Pulmonology | PROV-006 |
| `vikram` | Dr. Vikram Singh | Gastroenterology | PROV-007 |
| `ananya` | Dr. Ananya Reddy | Neurology | PROV-008 |
| `ritu` | Dr. Ritu Malhotra | Pediatrics | PROV-009 |
| `suresh` | Dr. Suresh Verma | General Physician | PROV-010 |

---

## 🔐 **AUTHENTICATION FLOW**

### **1. Frontend Login**
```typescript
// Login component calls API service
this.apiService.login(username, password)
```

### **2. Backend Validation**
```csharp
// AuthController checks credentials
// Returns JWT token + user info
```

### **3. Token Storage**
```javascript
localStorage.setItem('token', response.token);
localStorage.setItem('userId', response.userId);
localStorage.setItem('userRole', response.role);
localStorage.setItem('userName', response.name);
```

### **4. Role-Based Routing**
- **Members** → `/precover` (Member Dashboard)
- **Providers** → `/provider` (Provider Dashboard)

---

## 🧪 **TESTING SCENARIOS**

### **Test 1: Member Login & Search**
1. Login as `rishabh` / `member123`
2. Go to "Find Care"
3. Search: "chest pain"
4. Book appointment with Dr. Rajesh (Cardiology)

### **Test 2: Provider Login & Cases**
1. Login as `rajesh` / `doctor123`
2. View "My Cases"
3. Should see appointments booked with him
4. Click patient to view details

### **Test 3: Different Member Profiles**
- **Young Professional:** Login as `priya` - test migraine search
- **Senior Citizen:** Login as `amit` - test multiple conditions

### **Test 4: Different Provider Specialties**
- **Orthopedics:** Login as `priyapatel` - see knee pain cases
- **Neurology:** Login as `ananya` - see headache cases

---

## 🚀 **QUICK START**

### **Backend Setup**
```bash
cd backend
dotnet run
# Server runs on http://localhost:5000
```

### **Frontend Setup**
```bash
cd ui
npm install
npm start
# App runs on http://localhost:4200
```

### **API Endpoints**
- **Login:** `POST /api/auth/login`
- **Refresh:** `POST /api/auth/refresh`
- **Logout:** `POST /api/auth/logout`

---

## 📊 **USER FEATURES BY ROLE**

### **Members Can:**
- Search doctors by symptoms
- Book appointments
- View health records
- Track vitals
- Receive AI health calls
- Submit pre-authorizations

### **Providers Can:**
- View patient cases
- Access patient records
- Create pre-certifications
- Record clinical notes
- View appointments
- Manage patient care

---

## 🔒 **SECURITY FEATURES**

- ✅ JWT token authentication
- ✅ Role-based access control
- ✅ Secure password storage (in production, use hashing)
- ✅ Token expiration (1 hour)
- ✅ CORS configured for Angular app
- ✅ No hardcoded credentials in frontend

---

## 🎯 **HACKATHON DEMO FLOW**

### **Scenario 1: Emergency Care**
1. Login as `amit` (senior with heart disease)
2. Search "chest pain"
3. System recommends Dr. Rajesh (Cardiologist)
4. Book urgent appointment

### **Scenario 2: Provider Workflow**
1. Login as `rajesh` (Cardiologist)
2. View Amit's case
3. Check vitals and medical history
4. Create pre-certification for procedure

### **Scenario 3: Intelligent Search**
1. Login as `priya`
2. Search "headache"
3. System recommends Dr. Ananya (Neurologist)
4. Shows in-network providers first

---

## 📝 **NOTES FOR HACKATHON**

1. **All users are pre-configured** - No registration needed
2. **Backend validates everything** - Secure authentication
3. **Multiple personas** - Show different use cases
4. **Realistic medical data** - Proper conditions and medications
5. **Smart routing** - Symptoms → Right specialist

**This is production-ready authentication suitable for hackathon demonstration!**
