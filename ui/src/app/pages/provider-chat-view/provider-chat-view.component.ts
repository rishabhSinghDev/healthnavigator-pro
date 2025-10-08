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
  selector: 'app-provider-chat-view',
  templateUrl: './provider-chat-view.component.html',
  styleUrls: ['./provider-chat-view.component.scss']
})
export class ProviderChatViewComponent implements OnInit {
  patientId: string = '';
  patientName = 'Rishabh Singh';
  newMessage = '';

  messages: ChatMessage[] = [
    {
      id: 'MSG-001',
      sender: 'provider',
      senderName: 'You',
      message: 'Hello! I reviewed your recent vitals. How are you feeling today?',
      timestamp: '2024-10-07 09:30 AM',
      read: true
    },
    {
      id: 'MSG-002',
      sender: 'member',
      senderName: 'Rishabh Singh',
      message: 'Hi Dr. Sharma, I\'m doing better. The knee pain has reduced significantly.',
      timestamp: '2024-10-07 10:15 AM',
      read: true
    },
    {
      id: 'MSG-003',
      sender: 'provider',
      senderName: 'You',
      message: 'That\'s great to hear! Are you keeping up with the physical therapy exercises?',
      timestamp: '2024-10-07 10:20 AM',
      read: true
    },
    {
      id: 'MSG-004',
      sender: 'member',
      senderName: 'Rishabh Singh',
      message: 'Yes, I\'m doing them 3 times a day as prescribed. Should I increase the intensity?',
      timestamp: '2024-10-07 11:00 AM',
      read: true
    },
    {
      id: 'MSG-005',
      sender: 'provider',
      senderName: 'You',
      message: 'Let\'s stick with the current routine for another week. I\'ll review your progress at our next appointment.',
      timestamp: '2024-10-07 11:05 AM',
      read: true
    }
  ];

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.patientId = this.route.snapshot.paramMap.get('patientId') || 'PAT-001';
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
      sender: 'provider',
      senderName: 'You',
      message: this.newMessage,
      timestamp,
      read: false
    });

    this.newMessage = '';

    // Simulate patient response after 3 seconds
    setTimeout(() => {
      this.messages.push({
        id: `MSG-${Date.now()}`,
        sender: 'member',
        senderName: this.patientName,
        message: 'Thank you, Doctor. I\'ll continue with the current plan.',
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
    }, 3000);
  }
}
