import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { PatientPortalComponent } from './pages/patient-portal/patient-portal.component';
import { ProviderDashboardComponent } from './pages/provider-dashboard/provider-dashboard.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatBadgeModule } from '@angular/material/badge';
import { MatMenuModule } from '@angular/material/menu';
import { AppShellComponent } from './components/app-shell/app-shell.component';
import { DashboardComponent } from './modules/precover/pages/dashboard/dashboard.component';
import { MonitorComponent } from './modules/precover/pages/monitor/monitor.component';
import { GoalsComponent } from './modules/precover/pages/goals/goals.component';
import { ChatComponent } from './modules/precover/pages/chat/chat.component';
import { SearchComponent } from './modules/autonav/pages/search/search.component';
import { PrecertComponent } from './modules/autonav/pages/precert/precert.component';
import { ChatbotComponent } from './shared/components/chatbot/chatbot.component';
import { LoginComponent } from './pages/login/login.component';
import { AppointmentsComponent, PreCertDialogComponent } from './modules/precover/pages/appointments/appointments.component';
import { RecoveryPlanComponent } from './modules/precover/pages/recovery-plan/recovery-plan.component';
import { ActionItemsComponent } from './modules/precover/pages/action-items/action-items.component';
import { ProviderChatComponent } from './modules/precover/pages/provider-chat/provider-chat.component';
import { ProviderCasesComponent } from './pages/provider-cases/provider-cases.component';
import { ProviderPatientDetailsComponent } from './pages/provider-patient-details/provider-patient-details.component';
import { ProviderChatViewComponent } from './pages/provider-chat-view/provider-chat-view.component';
import { ProviderRecoveryBuilderComponent } from './pages/provider-recovery-builder/provider-recovery-builder.component';
import { ProviderIntakeComponent } from './pages/provider-intake/provider-intake.component';
import { ClinicalNotesDialogComponent } from './pages/clinical-notes-dialog/clinical-notes-dialog.component';
import { BookingSuccessComponent } from './components/booking-success/booking-success.component';
import { ApiService } from './services/api.service';

@NgModule({
  declarations: [
    AppComponent,
    PatientPortalComponent,
    ProviderDashboardComponent,
    AppShellComponent,
    DashboardComponent,
    MonitorComponent,
    GoalsComponent,
    ChatComponent,
    SearchComponent,
    PrecertComponent,
    ChatbotComponent,
    LoginComponent,
    AppointmentsComponent,
    PreCertDialogComponent,
    RecoveryPlanComponent,
    ActionItemsComponent,
    ProviderChatComponent,
    ProviderCasesComponent,
    ProviderPatientDetailsComponent,
    ProviderChatViewComponent,
    ProviderRecoveryBuilderComponent,
    ProviderIntakeComponent,
    ClinicalNotesDialogComponent,
    BookingSuccessComponent
  ],
  imports: [
    BrowserModule,
    FormsModule,
    HttpClientModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatSlideToggleModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    MatListModule,
    MatCardModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatSelectModule,
    MatDialogModule,
    MatTooltipModule,
    MatBadgeModule,
    MatMenuModule
  ],
  providers: [ApiService],
  bootstrap: [AppComponent]
})
export class AppModule { }
