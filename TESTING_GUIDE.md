# HealthNavigator Pro - Complete Testing Guide

## ✅ **Current Status**

- ✅ Backend running on port 5000
- ✅ Frontend running on port 4200
- ✅ Authentication with JWT tokens
- ✅ All data from backend (no hardcoded values)
- ✅ Doctor-patient relationships
- ✅ Auth guards protecting routes

---

## 🧪 **COMPLETE TESTING CHECKLIST**

### **1. Member Login Tests**

#### **Test 1.1: Rishabh - Existing Patient with Recovery Plan**

**Login:**
- Username: `rishabh`
- Password: `member123`

**Expected Results:**
- ✅ Login successful → Redirects to `/precover`
- ✅ Dashboard shows "Good Morning/Afternoon/Evening, Rishabh"
- ✅ Health Profile Card shows:
  - Member ID: MEM-2024-001
  - Plan: Premium Health Plus
  - Coverage: $500,000 Annual Maximum
  - Deductible: $1,500 / $3,000 Family
  - Medical History: 4 items (Hypertension, Diabetes, Knee injury, Allergies)
  - Vital Thresholds: HR Max 105, BP Sys 140, BP Dia 90, SpO2 Min 94%

**Console Logs to Verify:**
```
📋 Loading member profile for: MEM-2024-001
✅ Profile received from backend: {...}
✅ Profile updated in state
```

**Navigate to Recovery Plan:**
- Click "Recovery Plan" from dashboard
- **Expected:**
  - ✅ Shows "Knee Rehabilitation Program"
  - ✅ Created by: Dr. Priya Patel (Orthopedics)
  - ✅ Progress: 45%
  - ✅ 4 Milestones displayed
  - ✅ Action items: 3 tasks

**Console Logs:**
```
📋 Loading recovery plan for: MEM-2024-001
✅ Recovery plan response: {...}
```

---

#### **Test 1.2: Priya - New Patient Without Plan**

**Login:**
- Username: `priya`
- Password: `member123`

**Expected Results:**
- ✅ Login successful → Redirects to `/precover`
- ✅ Dashboard shows "Good Morning/Afternoon/Evening, Priya"
- ✅ Health Profile shows different data:
  - Member ID: MEM-2024-002
  - Plan: Standard Health
  - Coverage: $250,000 Annual Maximum
  - Medical History: 3 items (Migraines, PCOS, Anxiety)
  - Different vital thresholds (younger patient)

**Navigate to Recovery Plan:**
- **Expected:**
  - ✅ Shows empty state
  - ✅ Message: "No recovery plan assigned yet"
  - ✅ Button: "Find a Provider"

**Console Logs:**
```
📋 Loading member profile for: MEM-2024-002
✅ Profile received from backend: {...}
📋 Loading recovery plan for: MEM-2024-002
✅ Recovery plan response: {planId: null, message: "No recovery plan..."}
```

---

#### **Test 1.3: Amit - Senior Patient Without Plan**

**Login:**
- Username: `amit`
- Password: `member123`

**Expected Results:**
- ✅ Dashboard shows senior-specific data
- ✅ Medical History: 5 items (Heart disease, Diabetes, Hypertension, Arthritis, Cataract)
- ✅ 4 medications listed
- ✅ Different vital thresholds (senior citizen)
- ✅ Recovery Plan: Empty state

---

### **2. Provider Login Tests**

#### **Test 2.1: Dr. Rajesh Sharma - Cardiologist**

**Login:**
- Username: `rajesh`
- Password: `doctor123`

**Expected Results:**
- ✅ Login successful → Redirects to `/provider`
- ✅ Dashboard shows "Welcome, Dr. Rajesh Sharma"
- ✅ Stats Card shows:
  - Patients Today: Based on appointments
  - Pending Approvals: 3
  - Active Cases: Based on appointments
  - Unread Messages: 2

**Console Logs:**
```
🔐 Attempting login with: rajesh
✅ Login response: {role: "provider", userId: "PROV-001", name: "Dr. Rajesh Sharma"}
➡️ Navigating to /provider
🔒 AuthGuard check: {userRole: "provider", url: "/provider"}
✅ Authentication valid - allowing access
👨‍⚕️ Loading provider dashboard for: PROV-001 Dr. Rajesh Sharma
✅ Provider appointments loaded: [...]
📅 Upcoming appointments: [...]
📊 Stats updated: {...}
```

**If No Appointments:**
- ✅ Shows "No appointments scheduled for today"
- ✅ Stats show: Patients Today: 0, Active Cases: 0

