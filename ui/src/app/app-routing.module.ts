import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProviderDashboardComponent } from './pages/provider-dashboard/provider-dashboard.component';
import { DashboardComponent } from './modules/precover/pages/dashboard/dashboard.component';
import { MonitorComponent } from './modules/precover/pages/monitor/monitor.component';
import { GoalsComponent } from './modules/precover/pages/goals/goals.component';
import { ChatComponent } from './modules/precover/pages/chat/chat.component';
import { SearchComponent } from './modules/autonav/pages/search/search.component';
import { PrecertComponent } from './modules/autonav/pages/precert/precert.component';
import { LoginComponent } from './pages/login/login.component';
import { AppointmentsComponent } from './modules/precover/pages/appointments/appointments.component';
import { RecoveryPlanComponent } from './modules/precover/pages/recovery-plan/recovery-plan.component';
import { ActionItemsComponent } from './modules/precover/pages/action-items/action-items.component';
import { ProviderChatComponent } from './modules/precover/pages/provider-chat/provider-chat.component';
import { ProviderCasesComponent } from './pages/provider-cases/provider-cases.component';
import { ProviderPatientDetailsComponent } from './pages/provider-patient-details/provider-patient-details.component';
import { ProviderChatViewComponent } from './pages/provider-chat-view/provider-chat-view.component';
import { ProviderRecoveryBuilderComponent } from './pages/provider-recovery-builder/provider-recovery-builder.component';
import { ProviderIntakeComponent } from './pages/provider-intake/provider-intake.component';

const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', component: LoginComponent },
  // PreCover
  { path: 'precover', component: DashboardComponent },
  { path: 'precover/monitor', component: MonitorComponent },
  { path: 'precover/goals', component: GoalsComponent },
  { path: 'precover/chat', component: ChatComponent },
  { path: 'precover/appointments', component: AppointmentsComponent },
  { path: 'precover/recovery-plan', component: RecoveryPlanComponent },
  { path: 'precover/action-items', component: ActionItemsComponent },
  { path: 'precover/provider-chat/:appointmentId', component: ProviderChatComponent },
  // AutoNav
  { path: 'autonav/search', component: SearchComponent },
  { path: 'autonav/precert', component: PrecertComponent },
  // Provider (tools)
  { path: 'provider', component: ProviderDashboardComponent },
  { path: 'provider/intake', component: ProviderIntakeComponent },
  { path: 'provider/cases', component: ProviderCasesComponent },
  { path: 'provider/patient/:patientId', component: ProviderPatientDetailsComponent },
  { path: 'provider/chat/:patientId', component: ProviderChatViewComponent },
  { path: 'provider/recovery-builder/:patientId', component: ProviderRecoveryBuilderComponent },
  { path: '**', redirectTo: 'login' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
