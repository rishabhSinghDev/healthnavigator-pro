import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

interface ChatMessage {
  id: string;
  sender: 'member' | 'provider';
  senderName: string;
  message: string;
  timestamp: string;
  read: boolean;
}

@Component({
  selector: 'app-provider-chat',
  templateUrl: './provider-chat.component.html',
  styleUrls: ['./provider-chat.component.scss']
})
export class ProviderChatComponent implements OnInit {
  appointmentId: string = '';
  providerName = 'Dr. Sharma';
  specialty = 'Orthopedics';
  newMessage = '';

  messages: ChatMessage[] = [
    {
      id: 'MSG-001',
      sender: 'provider',
      senderName: 'Dr. Sharma',
      message: 'Hello! I reviewed your recent vitals. How are you feeling today?',
      timestamp: '2024-10-07 09:30 AM',
      read: true
    },
    {
      id: 'MSG-002',
      sender: 'member',
      senderName: 'You',
      message: 'Hi Dr. Sharma, I\'m doing better. The knee pain has reduced significantly.',
      timestamp: '2024-10-07 10:15 AM',
      read: true
    },
    {
      id: 'MSG-003',
      sender: 'provider',
      senderName: 'Dr. Sharma',
      message: 'That\'s great to hear! Are you keeping up with the physical therapy exercises?',
      timestamp: '2024-10-07 10:20 AM',
      read: true
    },
    {
      id: 'MSG-004',
      sender: 'member',
      senderName: 'You',
      message: 'Yes, I\'m doing them 3 times a day as prescribed. Should I increase the intensity?',
      timestamp: '2024-10-07 11:00 AM',
      read: true
    },
    {
      id: 'MSG-005',
      sender: 'provider',
      senderName: 'Dr. Sharma',
      message: 'Let\'s stick with the current routine for another week. I\'ll review your progress at our next appointment.',
      timestamp: '2024-10-07 11:05 AM',
      read: true
    }
  ];

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.appointmentId = this.route.snapshot.paramMap.get('appointmentId') || 'APT-001';
  }

  sendMessage() {
    if (!this.newMessage.trim()) return;
    
    const now = new Date();
    const timestamp = now.toLocaleString('en-US', { 
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

    this.messages.push({
      id: `MSG-${Date.now()}`,
      sender: 'member',
      senderName: 'You',
      message: this.newMessage,
      timestamp,
      read: false
    });

    this.newMessage = '';

    // Simulate provider response after 2 seconds
    setTimeout(() => {
      this.messages.push({
        id: `MSG-${Date.now()}`,
        sender: 'provider',
        senderName: 'Dr. Sharma',
        message: 'Thank you for the update. I\'ll review this and get back to you shortly.',
        timestamp: new Date().toLocaleString('en-US', { 
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        }),
        read: false
      });
    }, 2000);
  }
}
