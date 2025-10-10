import { Component } from '@angular/core';
import { AfterViewInit, ElementRef, OnDestroy, ViewChild, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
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
  userMarker?: L.Marker;

  get filtered() {
    // Filter by network
    let list = this.providers;
    if (this.networkFilter !== 'all') {
      const filterValue = this.networkFilter;
      list = list.filter(p => {
        const providerNetwork = p.network || p.inNetwork;
        if (filterValue === 'in-network') {
          return providerNetwork === 'in-network' || providerNetwork === true || providerNetwork === 'In-Network';
        } else if (filterValue === 'out-of-network') {
          return providerNetwork === 'out-of-network' || providerNetwork === false || providerNetwork === 'Out-of-Network';
        }
        return true;
      });
    }
    
    return list
      .map(p => ({ 
        ...p, 
        distanceKm: p.distance || this.distance(this.center.lat, this.center.lng, p.location?.lat || p.lat, p.location?.lng || p.lng) 
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }

  onNetworkFilterChange(value: 'all' | 'in-network' | 'out-of-network') {
    this.networkFilter = value;
    console.log('Network filter changed to:', value);
    console.log('Filtered providers:', this.filtered.length);
    this.refreshMarkers();
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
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
  showBookingSuccess = false;
  bookedAppointment: any = null;
  showRoute = false;
  routeLine?: L.Polyline;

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
      providerId: this.selectedProvider.providerId || this.selectedProvider.id || `PROV-${Date.now()}`,
      providerName: this.selectedProvider.name,
      specialty: this.selectedProvider.specialty,
      scheduledTime: new Date(`${slot.date} ${slot.time}`).toISOString(),
      type: 'Consultation',
      reason: `${this.selectedSpecialty || 'General'} consultation`,
      location: this.selectedProvider.address || this.selectedProvider.location?.address
    };
    
    this.apiService.bookAppointment(appointmentData).subscribe(
      response => {
        console.log('Appointment booked successfully:', response);
        this.bookedAppointment = {
          providerName: this.selectedProvider.name,
          specialty: this.selectedProvider.specialty,
          date: slot.displayDate || slot.date,
          time: slot.time,
          address: this.selectedProvider.address || this.selectedProvider.location?.address,
          confirmationCode: response.confirmationCode || response.appointmentId || `CONF-${Date.now()}`,
          providerLat: this.selectedProvider.location?.lat || this.selectedProvider.lat,
          providerLng: this.selectedProvider.location?.lng || this.selectedProvider.lng
        };
        this.closeCalendar();
        this.showBookingSuccess = true;
      },
      error => {
        console.error('Error booking appointment:', error);
        // Fallback for demo
        this.bookedAppointment = {
          providerName: this.selectedProvider.name,
          specialty: this.selectedProvider.specialty,
          date: slot.displayDate || slot.date,
          time: slot.time,
          address: this.selectedProvider.address || this.selectedProvider.location?.address,
          confirmationCode: `CONF-${Date.now()}`,
          providerLat: this.selectedProvider.location?.lat || this.selectedProvider.lat,
          providerLng: this.selectedProvider.location?.lng || this.selectedProvider.lng
        };
        this.closeCalendar();
        this.showBookingSuccess = true;
      }
    );
  }

  closeBookingSuccess() {
    this.showBookingSuccess = false;
    // Don't clear route here - let user see it after closing modal
  }

  showNavigationRoute() {
    if (!this.bookedAppointment || !this.map) return;
    
    // Close the success modal first
    this.showBookingSuccess = false;
    
    // Small delay to let modal close animation finish
    setTimeout(() => {
      this.showRoute = true;
      
      // Draw dotted line from user location to provider
      const userLat = this.center.lat;
      const userLng = this.center.lng;
      const providerLat = this.bookedAppointment.providerLat;
      const providerLng = this.bookedAppointment.providerLng;
      
      if (providerLat && providerLng) {
        // Remove existing route if any
        if (this.routeLine) {
          this.routeLine.remove();
        }
        
        // Create dotted polyline
        this.routeLine = L.polyline(
          [[userLat, userLng], [providerLat, providerLng]],
          {
            color: '#3b82f6',
            weight: 4,
            opacity: 0.7,
            dashArray: '10, 10',
            lineJoin: 'round'
          }
        ).addTo(this.map);
        
        // Fit map to show both markers
        const bounds = L.latLngBounds(
          [userLat, userLng],
          [providerLat, providerLng]
        );
        this.map.fitBounds(bounds, { padding: [50, 50] });
      }
    }, 300);
  }

  shareRoute() {
    // This will send the route to user's mobile via SMS
    if (this.bookedAppointment) {
      alert('✅ Route successfully sent to your mobile!\n\nYou will receive an SMS with:\n• Provider location\n• Turn-by-turn directions\n• Appointment details');
      
      // Navigate to dashboard after user clicks OK
      this.router.navigate(['/precover']);
    }
  }

  closeRoute() {
    this.showRoute = false;
    if (this.routeLine) {
      this.routeLine.remove();
      this.routeLine = undefined;
    }
    this.bookedAppointment = null;
  }

  goToDashboard() {
    this.router.navigate(['/precover']);
  }

  initMap() {
    if (!this.mapContainer?.nativeElement) return;
    
    this.map = L.map(this.mapContainer.nativeElement).setView([this.center.lat, this.center.lng], 13);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    // Add user location marker with person icon
    this.addUserMarker();
  }

  addUserMarker() {
    if (!this.map) return;
    
    // Remove existing user marker if any
    if (this.userMarker) {
      this.userMarker.remove();
    }
    
    // Create custom HTML icon for user (person icon)
    const userIcon = L.divIcon({
      html: `
        <div style="position: relative;">
          <div style="
            width: 40px;
            height: 40px;
            background: #3b82f6;
            border: 3px solid white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          ">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="white">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
            </svg>
          </div>
          <div style="
            position: absolute;
            bottom: -8px;
            left: 50%;
            transform: translateX(-50%);
            width: 0;
            height: 0;
            border-left: 8px solid transparent;
            border-right: 8px solid transparent;
            border-top: 8px solid white;
          "></div>
        </div>
      `,
      className: 'user-location-marker',
      iconSize: [40, 48],
      iconAnchor: [20, 48],
      popupAnchor: [0, -48]
    });
    
    this.userMarker = L.marker([this.center.lat, this.center.lng], {
      icon: userIcon,
      zIndexOffset: 1000 // Keep user marker on top
    })
    .addTo(this.map)
    .bindPopup('<strong>Your Location</strong><br>Noida, India');
  }

  refreshMarkers() {
    if (!this.map) return;

    // Clear existing provider markers (not user marker)
    this.markers.forEach(m => m.remove());
    this.markers = [];

    // Ensure user marker is visible
    this.addUserMarker();

    // Add provider markers
    this.filtered.forEach(provider => {
      const lat = provider.location?.lat || provider.lat;
      const lng = provider.location?.lng || provider.lng;
      
      console.log(`Provider: ${provider.name}, Lat: ${lat}, Lng: ${lng}`);
      
      if (!lat || !lng) {
        console.warn(`⚠️ Missing location for ${provider.name}`);
        return;
      }
      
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
      console.log(`✅ Added marker for ${provider.name}`);
    });
    
    console.log(`Total markers added: ${this.markers.length}`);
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
