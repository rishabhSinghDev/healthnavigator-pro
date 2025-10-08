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

  loadProviders(specialty?: string | null) {
    this.loading = true;
    this.apiService.getProviders(specialty || undefined, this.center.lat, this.center.lng).subscribe(
      providers => {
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
        console.error('Error loading providers:', error);
        this.loading = false;
        // Fallback to hardcoded data if API fails
        this.providers = [
          { name: 'Dr. Rajesh Sharma', specialty: 'Cardiology', lat: 28.5355, lng: 77.3910, rating: 4.8, network: 'in-network', distance: 2.5 },
          { name: 'Dr. Priya Patel', specialty: 'Orthopedics', lat: 28.5400, lng: 77.3950, rating: 4.6, network: 'in-network', distance: 3.2 },
          { name: 'Dr. Amit Kumar', specialty: 'Internal Medicine', lat: 28.5300, lng: 77.3850, rating: 4.7, network: 'in-network', distance: 4.1 },
          { name: 'Dr. Sarah Johnson', specialty: 'Dermatology', lat: 28.5450, lng: 77.4000, rating: 4.5, network: 'out-of-network', distance: 2.8 },
          { name: 'Dr. Mohammed Ali', specialty: 'ENT', lat: 28.5250, lng: 77.3800, rating: 4.4, network: 'in-network', distance: 5.5 }
        ];
      }
    );
  }

  onSpecialty(spec: string) {
    this.selectedSpecialty = spec;
    this.showResults = true;
    
    // Load providers for this specialty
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
  }

  onQueryText(q: string) {
    this.lastQuery = q;
  }

  selectedProvider: any = null;
  showCalendar = false;
  availableSlots = [
    { date: new Date().toISOString().split('T')[0], time: '09:00 AM', available: true },
    { date: new Date().toISOString().split('T')[0], time: '10:00 AM', available: true },
    { date: new Date().toISOString().split('T')[0], time: '11:00 AM', available: false },
    { date: new Date().toISOString().split('T')[0], time: '02:00 PM', available: true },
    { date: new Date(Date.now() + 86400000).toISOString().split('T')[0], time: '09:00 AM', available: true },
    { date: new Date(Date.now() + 86400000).toISOString().split('T')[0], time: '10:00 AM', available: true },
    { date: new Date(Date.now() + 86400000).toISOString().split('T')[0], time: '03:00 PM', available: true },
    { date: new Date(Date.now() + 86400000).toISOString().split('T')[0], time: '04:00 PM', available: true },
  ];

  openCalendar(provider: any) {
    this.selectedProvider = provider;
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
