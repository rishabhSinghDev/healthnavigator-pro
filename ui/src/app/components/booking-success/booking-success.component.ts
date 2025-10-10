import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-booking-success',
  templateUrl: './booking-success.component.html',
  styleUrls: ['./booking-success.component.scss']
})
export class BookingSuccessComponent {
  @Input() providerName: string = '';
  @Input() appointmentDate: string = '';
  @Input() appointmentTime: string = '';
  @Input() specialty: string = '';
  @Input() address: string = '';
  @Input() confirmationCode: string = '';
  @Output() close = new EventEmitter<void>();
  @Output() navigate = new EventEmitter<void>();

  onClose() {
    this.close.emit();
  }

  onNavigate() {
    this.navigate.emit();
  }
}
