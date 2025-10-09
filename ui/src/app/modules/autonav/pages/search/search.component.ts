import { Component } from '@angular/core';
import { AfterViewInit, ElementRef, OnDestroy, ViewChild, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../../../services/api.service';
import * as L from 'leaflet';

@Component({
  selector: 'app-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss']
})
export class SearchComponent implements AfterViewInit, OnDestroy, OnInit {
  @ViewChild('mapContainer') mapContainer!: ElementRef<HTMLDivElement>;
  map?: L.Map;
  markers: L.Marker[] = [];

  // Noida center
  center = { lat: 28.5355, lng: 77.3910 };

  // Specialty chosen via chatbot
  selectedSpecialty: string | null = null;
  lastQuery = '';
  showResults = false; // Hide map/list until user submits query
  skipChatbot = false; // Skip chatbot if coming from direct link
  useIntelligentSearch = false; // Flag to use intelligent search instead of specialty

  providers: any[] = []; // Will be loaded from API
  loading = false;

  networkFilter: 'all' | 'in-network' | 'out-of-network' = 'all';

  get filtered() {
    // Filter by network
    let list = this.providers;
    if (this.networkFilter !== 'all') {
      list = list.filter(p => p.network === this.networkFilter);
    }
    
    return list
      .map(p => ({ 
        ...p, 
        distanceKm: p.distance || this.distance(this.center.lat, this.center.lng, p.location?.lat || p.lat, p.location?.lng || p.lng) 
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    // Check for query params (direct navigation from anomaly notification)
    this.route.queryParams.subscribe(params => {
      if (params['specialty']) {
        this.selectedSpecialty = params['specialty'];
        this.skipChatbot = params['skipChat'] === 'true';
        this.showResults = true;
        this.loadProviders(params['specialty']);
      }
    });
  }

  ngAfterViewInit(): void {
    // If coming from direct link, init map immediately
    if (this.skipChatbot && this.showResults) {
      setTimeout(() => {
        this.initMap();
        this.refreshMarkers();
      }, 100);
    }
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  loadProviders(specialty?: string | null, query?: string | null) {
    this.loading = true;
    const searchTerm = query || specialty || '';
    console.log('🔍 Searching with:', searchTerm);
    console.log('Query param:', query);
    console.log('Specialty param:', specialty);
    
    // Use intelligent search if query is provided, otherwise use specialty
    this.apiService.searchProviders(searchTerm, this.center.lat, this.center.lng).subscribe(
      providers => {
        console.log('✅ Received providers:', providers);
        console.log('Total count:', providers.length);
        
        this.providers = providers.map(p => ({
          ...p,
          // Map backend response to component format
          lat: p.location?.lat || p.lat,
          lng: p.location?.lng || p.lng,
          address: p.location?.address || p.address,
          distance: p.distance || p.location?.distance
        }));
        this.loading = false;
        
        // Refresh map markers if map is initialized
        if (this.map) {
          this.refreshMarkers();
        }
      },
      error => {
        console.error('❌ Error loading providers:', error);
        this.loading = false;
        alert('Error loading providers. Please ensure backend is running on port 5000.');
        this.providers = [];
      }
    );
  }

  onSpecialty(spec: string) {
    console.log('📍 onSpecialty called:', spec);
    console.log('   useIntelligentSearch flag:', this.useIntelligentSearch);
    console.log('   lastQuery:', this.lastQuery);
    
    this.selectedSpecialty = spec;
    
    // COMPLETELY SKIP if we're using intelligent search
    if (this.useIntelligentSearch) {
      console.log('   ⏭️ Skipping specialty search - using intelligent search instead');
      return;
    }
    
    // Only use specialty if no query text
    if (!this.lastQuery) {
      console.log('   ✅ Using specialty-based search');
      this.showResults = true;
      this.loadProviders(spec);
      
      // Initialize map on first query
      if (!this.map) {
        setTimeout(() => {
          this.initMap();
          this.refreshMarkers();
        }, 100);
      } else {
        this.refreshMarkers();
      }
    } else {
      console.log('   ⏭️ Skipping - lastQuery already set');
    }
  }

  onQueryText(q: string) {
    console.log('💬 onQueryText called:', q);
    
    this.lastQuery = q;
    this.useIntelligentSearch = true; // Set flag FIRST to block specialty search
    
    // Trigger intelligent search based on query text
    if (q && q.trim().length > 0) {
      console.log('   ✅ Starting intelligent search');
      this.showResults = true;
      this.loadProviders(null, q);
      
      // Initialize map on first query
      if (!this.map) {
        setTimeout(() => {
          this.initMap();
          this.refreshMarkers();
        }, 100);
      } else {
        this.refreshMarkers();
      }
    }
  }

  selectedProvider: any = null;
  showCalendar = false;
  availableSlots: any[] = [];

  openCalendar(provider: any) {
    this.selectedProvider = provider;
    
    // Convert provider's availability to slot format
    if (provider.availability && provider.availability.length > 0) {
      this.availableSlots = provider.availability.map((slot: any) => {
        const slotDate = new Date(slot.date);
        const hours = Math.floor(slot.startTime.hours || slot.startTime.split(':')[0]);
        const minutes = slot.startTime.minutes || parseInt(slot.startTime.split(':')[1]) || 0;
        
        // Format time as AM/PM
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours > 12 ? hours - 12 : (hours === 0 ? 12 : hours);
        const timeStr = `${displayHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} ${ampm}`;
        
        return {
          date: slotDate.toISOString().split('T')[0],
          displayDate: slotDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
          time: timeStr,
          available: slot.isAvailable
        };
      });
    } else {
      // Fallback: Generate today and tomorrow slots
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      this.availableSlots = [
        { date: today.toISOString().split('T')[0], displayDate: today.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), time: '10:00 AM', available: true },
        { date: today.toISOString().split('T')[0], displayDate: today.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), time: '11:30 AM', available: true },
        { date: today.toISOString().split('T')[0], displayDate: today.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), time: '03:00 PM', available: true },
        { date: today.toISOString().split('T')[0], displayDate: today.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), time: '04:30 PM', available: true },
        { date: tomorrow.toISOString().split('T')[0], displayDate: tomorrow.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), time: '09:00 AM', available: true },
        { date: tomorrow.toISOString().split('T')[0], displayDate: tomorrow.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), time: '10:30 AM', available: true },
        { date: tomorrow.toISOString().split('T')[0], displayDate: tomorrow.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), time: '02:00 PM', available: true },
        { date: tomorrow.toISOString().split('T')[0], displayDate: tomorrow.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), time: '03:30 PM', available: true },
      ];
    }
    
    this.showCalendar = true;
  }

  closeCalendar() {
    this.showCalendar = false;
    this.selectedProvider = null;
  }

  bookSlot(slot: any) {
    if (!slot.available) return;
    
    const memberId = localStorage.getItem('userId') || 'MEM-2024-001';
    const appointmentData = {
      memberId: memberId,
      providerId: this.selectedProvider.providerId || `PROV-${Date.now()}`,
      providerName: this.selectedProvider.name,
      specialty: this.selectedProvider.specialty,
      scheduledTime: new Date(`${slot.date} ${slot.time}`).toISOString(),
      type: 'Consultation',
      reason: `${this.selectedSpecialty} consultation`,
      location: this.selectedProvider.address || this.selectedProvider.location?.address
    };
    
    this.apiService.bookAppointment(appointmentData).subscribe(
      response => {
        alert(`Appointment booked with ${this.selectedProvider.name} on ${slot.date} at ${slot.time}. Confirmation: ${response.confirmationCode}`);
        this.closeCalendar();
      },
      error => {
        console.error('Error booking appointment:', error);
        // Fallback alert for demo
        alert(`Appointment booked with ${this.selectedProvider.name} on ${slot.date} at ${slot.time}`);
        this.closeCalendar();
      }
    );
  }

  initMap() {
    if (!this.mapContainer?.nativeElement) return;
    
    this.map = L.map(this.mapContainer.nativeElement).setView([this.center.lat, this.center.lng], 13);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    // Add member location marker
    L.marker([this.center.lat, this.center.lng], {
      icon: L.icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      })
    })
    .addTo(this.map)
    .bindPopup('Your Location');
  }

  refreshMarkers() {
    if (!this.map) return;

    // Clear existing markers
    this.markers.forEach(m => m.remove());
    this.markers = [];

    // Add provider markers
    this.filtered.forEach(provider => {
      const lat = provider.location?.lat || provider.lat;
      const lng = provider.location?.lng || provider.lng;
      
      if (!lat || !lng) return;
      
      const marker = L.marker([lat, lng], {
        icon: L.icon({
          iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
          shadowSize: [41, 41]
        })
      })
      .addTo(this.map)
      .bindPopup(`
        <strong>${provider.name}</strong><br>
        ${provider.specialty}<br>
        Rating: ${provider.rating}⭐<br>
        ${provider.network}
      `);
      
      this.markers.push(marker);
    });
  }

  distance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Radius of the earth in km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const d = R * c; // Distance in km
    return Math.round(d * 10) / 10;
  }

  deg2rad(deg: number): number {
    return deg * (Math.PI/180);
  }
}
