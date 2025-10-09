import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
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
  // PreCover - Protected routes for members
  { path: 'precover', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'precover/monitor', component: MonitorComponent, canActivate: [AuthGuard] },
  { path: 'precover/goals', component: GoalsComponent, canActivate: [AuthGuard] },
  { path: 'precover/chat', component: ChatComponent, canActivate: [AuthGuard] },
  { path: 'precover/appointments', component: AppointmentsComponent, canActivate: [AuthGuard] },
  { path: 'precover/recovery-plan', component: RecoveryPlanComponent, canActivate: [AuthGuard] },
  { path: 'precover/action-items', component: ActionItemsComponent, canActivate: [AuthGuard] },
  { path: 'precover/provider-chat/:appointmentId', component: ProviderChatComponent, canActivate: [AuthGuard] },
  // AutoNav - Protected routes for members
  { path: 'autonav/search', component: SearchComponent, canActivate: [AuthGuard] },
  { path: 'autonav/precert', component: PrecertComponent, canActivate: [AuthGuard] },
  // Provider (tools) - Protected routes for providers
  { path: 'provider', component: ProviderDashboardComponent, canActivate: [AuthGuard] },
  { path: 'provider/intake', component: ProviderIntakeComponent, canActivate: [AuthGuard] },
  { path: 'provider/cases', component: ProviderCasesComponent, canActivate: [AuthGuard] },
  { path: 'provider/patient/:patientId', component: ProviderPatientDetailsComponent, canActivate: [AuthGuard] },
  { path: 'provider/chat/:patientId', component: ProviderChatViewComponent, canActivate: [AuthGuard] },
  { path: 'provider/recovery-builder/:patientId', component: ProviderRecoveryBuilderComponent, canActivate: [AuthGuard] },
  { path: '**', redirectTo: 'login' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
