import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = 'http://localhost:5000/api';
  private mockMode = false; // Backend is now running with full data flow

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    });
  }

  // Authentication
  login(username: string, password: string): Observable<any> {
    console.log('🔐 Login attempt:', { username, mockMode: this.mockMode });
    
    if (this.mockMode) {
      console.log('⚠️ Using mock mode - this should be false for backend auth');
      // Mock response for now
      if ((username === 'member123' && password === 'memberpassword') ||
          (username === 'provider123' && password === 'providerpassword')) {
        const role = username === 'member123' ? 'member' : 'provider';
        const mockResponse = {
          token: 'mock-jwt-token',
          refreshToken: 'mock-refresh-token',
          role: role,
          userId: role === 'member' ? 'MEM-2024-001' : 'PROV-001',
          name: role === 'member' ? 'Rishabh Singh' : 'Dr. Rajesh Sharma',
          expiresIn: 3600
        };
        return of(mockResponse);
      }
      return of(null);
    }
    
    console.log('✅ Calling backend API:', `${this.baseUrl}/auth/login`);
    
    return this.http.post(`${this.baseUrl}/auth/login`, { username, password })
      .pipe(
        map(response => {
          console.log('✅ Backend response:', response);
          return response;
        }),
        catchError(error => {
          console.error('❌ Backend login error:', error);
          // Don't return null - throw the error so the component can handle it
          throw error;
        })
      );
  }

  // Member APIs
  getMemberProfile(memberId: string): Observable<any> {
    if (this.mockMode) {
      return of({
        memberId: 'MEM-2024-001',
        name: 'Rishabh Singh',
        email: 'rishabh.singh@example.com',
        phone: '+91-9876543210',
        plan: {
          planName: 'Premium Health Plus',
          coverage: '$500,000 Annual Maximum',
          deductible: '$1,500 / $3,000 Family'
        },
        medicalHistory: [
          'Hypertension (diagnosed 2020)',
          'Type 2 Diabetes (managed)',
          'Previous knee injury (2019)',
          'Seasonal allergies'
        ],
        vitalThresholds: {
          hrMax: 105,
          bpSysMax: 140,
          bpDiaMax: 90,
          spo2Min: 94
        }
      });
    }
    
    return this.http.get(`${this.baseUrl}/members/${memberId}`, { headers: this.getHeaders() });
  }

  getCurrentVitals(memberId: string): Observable<any> {
    if (this.mockMode) {
      // Simulate vitals with occasional anomalies
      const isAnomaly = Math.random() > 0.8;
      return of({
        timestamp: new Date(),
        hr: isAnomaly ? 110 : 72 + Math.floor(Math.random() * 10),
        spo2: 97 + Math.floor(Math.random() * 2),
        bpSys: isAnomaly ? 145 : 118 + Math.floor(Math.random() * 10),
        bpDia: 76 + Math.floor(Math.random() * 8),
        temperature: 98.6
      });
    }
    
    return this.http.get(`${this.baseUrl}/members/${memberId}/vitals/current`, { headers: this.getHeaders() });
  }

  reportAnomaly(memberId: string, anomalyType: string, value: number): Observable<any> {
    if (this.mockMode) {
      return of({
        anomalyId: `ANOM-${Date.now()}`,
        aiCallInitiated: false,
        requiresAction: true
      });
    }
    
    return this.http.post(
      `${this.baseUrl}/members/${memberId}/vitals/anomaly`,
      { type: anomalyType, value, timestamp: new Date() },
      { headers: this.getHeaders() }
    );
  }

  // AI Voice Call APIs
  initiateAICall(memberId: string, anomalyType: string): Observable<any> {
    if (this.mockMode) {
      return of({
        callId: `CALL-${Date.now()}`,
        status: 'initiated',
        estimatedDuration: 180 // 3 minutes
      });
    }
    
    return this.http.post(
      `${this.baseUrl}/ai/voice-call`,
      { memberId, anomalyType, currentVitals: {} },
      { headers: this.getHeaders() }
    );
  }

  getAICallStatus(callId: string): Observable<any> {
    if (this.mockMode) {
      // Simulate call completion after some time
      return of({
        status: 'completed',
        transcript: [
          { speaker: 'AI', text: 'Hello, I noticed your heart rate is elevated. Are you currently exercising?' },
          { speaker: 'User', text: 'No, I\'m just sitting at my desk.' },
          { speaker: 'AI', text: 'Are you experiencing any chest pain or discomfort?' },
          { speaker: 'User', text: 'Yes, I feel some tightness in my chest.' },
          { speaker: 'AI', text: 'Based on your symptoms, I recommend seeing a cardiologist. Would you like me to book an appointment?' },
          { speaker: 'User', text: 'Yes, please.' }
        ],
        summary: {
          symptomsIdentified: ['chest tightness', 'elevated heart rate at rest'],
          recommendedSpecialty: 'Cardiology',
          severityScore: 7,
          requiresImmediate: false
        },
        suggestedProviders: [
          {
            providerId: 'PROV-001',
            name: 'Dr. Rajesh Sharma',
            specialty: 'Cardiology',
            rating: 4.8,
            nextAvailable: new Date(Date.now() + 86400000) // Tomorrow
          }
        ]
      });
    }
    
    return this.http.get(`${this.baseUrl}/ai/voice-call/${callId}/status`, { headers: this.getHeaders() });
  }

  // Provider APIs
  // Intelligent search based on symptoms/query
  searchProviders(query: string, lat?: number, lng?: number): Observable<any[]> {
    let params = `query=${encodeURIComponent(query)}`;
    if (lat !== undefined && lng !== undefined) {
      params += `&lat=${lat}&lng=${lng}`;
    }
    
    const url = `${this.baseUrl}/providers?${params}`;
    console.log('🌐 API Call:', url);
    console.log('Search query:', query);
    
    return this.http.get<any[]>(url, { headers: this.getHeaders() });
  }

  getProviders(specialty?: string, lat?: number, lng?: number): Observable<any[]> {
    if (this.mockMode) {
      const providers = [
        {
          providerId: 'PROV-001',
          name: 'Dr. Rajesh Sharma',
          specialty: 'Cardiology',
          location: { lat: 28.5355, lng: 77.3910, address: 'Apollo Hospital, Sector 26, Noida' },
          rating: 4.8,
          network: 'in-network',
          distance: 2.5
        },
        {
          providerId: 'PROV-002',
          name: 'Dr. Priya Patel',
          specialty: 'Orthopedics',
          location: { lat: 28.5400, lng: 77.3950, address: 'Max Hospital, Sector 19, Noida' },
          rating: 4.6,
          network: 'in-network',
          distance: 3.2
        },
        {
          providerId: 'PROV-003',
          name: 'Dr. Amit Kumar',
          specialty: 'Internal Medicine',
          location: { lat: 28.5300, lng: 77.3850, address: 'Fortis Hospital, Sector 62, Noida' },
          rating: 4.7,
          network: 'in-network',
          distance: 4.1
        }
      ];
      
      if (specialty) {
        return of(providers.filter(p => p.specialty === specialty));
      }
      return of(providers);
    }
    
    let url = `${this.baseUrl}/providers`;
    const params = new URLSearchParams();
    if (specialty) params.append('specialty', specialty);
    if (lat) params.append('lat', lat.toString());
    if (lng) params.append('lng', lng.toString());
    
    if (params.toString()) {
      url += `?${params.toString()}`;
    }
    
    return this.http.get<any[]>(url, { headers: this.getHeaders() });
  }

  // Appointment APIs
  bookAppointment(appointmentData: any): Observable<any> {
    if (this.mockMode) {
      return of({
        appointmentId: `APT-${Date.now()}`,
        ...appointmentData,
        status: 'confirmed',
        confirmationCode: `CONF-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
      });
    }
    
    return this.http.post(
      `${this.baseUrl}/appointments`,
      appointmentData,
      { headers: this.getHeaders() }
    );
  }

  getAppointments(memberId: string): Observable<any[]> {
    if (this.mockMode) {
      return of([
        {
          id: 'APT-001',
          patientName: 'Rishabh Singh',
          time: '10:00 AM',
          type: 'Follow-up',
          status: 'upcoming',
          date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
          provider: 'Dr. Priya Patel',
          specialty: 'Orthopedics',
          location: 'Max Hospital, Sector 19, Noida'
        }
      ]);
    }
    
    return this.http.get<any[]>(
      `${this.baseUrl}/members/${memberId}/appointments`,
      { headers: this.getHeaders() }
    );
  }

  // Pre-certification APIs
  generatePreCert(appointmentId: string, clinicalNotes: string): Observable<any> {
    if (this.mockMode) {
      return of({
        preCertId: `PRECERT-${Date.now()}`,
        appointmentId,
        memberInfo: {
          name: 'Rishabh Singh',
          memberId: 'MEM-2024-001',
          planName: 'Premium Health Plus'
        },
        providerInfo: {
          name: 'Dr. Rajesh Sharma',
          npi: '1234567890',
          specialty: 'Cardiology'
        },
        diagnosisCodes: [
          { code: 'I10', description: 'Essential (primary) hypertension' },
          { code: 'R07.9', description: 'Chest pain, unspecified' }
        ],
        procedureCodes: [
          { code: '99214', description: 'Office visit, moderate complexity' },
          { code: '93000', description: 'Electrocardiogram' }
        ],
        status: 'draft'
      });
    }
    
    return this.http.post(
      `${this.baseUrl}/precert/generate`,
      { appointmentId, clinicalNotes },
      { headers: this.getHeaders() }
    );
  }

  // Recovery Plan APIs
  getRecoveryPlan(memberId: string): Observable<any> {
    if (this.mockMode) {
      return of({
        planId: 'PLAN-001',
        title: 'Knee Rehabilitation Program',
        startDate: new Date(Date.now() - 14 * 86400000),
        durationWeeks: 16,
        overallProgress: 45,
        milestones: [
          {
            id: 'M1',
            title: 'Immediate Post-Op Recovery',
            status: 'completed',
            progress: 100
          },
          {
            id: 'M2',
            title: 'Early Rehabilitation',
            status: 'in-progress',
            progress: 65
          }
        ],
        actionItems: [
          {
            id: 'A1',
            title: 'Take prescribed pain medication',
            category: 'medication',
            dueDate: new Date(),
            completed: false,
            priority: 'high'
          }
        ]
      });
    }
    
    return this.http.get(
      `${this.baseUrl}/members/${memberId}/recovery-plan`,
      { headers: this.getHeaders() }
    );
  }

  updateActionItem(memberId: string, itemId: string, completed: boolean): Observable<any> {
    if (this.mockMode) {
      return of({ success: true, itemId, completed });
    }
    
    return this.http.put(
      `${this.baseUrl}/members/${memberId}/action-items/${itemId}`,
      { completed },
      { headers: this.getHeaders() }
    );
  }

  // Provider APIs
  getProviderAppointments(providerId: string): Observable<any[]> {
    if (this.mockMode) {
      return of([
        {
          id: 'APT-001',
          patientName: 'Rishabh Singh',
          time: '10:00 AM',
          type: 'Follow-up',
          status: 'upcoming',
          date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
          reason: 'Knee pain follow-up',
          severityScore: 7
        },
        {
          id: 'APT-002',
          patientName: 'Priya Sharma',
          time: '11:30 AM',
          type: 'Initial Consultation',
          status: 'upcoming',
          date: new Date(Date.now() + 86400000).toISOString().split('T')[0]
        }
      ]);
    }
    
    return this.http.get<any[]>(
      `${this.baseUrl}/providers/${providerId}/appointments`,
      { headers: this.getHeaders() }
    );
  }

  // Patient details API (for providers)
  getPatientDetails(patientId: string): Observable<any> {
    return this.http.get(
      `${this.baseUrl}/members/patient/${patientId}`,
      { headers: this.getHeaders() }
    );
  }

  // Pre-certifications for a member
  getMemberPreCerts(memberId: string): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.baseUrl}/precert/member/${memberId}`,
      { headers: this.getHeaders() }
    );
  }

  // Pre-certification APIs
  getPreCertDataFromAppointment(appointmentId: string): Observable<any> {
    if (this.mockMode) {
      return of({
        preCertId: `PRECERT-${Date.now()}`,
        appointmentId,
        patient: {
          memberId: 'MEM-2024-001',
          name: 'Rishabh Singh',
          dateOfBirth: '1985-03-15',
          gender: 'Male',
          phone: '+91-9876543210',
          email: 'rishabh.singh@example.com',
          planName: 'Premium Health Plus',
          planId: 'PLAN-PREMIUM-001',
          medicalHistory: [
            'Hypertension (diagnosed 2020)',
            'Type 2 Diabetes (managed)',
            'Previous knee injury (2019)'
          ],
          currentMedications: [
            'Lisinopril - 10mg Once daily',
            'Metformin - 500mg Twice daily'
          ]
        },
        provider: {
          providerId: 'PROV-002',
          name: 'Dr. Priya Patel',
          npi: '1234567890',
          specialty: 'Orthopedics',
          network: 'in-network',
          address: 'Max Hospital, Sector 19, Noida',
          phone: '(555) 123-4567'
        },
        service: {
          serviceDate: new Date(Date.now() + 86400000).toISOString(),
          appointmentType: 'Follow-up',
          reason: 'Knee pain follow-up',
          diagnosisCodes: [
            { code: 'M25.561', description: 'Pain in right knee', isPrimary: true },
            { code: 'I10', description: 'Essential (primary) hypertension', isPrimary: false }
          ],
          procedureCodes: [
            { code: '99213', description: 'Office/outpatient visit, established patient, low complexity', quantity: 1 },
            { code: '97110', description: 'Therapeutic exercises', quantity: 1 }
          ],
          clinicalNotes: 'Patient scheduled for Follow-up - Knee pain follow-up',
          clinicalJustification: 'Patient presents for Follow-up appointment.\nChief Complaint: Knee pain follow-up\n\nRelevant Medical History:\n- Hypertension (diagnosed 2020)\n- Type 2 Diabetes (managed)\n- Previous knee injury (2019)'
        },
        status: 'draft',
        createdDate: new Date()
      });
    }
    
    return this.http.get(
      `${this.baseUrl}/precert/appointment/${appointmentId}`,
      { headers: this.getHeaders() }
    );
  }

  submitPreCert(preCertData: any): Observable<any> {
    if (this.mockMode) {
      return of({
        preCertId: preCertData.preCertId || `PRECERT-${Date.now()}`,
        status: 'submitted',
        submissionDate: new Date(),
        estimatedReviewTime: '24-48 hours',
        trackingNumber: `TRK-${Math.random().toString(36).substr(2, 10).toUpperCase()}`
      });
    }
    
    return this.http.post(
      `${this.baseUrl}/precert/submit`,
      preCertData,
      { headers: this.getHeaders() }
    );
  }

  // Clinical Notes APIs
  saveClinicalNotes(notes: any): Observable<any> {
    return this.http.post(
      `${this.baseUrl}/clinicalnotes`,
      notes,
      { headers: this.getHeaders() }
    );
  }

  getClinicalNotesByAppointment(appointmentId: string): Observable<any> {
    return this.http.get(
      `${this.baseUrl}/clinicalnotes/appointment/${appointmentId}`,
      { headers: this.getHeaders() }
    );
  }

  getClinicalNotesByPatient(memberId: string): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.baseUrl}/clinicalnotes/patient/${memberId}`,
      { headers: this.getHeaders() }
    );
  }
}
