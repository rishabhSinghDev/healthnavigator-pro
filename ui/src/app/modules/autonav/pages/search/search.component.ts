import { Component } from '@angular/core';
import { AfterViewInit, ElementRef, OnDestroy, ViewChild, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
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

  providers = [
    { name: 'Noida Knee & Joint Care', specialty: 'Orthopedics', lat: 28.579, lng: 77.356, rating: 4.7, network: 'in-network' },
    { name: 'Sector 18 Ortho Clinic', specialty: 'Orthopedics', lat: 28.570, lng: 77.325, rating: 4.5, network: 'in-network' },
    { name: 'HeartCare Noida', specialty: 'Cardiology', lat: 28.57, lng: 77.39, rating: 4.6, network: 'in-network' },
    { name: 'Sunrise Dermatology', specialty: 'Dermatology', lat: 28.54, lng: 77.40, rating: 4.4, network: 'out-of-network' },
    { name: 'Metro ENT Center', specialty: 'ENT', lat: 28.53, lng: 77.36, rating: 4.3, network: 'in-network' },
  ];

  networkFilter: 'all' | 'in-network' | 'out-of-network' = 'all';

  get filtered() {
    // Filter by specialty
    let list = (this.selectedSpecialty && this.selectedSpecialty !== 'General')
      ? this.providers.filter(p => p.specialty === this.selectedSpecialty)
      : this.providers;
    
    // Filter by network
    if (this.networkFilter !== 'all') {
      list = list.filter(p => p.network === this.networkFilter);
    }
    
    return list
      .map(p => ({ ...p, distanceKm: this.distance(this.center.lat, this.center.lng, p.lat, p.lng) }))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    // Check for query params (direct navigation from anomaly notification)
    this.route.queryParams.subscribe(params => {
      if (params['specialty']) {
        this.selectedSpecialty = params['specialty'];
        this.skipChatbot = params['skipChat'] === 'true';
        this.showResults = true;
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

  onSpecialty(spec: string) {
    this.selectedSpecialty = spec;
    this.showResults = true;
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
    { date: '2024-10-15', time: '09:00 AM', available: true },
    { date: '2024-10-15', time: '10:00 AM', available: true },
    { date: '2024-10-15', time: '11:00 AM', available: false },
    { date: '2024-10-15', time: '02:00 PM', available: true },
    { date: '2024-10-15', time: '03:00 PM', available: true },
    { date: '2024-10-16', time: '09:00 AM', available: true },
    { date: '2024-10-16', time: '10:00 AM', available: true },
    { date: '2024-10-16', time: '11:00 AM', available: true },
  ];

  book(p: any) {
    this.selectedProvider = p;
    this.showCalendar = true;
  }

  bookSlot(slot: any) {
    if (!slot.available) return;
    alert(`Appointment booked with ${this.selectedProvider.name} on ${slot.date} at ${slot.time}`);
    this.showCalendar = false;
    this.selectedProvider = null;
  }

  closeCalendar() {
    this.showCalendar = false;
    this.selectedProvider = null;
  }

  private initMap() {
    this.map = L.map(this.mapContainer.nativeElement, { zoomControl: true }).setView([this.center.lat, this.center.lng], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    // Add member location marker
    const memberIcon = L.icon({
      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });
    L.marker([this.center.lat, this.center.lng], { icon: memberIcon })
      .addTo(this.map)
      .bindPopup('<b>Your Location</b><br>Noida, Uttar Pradesh');
  }

  private refreshMarkers() {
    if (!this.map) return;
    this.markers.forEach(m => m.remove());
    this.markers = [];
    
    // Custom icon for provider locations
    const providerIcon = L.icon({
      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });
    
    this.filtered.forEach(p => {
      const m = L.marker([p.lat, p.lng], { icon: providerIcon }).addTo(this.map!);
      m.bindPopup(`<b>${p.name}</b><br>${p.specialty} • ⭐ ${p.rating}`);
      this.markers.push(m);
    });
  }

  private distance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const toRad = (v: number) => (v * Math.PI) / 180;
    const R = 6371; // km
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return +(R * c).toFixed(1);
  }
}
