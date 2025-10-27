import { Routes } from '@angular/router';
import { CrudComponent } from './core/crud/crud.component';
import { LoginFormComponent } from './core/login/login-form/login-form.component';
import { authGuard } from './core/guards/auth.guard'
import { SalonesComponent } from './modules/salones/salones.component';
import { AgenteComponent } from './modules/agente/agente.component';
import { FormSalonComponent } from './modules/salones/form-salon/form-salon.component';
import { EventoComponent } from './modules/evento/evento.component';
import { FormEventoComponent } from './modules/evento/form-evento/form-evento.component';
import { FormCrudComponent } from './core/crud/form-crud/form-crud.component';
import { RegisterComponent } from './core/login/register/register.component';

export const routes: Routes = [
  {
    component:LoginFormComponent,
    path: ''
    
  },{
    component:LoginFormComponent,
    path:'login'
  }
  ,{
    component:CrudComponent,
    path:'usuarios'
  },{
    component:SalonesComponent,
    path:'salones'
  },{
    component:AgenteComponent,
    path:'agente'/*,
    canActivate: [authGuard],
    data: { roles: ['admin', 'agent'] }*/
  },{
    component:EventoComponent,
    path:'eventos'
  },{
    component:EventoComponent,
    path:'boletos'
  },{
    component:RegisterComponent,
    path:'register'
  }
];
