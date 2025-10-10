import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-anomaly-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="anomaly-dialog" *ngIf="show">
      <div class="dialog-overlay" (click)="onDismiss()"></div>
      <div class="dialog-content">
        <div class="dialog-header">
          <mat-icon class="warning-icon">warning</mat-icon>
          <h2>Health Alert Detected</h2>
        </div>
        
        <div class="dialog-body">
          <div class="anomaly-details">
            <p class="anomaly-message">
              We've detected an unusual pattern in your vitals:
            </p>
            <div class="vital-reading">
              <mat-icon>{{ getAnomalyIcon() }}</mat-icon>
              <div>
                <strong>{{ getAnomalyTitle() }}</strong>
                <p>{{ getAnomalyDescription() }}</p>
              </div>
            </div>
          </div>
          
          <div class="question-section">
            <p class="question">{{ getInitialQuestion() }}</p>
          </div>
        </div>
        
        <div class="dialog-actions">
          <button mat-raised-button color="primary" (click)="onNeedHelp()">
            <mat-icon>phone_in_talk</mat-icon>
            Yes, I need assistance
          </button>
          <button mat-button (click)="onImFine()">
            No, I'm fine
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .anomaly-dialog {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: fadeIn 0.3s ease-in-out;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .dialog-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      backdrop-filter: blur(5px);
    }

    .dialog-content {
      position: relative;
      background: white;
      border-radius: 16px;
      padding: 0;
      max-width: 500px;
      width: 90%;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      animation: slideUp 0.3s ease-out;
    }

    @keyframes slideUp {
      from { 
        transform: translateY(20px);
        opacity: 0;
      }
      to { 
        transform: translateY(0);
        opacity: 1;
      }
    }

    .dialog-header {
      background: linear-gradient(135deg, #fbbf24, #f59e0b);
      color: white;
      padding: 20px;
      border-radius: 16px 16px 0 0;
      display: flex;
      align-items: center;
      gap: 12px;

      .warning-icon {
        font-size: 32px;
        width: 32px;
        height: 32px;
        animation: pulse 2s infinite;
      }

      h2 {
        margin: 0;
        font-size: 24px;
        font-weight: 600;
      }
    }

    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.1); }
    }

    .dialog-body {
      padding: 24px;

      .anomaly-details {
        margin-bottom: 24px;

        .anomaly-message {
          color: #666;
          margin-bottom: 16px;
        }

        .vital-reading {
          background: #fef3c7;
          border: 1px solid #fcd34d;
          border-radius: 12px;
          padding: 16px;
          display: flex;
          gap: 12px;

          mat-icon {
            color: #f59e0b;
            font-size: 28px;
            width: 28px;
            height: 28px;
          }

          strong {
            display: block;
            color: #92400e;
            font-size: 16px;
            margin-bottom: 4px;
          }

          p {
            margin: 0;
            color: #78350f;
            font-size: 14px;
          }
        }
      }

      .question-section {
        background: #f3f4f6;
        border-radius: 12px;
        padding: 16px;

        .question {
          margin: 0;
          font-size: 16px;
          color: #333;
          font-weight: 500;
        }
      }
    }

    .dialog-actions {
      padding: 20px;
      border-top: 1px solid #e5e7eb;
      display: flex;
      gap: 12px;
      justify-content: flex-end;

      button {
        mat-icon {
          margin-right: 8px;
        }
      }
    }
  `]
})
export class AnomalyDialogComponent {
  @Input() show = false;
  @Input() anomalyType = '';
  @Input() anomalyValue = 0;
  @Output() response = new EventEmitter<boolean>();
  @Output() dismiss = new EventEmitter<void>();

  getAnomalyIcon(): string {
    if (this.anomalyType === 'ElevatedHeartRate') {
      return 'favorite';
    } else if (this.anomalyType === 'HighBloodPressure') {
      return 'bloodtype';
    }
    return 'monitor_heart';
  }

  getAnomalyTitle(): string {
    if (this.anomalyType === 'ElevatedHeartRate') {
      return `Elevated Heart Rate: ${this.anomalyValue} bpm`;
    } else if (this.anomalyType === 'HighBloodPressure') {
      return `High Blood Pressure: ${this.anomalyValue} mmHg`;
    }
    return 'Unusual Vital Pattern Detected';
  }

  getAnomalyDescription(): string {
    if (this.anomalyType === 'ElevatedHeartRate') {
      return 'Your heart rate is above your normal threshold';
    } else if (this.anomalyType === 'HighBloodPressure') {
      return 'Your blood pressure is higher than recommended';
    }
    return 'We detected an anomaly in your vital signs';
  }

  getInitialQuestion(): string {
    if (this.anomalyType === 'ElevatedHeartRate') {
      return 'Are you currently exercising or experiencing any discomfort?';
    } else if (this.anomalyType === 'HighBloodPressure') {
      return 'Are you feeling any symptoms like headache or dizziness?';
    }
    return 'Are you feeling unwell or need medical assistance?';
  }

  onNeedHelp() {
    this.response.emit(true);
  }

  onImFine() {
    this.response.emit(false);
  }

  onDismiss() {
    this.dismiss.emit();
  }
}