**Navigate to "My Cases":**
- Click "Active Cases" card or sidebar "My Cases"
- **Expected:**
  - Shows patients with appointments
  - Can click on patient to view details

---

#### **Test 2.2: Dr. Priya Patel - Orthopedics (Has Patient)**

**Login:**
- Username: `priyapatel`
- Password: `doctor123`

**Expected Results:**
- ✅ Dashboard shows "Welcome, Dr. Priya Patel"
- ✅ Shows Rishabh Singh in appointments
- ✅ Stats: Patients Today: 1+

**Navigate to Cases:**
- **Should See:** Rishabh Singh in patient list
- **Click on Rishabh:**
  - ✅ Shows full patient details
  - ✅ Medical history
  - ✅ Current vitals
  - ✅ Can view/update recovery plan

**Console Logs:**
```
👨‍⚕️ Loading provider dashboard for: PROV-002 Dr. Priya Patel
✅ Provider appointments loaded: [{patientName: "Rishabh Singh", ...}]
📅 Upcoming appointments: [{id: "APT-001", patientName: "Rishabh Singh", ...}]
```

---

#### **Test 2.3: Other Providers (No Patients Yet)**

**Try These:**
- Username: `neha` / Password: `doctor123` (Dr. Neha Gupta - Pulmonology)
- Username: `ananya` / Password: `doctor123` (Dr. Ananya Reddy - Neurology)

**Expected:**
- ✅ Login successful
- ✅ Dashboard shows their name
- ✅ No appointments → Shows empty state
- ✅ Stats: Patients Today: 0

---

### **3. Authentication & Route Guard Tests**

#### **Test 3.1: Unauthorized Access**

**Steps:**
1. Logout or open in incognito
2. Try to access: `http://localhost:4200/precover`

**Expected:**
- ✅ Redirects to `/login`
- ✅ Console: `❌ No authentication found - redirecting to login`

#### **Test 3.2: Wrong Role Access**

**Steps:**
1. Login as member (`rishabh`)
2. Try to access: `http://localhost:4200/provider`

**Expected:**
- ✅ Redirects to `/precover`
- ✅ Console: `❌ Not a provider - redirecting to member dashboard`

**Reverse:**
1. Login as provider (`rajesh`)
2. Try to access: `http://localhost:4200/precover`

**Expected:**
- ✅ Redirects to `/provider`
- ✅ Console: `❌ Not a member - redirecting to provider dashboard`

#### **Test 3.3: Invalid Credentials**

**Steps:**
1. Try login with: `wronguser` / `wrongpass`

**Expected:**
- ✅ Shows error: "Invalid username or password"
- ✅ Console: `❌ Backend login error: {status: 401}`
- ✅ Does not redirect

---

### **4. Data Flow Tests**

#### **Test 4.1: Member Profile Data**

**Login as any member** → Open browser DevTools → Network tab

**Expected API Calls:**
1. `POST /api/auth/login` → Returns token + user info
2. `GET /api/members/MEM-2024-00X` → Returns full profile
3. `GET /api/members/MEM-2024-00X/vitals/current` → Returns vitals
4. `GET /api/members/MEM-2024-00X/recovery-plan` → Returns plan or empty

**Response Format Check:**
```json
{
  "memberId": "MEM-2024-001",
  "name": "Rishabh Singh",
  "planName": "Premium Health Plus",
  "coverage": "$500,000 Annual Maximum",
  "deductible": "$1,500 / $3,000 Family",
  "medicalHistory": [...],
  "vitalThresholds": {
    "hrMax": 105,
    "bpSysMax": 140,
    "bpDiaMax": 90,
    "spo2Min": 94
  }
}
```

#### **Test 4.2: Provider Appointments Data**

**Login as provider** → Network tab

**Expected API Calls:**
1. `POST /api/auth/login` → Returns provider token
2. `GET /api/providers/PROV-00X/appointments` → Returns appointments list

**Response Format:**
```json
[
  {
    "id": "APT-001",
    "patientName": "Rishabh Singh",
    "memberId": "MEM-2024-001",
    "time": "10:00 AM",
    "type": "Follow-up",
    "status": "upcoming",
    "date": "2025-10-10",
    "reason": "Knee pain follow-up"
  }
]
```

---

### **5. End-to-End User Flows**

#### **Flow 5.1: New Patient Journey**

1. **Login** as `priya` / `member123`
2. **Dashboard** → See empty recovery plan
3. **Click** "Find a Provider"
4. **Search** "headache"
5. **Should Show** Dr. Ananya Reddy (Neurology)
6. **Click** "Book" appointment
7. **Select** date/time slot
8. **Confirm** booking
9. **Navigate** back to dashboard
10. **Should Show** new appointment in list

