# Search Debug Guide - Test Intelligent Provider Search

## How to Test with Console Logging

### **Step 1: Start Backend with Logging**
```bash
cd backend
dotnet run
```

**Watch for these logs in terminal:**
```
🔍 ProvidersController.GetProviders called
   Query: 'chest pain'
   ✅ Using intelligent search with query: 'chest pain'
   Recommended specialties: Cardiology
   Total providers in system: 10
   Ranked providers: 1
   In-network: 1, Out-of-network: 0
   📊 Returning 1 providers
```

### **Step 2: Start Frontend**
```bash
cd ui
npm start
```

### **Step 3: Open Browser Console**
1. Open Chrome DevTools (F12)
2. Go to Console tab
3. Clear console

### **Step 4: Test Search**

#### **Test 1: "chest pain"**
1. Type: **chest pain**
2. Press Enter

**Expected Console Logs:**
```
🔍 Searching with: chest pain
Query param: chest pain
Specialty param: null
🌐 API Call: http://localhost:5000/api/providers?query=chest%20pain&lat=28.5355&lng=77.3910
Search query: chest pain
✅ Received providers: Array(1-2)
Total count: 1
```

**Expected Result:**
- Shows Dr. Rajesh Sharma (Cardiology)
- Maybe 1 backup doctor
- NOT all 10 doctors

#### **Test 2: "fever"**
1. Clear console
2. Type: **fever**
3. Press Enter

**Expected Console Logs:**
```
🔍 Searching with: fever
🌐 API Call: http://localhost:5000/api/providers?query=fever
```

**Backend Logs:**
```
   Query: 'fever'
   Recommended specialties: General Physician, Internal Medicine
   📊 Returning 2 providers
```

**Expected Result:**
- Dr. Suresh Verma (General Physician)
- Dr. Amit Kumar (Internal Medicine)

#### **Test 3: "headache"**
**Expected Result:**
- Dr. Ananya Reddy (Neurology)
- 1-2 doctors max

#### **Test 4: "cough"**
**Expected Result:**
- Dr. Neha Gupta (Pulmonology)
- Dr. Mohammed Ali (ENT)

#### **Test 5: "stomach pain"**
**Expected Result:**
- Dr. Vikram Singh (Gastroenterology)
- Maybe 1 backup

---

## What to Check

### **✅ Frontend Console Should Show:**
1. Search query being sent
2. API URL with encoded query
3. Number of providers received (should be 1-4, NOT 10)

### **✅ Backend Terminal Should Show:**
1. Query parameter received correctly
2. Recommended specialties found
3. Number of providers returned (should be 1-4)

### **❌ If You See All 10 Doctors:**

**Problem 1: Backend not receiving query**
```
Backend log shows:
   Query: ''  ← EMPTY!
   Specialty: 'Cardiology'
   Using specialty filter  ← WRONG!
```
**Fix:** Check if `onQueryText` is being called before `onSpecialty`

**Problem 2: Query received but not filtering**
```
Backend log shows:
   Query: 'chest pain'  ← GOOD
   Recommended specialties: Cardiology  ← GOOD
   📊 Returning 10 providers  ← BAD!
```
**Fix:** Issue in backend filtering logic

---

## Manual API Test (Bypass Frontend)

Test backend directly with curl:

```bash
# Test 1: Chest pain
curl "http://localhost:5000/api/providers?query=chest%20pain"

# Test 2: Fever
curl "http://localhost:5000/api/providers?query=fever"

# Test 3: Headache
curl "http://localhost:5000/api/providers?query=headache"
```

**Expected:** Each returns 1-4 doctors in JSON format

---

## Troubleshooting

### **Issue: Still showing all doctors**

1. **Check Browser Console:**
   - Is `Query param:` set correctly?
   - Is the API URL showing `?query=chest%20pain`?

2. **Check Backend Logs:**
   - Is it receiving the query?
   - What specialties are being recommended?
   - How many providers is it returning?

3. **Clear Browser Cache:**
   ```bash
   # Hard refresh
   Ctrl+Shift+R (Windows/Linux)
   Cmd+Shift+R (Mac)
   ```

4. **Restart Both Servers:**
   ```bash
   # Kill both
   Ctrl+C
   
   # Start backend
   cd backend && dotnet run
   
   # Start frontend (new terminal)
   cd ui && npm start
   ```

---

## Debug Checklist

- [ ] Backend running on port 5000
- [ ] Frontend running on port 4200
- [ ] Browser console open
- [ ] Backend terminal visible
- [ ] Typed exact phrase: "chest pain", "fever", etc.
- [ ] Checked console for "🔍 Searching with:"
- [ ] Checked backend for "Query: 'chest pain'"
- [ ] Verified provider count is 1-4, not 10

---

## What You Should See

### **Browser (Frontend):**
![Searching for: "chest pain"]
- Shows 1-2 doctor cards
- Each with "Book" button
- 8 appointment slots

### **Backend Terminal:**
```
🔍 ProvidersController.GetProviders called
   Query: 'chest pain'
   ✅ Using intelligent search with query: 'chest pain'
   Recommended specialties: Cardiology
   Total providers in system: 10
   Ranked providers: 1
   In-network: 1, Out-of-network: 0
   📊 Returning 1 providers
```

---

## Success Criteria

✅ **"chest pain"** → 1-2 doctors (Cardiology)
✅ **"fever"** → 2 doctors (General Physician, Internal Medicine)
✅ **"headache"** → 1-2 doctors (Neurology)
✅ **"cough"** → 2 doctors (Pulmonology, ENT)
✅ **"stomach pain"** → 1-2 doctors (Gastroenterology)

**NOT showing all 10 doctors for every search!**
