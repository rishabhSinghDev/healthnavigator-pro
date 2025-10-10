import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, interval } from 'rxjs';
import { ApiService } from './api.service';

export interface CallTranscript {
  speaker: 'AI' | 'User';
  text: string;
  timestamp: Date;
}

export interface CallState {
  isActive: boolean;
  callId: string | null;
  status: 'idle' | 'connecting' | 'in-progress' | 'analyzing' | 'completed';
  transcript: CallTranscript[];
  currentQuestion: string | null;
  questionIndex: number;
  aiRecommendation: any;
}

@Injectable({
  providedIn: 'root'
})
export class VoiceCallService {
  private callState = new BehaviorSubject<CallState>({
    isActive: false,
    callId: null,
    status: 'idle',
    transcript: [],
    currentQuestion: null,
    questionIndex: 0,
    aiRecommendation: null
  });

  public callState$ = this.callState.asObservable();
  
  private speechRecognition: any;
  private speechSynthesis = window.speechSynthesis;
  private aiQuestions: string[] = [];
  private userResponses: string[] = [];
  
  constructor(private apiService: ApiService) {
    this.initializeSpeechRecognition();
  }

  private initializeSpeechRecognition() {
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (SpeechRecognition) {
      this.speechRecognition = new SpeechRecognition();
      this.speechRecognition.continuous = true;
      this.speechRecognition.interimResults = true;
      this.speechRecognition.lang = 'en-US';
      
      this.speechRecognition.onresult = (event: any) => {
        const last = event.results.length - 1;
        const transcript = event.results[last][0].transcript;
        
        if (event.results[last].isFinal) {
          this.handleUserResponse(transcript);
        }
      };
      
      this.speechRecognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
      };
    }
  }

  startCall(memberId: string, anomalyType: string): Observable<any> {
    // Update state to connecting
    this.updateCallState({
      isActive: true,
      status: 'connecting',
      transcript: []
    });

    // Initialize AI questions based on anomaly type
    this.initializeQuestions(anomalyType);

    // Initiate API call
    this.apiService.initiateAICall(memberId, anomalyType).subscribe(response => {
      this.updateCallState({
        callId: response.callId,
        status: 'in-progress'
      });
      
      // Start the conversation
      this.startConversation();
    });

    return this.callState$;
  }

  private initializeQuestions(anomalyType: string) {
    if (anomalyType === 'ElevatedHeartRate') {
      this.aiQuestions = [
        "Hello, I noticed your heart rate is elevated. Are you currently exercising or doing any physical activity?",
        "Are you experiencing any chest pain or discomfort?",
        "Do you feel short of breath?",
        "On a scale of 1 to 10, how would you rate your current discomfort?",
        "Have you taken any medication in the last 4 hours?"
      ];
    } else if (anomalyType === 'HighBloodPressure') {
      this.aiQuestions = [
        "Hello, your blood pressure reading is higher than normal. Are you experiencing any headache or dizziness?",
        "Have you taken your blood pressure medication today?",
        "Are you experiencing any vision problems or blurred vision?",
        "Have you consumed any caffeine or alcohol in the last few hours?",
        "Are you feeling stressed or anxious right now?"
      ];
    } else {
      this.aiQuestions = [
        "Hello, I'm here to help assess your current health situation. How are you feeling right now?",
        "Are you experiencing any pain or discomfort?",
        "Have you noticed any unusual symptoms recently?",
        "Are you currently taking any medications?",
        "Would you like me to help you schedule an appointment with a specialist?"
      ];
    }
  }

  private startConversation() {
    // Ask first question
    this.askNextQuestion();
  }

  private askNextQuestion() {
    const state = this.callState.value;
    
    if (state.questionIndex < this.aiQuestions.length) {
      const question = this.aiQuestions[state.questionIndex];
      
      // Add AI question to transcript
      this.addToTranscript('AI', question);
      
      // Speak the question
      this.speak(question);
      
      // Update current question
      this.updateCallState({
        currentQuestion: question
      });
      
      // Start listening for response after speaking
      setTimeout(() => {
        if (this.speechRecognition) {
          this.speechRecognition.start();
        } else {
          // Fallback to text input if speech recognition not available
          this.simulateUserResponse();
        }
      }, 2000);
    } else {
      // All questions asked, analyze responses
      this.analyzeResponses();
    }
  }

  private handleUserResponse(response: string) {
    // Stop listening
    if (this.speechRecognition) {
      this.speechRecognition.stop();
    }
    
    // Add user response to transcript
    this.addToTranscript('User', response);
    
    // Store response
    this.userResponses.push(response);
    
    // Move to next question
    this.updateCallState({
      questionIndex: this.callState.value.questionIndex + 1
    });
    
    // Ask next question after a brief pause
    setTimeout(() => {
      this.askNextQuestion();
    }, 1500);
  }

  private simulateUserResponse() {
    // Simulate user responses for demo when speech recognition not available
    const simulatedResponses = [
      "No, I'm just sitting at my desk",
      "Yes, I feel some tightness in my chest",
      "A little bit, yes",
      "About 6 or 7",
      "No, I haven't taken anything"
    ];
    
    const state = this.callState.value;
    if (state.questionIndex < simulatedResponses.length) {
      setTimeout(() => {
        this.handleUserResponse(simulatedResponses[state.questionIndex]);
      }, 2000);
    }
  }

  private analyzeResponses() {
    this.updateCallState({
      status: 'analyzing'
    });
    
    // Simulate analysis
    setTimeout(() => {
      // Determine recommendation based on responses
      const recommendation = this.generateRecommendation();
      
      // Add final AI message
      this.addToTranscript('AI', 
        `Based on your symptoms, I recommend seeing a ${recommendation.specialty} specialist. ` +
        `I've identified ${recommendation.provider} as the best match for you. ` +
        `Would you like me to book an appointment?`
      );
      
      this.speak(
        `Based on your symptoms, I recommend seeing a ${recommendation.specialty} specialist. ` +
        `I can book an appointment with ${recommendation.provider} for you.`
      );
      
      this.updateCallState({
        status: 'completed',
        aiRecommendation: recommendation
      });
    }, 2000);
  }

  private generateRecommendation() {
    // Analyze responses to determine specialty
    const responses = this.userResponses.join(' ').toLowerCase();
    
    let specialty = 'General Practice';
    let severityScore = 5;
    
    if (responses.includes('chest') || responses.includes('heart')) {
      specialty = 'Cardiology';
      severityScore = 7;
    } else if (responses.includes('knee') || responses.includes('joint')) {
      specialty = 'Orthopedics';
      severityScore = 6;
    } else if (responses.includes('blood pressure') || responses.includes('headache')) {
      specialty = 'Internal Medicine';
      severityScore = 6;
    }
    
    return {
      specialty,
      provider: specialty === 'Cardiology' ? 'Dr. Rajesh Sharma' : 
                specialty === 'Orthopedics' ? 'Dr. Priya Patel' : 'Dr. Amit Kumar',
      providerId: specialty === 'Cardiology' ? 'PROV-001' : 
                  specialty === 'Orthopedics' ? 'PROV-002' : 'PROV-003',
      severityScore,
      symptoms: this.extractSymptoms(responses),
      nextAvailable: new Date(Date.now() + 86400000) // Tomorrow
    };
  }

  private extractSymptoms(responses: string): string[] {
    const symptoms = [];
    
    if (responses.includes('chest')) symptoms.push('chest discomfort');
    if (responses.includes('breath')) symptoms.push('shortness of breath');
    if (responses.includes('pain')) symptoms.push('pain');
    if (responses.includes('dizzy') || responses.includes('dizziness')) symptoms.push('dizziness');
    if (responses.includes('headache')) symptoms.push('headache');
    
    return symptoms.length > 0 ? symptoms : ['general discomfort'];
  }

  private speak(text: string) {
    if (this.speechSynthesis) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;
      
      // Use a more natural voice if available
      const voices = this.speechSynthesis.getVoices();
      const preferredVoice = voices.find(voice => voice.name.includes('Google') || voice.name.includes('Microsoft'));
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }
      
      this.speechSynthesis.speak(utterance);
    }
  }

  private addToTranscript(speaker: 'AI' | 'User', text: string) {
    const state = this.callState.value;
    const newTranscript: CallTranscript = {
      speaker,
      text,
      timestamp: new Date()
    };
    
    this.updateCallState({
      transcript: [...state.transcript, newTranscript]
    });
  }

  private updateCallState(updates: Partial<CallState>) {
    this.callState.next({
      ...this.callState.value,
      ...updates
    });
  }

  endCall() {
    if (this.speechRecognition) {
      this.speechRecognition.stop();
    }
    
    if (this.speechSynthesis) {
      this.speechSynthesis.cancel();
    }
    
    this.updateCallState({
      isActive: false,
      status: 'idle',
      callId: null,
      transcript: [],
      currentQuestion: null,
      questionIndex: 0,
      aiRecommendation: null
    });
    
    this.userResponses = [];
  }

  bookAppointmentFromRecommendation(memberId: string): Observable<any> {
    const recommendation = this.callState.value.aiRecommendation;
    
    if (!recommendation) {
      throw new Error('No recommendation available');
    }
    
    const appointmentData = {
      memberId,
      providerId: recommendation.providerId,
      providerName: recommendation.provider,
      specialty: recommendation.specialty,
      scheduledTime: recommendation.nextAvailable,
      type: 'AI Recommended',
      reason: `AI detected: ${recommendation.symptoms.join(', ')}`,
      aiCallId: this.callState.value.callId,
      severityScore: recommendation.severityScore
    };
    
    return this.apiService.bookAppointment(appointmentData);
  }
}