#### **Flow 5.2: Provider Viewing Patient**

1. **Login** as `priyapatel` / `doctor123`
2. **Dashboard** → See Rishabh Singh in appointments
3. **Click** "My Cases" or Active Cases card
4. **Click** on Rishabh Singh
5. **Should Show:**
   - Full medical history
   - Current vitals
   - Medications
   - Allergies
6. **Can View** recovery plan created by Dr. Priya
7. **Can Add** clinical notes

#### **Flow 5.3: Recovery Plan Workflow**

1. **Login** as `rishabh` / `member123`
2. **Go to** Recovery Plan
3. **See** plan created by Dr. Priya Patel
4. **Click** "View Action Items"
5. **Should Show** 3 tasks
6. **Check off** a task
7. **Should Update** in backend
8. **Provider** (`priyapatel`) can see progress

---

## 🐛 **Common Issues & Solutions**

### **Issue 1: "Cannot connect to server"**
**Solution:** Backend not running
```bash
cd backend
dotnet run
# Should see: "Server is running on: http://localhost:5000"
```

### **Issue 2: Data not updating after login**
**Solution:** Hard refresh browser
- Windows: `Ctrl+Shift+R`
- Mac: `Cmd+Shift+R`
- Or: Clear browser cache

### **Issue 3: Auth guard not working**
**Solution:** Check localStorage
- Open DevTools → Application → LocalStorage
- Should have: `token`, `userId`, `userRole`, `userName`
- If missing: Logout and login again

### **Issue 4: Provider sees wrong patients**
**Solution:** Check providerId in backend
- Only shows patients with appointments to that provider
- Currently: Rishabh → Dr. Priya Patel (PROV-002)

### **Issue 5: Recovery plan not showing**
**Solution:** Check member ID
- Only MEM-2024-001 (Rishabh) has a plan
- Others should show empty state

---

## 📊 **Data Relationships**

### **Current Setup:**

```
Members:
├── MEM-2024-001 (Rishabh)
│   ├── Has recovery plan
│   ├── Has appointment with Dr. Priya Patel
│   └── Has action items
├── MEM-2024-002 (Priya)
│   └── New patient (no plan)
└── MEM-2024-003 (Amit)
    └── New patient (no plan)

Providers:
├── PROV-001 (Dr. Rajesh Sharma - Cardiology)
├── PROV-002 (Dr. Priya Patel - Orthopedics)
│   └── Has patient: Rishabh Singh
├── PROV-003 (Dr. Amit Kumar - Internal Medicine)
├── PROV-004 (Dr. Sarah Johnson - Dermatology)
├── PROV-005 (Dr. Mohammed Ali - ENT)
├── PROV-006 (Dr. Neha Gupta - Pulmonology)
├── PROV-007 (Dr. Vikram Singh - Gastroenterology)
├── PROV-008 (Dr. Ananya Reddy - Neurology)
├── PROV-009 (Dr. Lisa Chen - Pediatrics)
└── PROV-010 (Dr. Suresh Verma - General Physician)
```

---

## ✅ **Success Criteria**

### **For Each Test:**
- [ ] No console errors
- [ ] API calls successful (200 OK)
- [ ] Data loads from backend
- [ ] UI updates correctly
- [ ] Navigation works
- [ ] Auth guards working
- [ ] Empty states shown when appropriate
- [ ] Loading states displayed

---

## 🎯 **Hackathon Demo Script**

### **Demo 1: Patient with Ongoing Care (3 min)**

1. **Login** as Rishabh
2. **Show** real-time vitals monitoring
3. **Navigate** to Recovery Plan
4. **Explain** Dr. Priya Patel created this after knee surgery
5. **Show** progress through phases
6. **Show** action items with tasks

### **Demo 2: New Patient Finding Care (2 min)**

1. **Login** as Priya (new patient)
2. **Show** empty recovery plan state
3. **Click** "Find Provider"
4. **Search** "headache"
5. **Show** intelligent specialty matching (Neurology)
6. **Book** appointment

### **Demo 3: Provider Workflow (2 min)**

1. **Login** as Dr. Priya Patel
2. **Show** dashboard with Rishabh in appointments
3. **Click** to view patient details
4. **Show** full medical history, vitals
5. **Show** recovery plan she created
6. **Explain** provider can track progress

---

**ALL DATA IS NOW REAL AND FROM BACKEND! 🎉**
