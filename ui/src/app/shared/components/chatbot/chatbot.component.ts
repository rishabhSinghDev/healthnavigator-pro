import { Component, OnDestroy } from '@angular/core';
import { EventEmitter, Output } from '@angular/core';

// Minimal typings for SpeechRecognition
type SpeechRecognition = any;
type SpeechRecognitionEvent = any;

interface BotMessage {
  from: 'user' | 'bot';
  text: string;
}

@Component({
  selector: 'app-chatbot',
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.scss']
})
export class ChatbotComponent implements OnDestroy {
  @Output() specialty = new EventEmitter<string>();
  @Output() queryText = new EventEmitter<string>();

  messages: BotMessage[] = [
    { from: 'bot', text: 'Please explain the discomfort that you are facing.' }
  ];
  input = '';
  isRecording = false;
  private recognition?: SpeechRecognition;

  ngOnDestroy(): void {
    // Properly stop and dispose of speech recognition
    if (this.recognition) {
      try {
        this.recognition.stop();
        this.recognition = undefined;
      } catch (e) {
        // Already stopped
      }
    }
    this.isRecording = false;
  }

  get supported(): boolean {
    return typeof (window as any).webkitSpeechRecognition !== 'undefined' || typeof (window as any).SpeechRecognition !== 'undefined';
  }

  send() {
    const text = this.input.trim();
    if (!text) return;
    this.messages.push({ from: 'user', text });
    this.queryText.emit(text);
    const spec = this.extractSpecialty(text);
    // Always emit a specialty to trigger results (default to 'General' if no match)
    const finalSpec = spec || 'General';
    this.specialty.emit(finalSpec);
    if (spec) {
      this.messages.push({ from: 'bot', text: `Got it. Looking for ${spec} specialists near you.` });
    } else {
      this.messages.push({ from: 'bot', text: 'I will search for providers near you based on your request.' });
    }
    this.input = '';
  }

  private extractSpecialty(text: string): string | null {
    const t = text.toLowerCase();
    const map: Record<string, string> = {
      'knee': 'Orthopedics',
      'joint': 'Orthopedics',
      'bone': 'Orthopedics',
      'back': 'Orthopedics',
      'shoulder': 'Orthopedics',
      'hip': 'Orthopedics',
      'ankle': 'Orthopedics',
      'orthopedic': 'Orthopedics',
      'fracture': 'Orthopedics',
      'sprain': 'Orthopedics',
      'heart': 'Cardiology',
      'chest': 'Cardiology',
      'cardio': 'Cardiology',
      'blood pressure': 'Cardiology',
      'palpitation': 'Cardiology',
      'skin': 'Dermatology',
      'rash': 'Dermatology',
      'acne': 'Dermatology',
      'derma': 'Dermatology',
      'itch': 'Dermatology',
      'eye': 'Ophthalmology',
      'vision': 'Ophthalmology',
      'sight': 'Ophthalmology',
      'ent': 'ENT',
      'ear': 'ENT',
      'nose': 'ENT',
      'throat': 'ENT',
      'sinus': 'ENT',
      'hearing': 'ENT',
      'diabetes': 'Endocrinology',
      'thyroid': 'Endocrinology',
      'hormone': 'Endocrinology',
      'neuro': 'Neurology',
      'headache': 'Neurology',
      'migraine': 'Neurology',
      'dizzy': 'Neurology'
    };
    for (const key of Object.keys(map)) {
      if (t.includes(key)) return map[key];
    }
    return null;
  }

  startMic() {
    if (!this.supported || this.isRecording) return;
    const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    this.recognition = new SR();
    this.recognition.lang = 'en-US';
    this.recognition.continuous = false;
    this.recognition.interimResults = false;
    this.recognition.onresult = (e: SpeechRecognitionEvent) => {
      const txt = e.results[0][0].transcript as string;
      this.input = txt;
      this.send();
    };
    this.recognition.onend = () => (this.isRecording = false);
    this.recognition.onerror = () => (this.isRecording = false);
    this.recognition.start();
    this.isRecording = true;
  }
}
