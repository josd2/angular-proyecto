import { Component, computed, inject, signal, effect } from '@angular/core';
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';
import { UserModel, UsuarioModel } from '../../models/usuario.model';
import { FormCrudComponent } from "./form-crud/form-crud.component";
import { DialogComponent } from '../../shared/dialog/dialog.component';
import { ButtonModule } from 'primeng/button';
import { DataViewModule } from 'primeng/dataview';
import { Tag } from 'primeng/tag';
import { CardModule } from 'primeng/card';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmationService, MessageService } from 'primeng/api';
import { AuthService1 } from '../../services/authService1';

@Component({
  selector: 'app-crud',
  imports: [
    FormCrudComponent,
    DialogComponent,
    ButtonModule,
    DataViewModule,
    ConfirmDialogModule,
    CardModule,
    ConfirmDialog, 
    ToastModule, 
    Tag
  ],
  providers: [ConfirmationService, MessageService],
  templateUrl: './crud.component.html',
  styleUrl: './crud.component.css'
})
export class CrudComponent {
    private fireDb = inject(FirebaseService);
    private path = PATHFireBase.Usuarios;
    error = signal<string|undefined>('');
    usuariosResource = this.fireDb.createResource(this.path);
    
    usuarios = computed(()=>{
      let  datos = this.usuariosResource.value()?.data;
      return datos as UserModel[];
    });

    constructor(){
      effect(()=>{
        this.error.set(this.usuariosResource.value()?.error);
      })
    }

    confirmationService = inject(ConfirmationService);
    messageService = inject(MessageService);
    
    // Señal para el usuario actual
     authService = inject(AuthService1);

    currentUser = signal<any>(this.authService.getCurrentUser());

    onAdd(event:Event){
      this.itemSelect.set(null);
      this.formVisible = true;
      this.dialogVisible = false;
      this.modal.set(true);
    }
    
    onClose(){
      this.modal.set(false);
    }
    
    modal = signal<boolean>(false);
    idSelect='';
    
    onEliminar(event:Event ,id:string){
      this.idSelect = id;
      
      this.confirmationService.confirm({
            target: event.target as EventTarget,
            message: 'Do you want to delete this record?',
            header: 'Danger Zone',
            icon: 'pi pi-info-circle',
            rejectLabel: 'Cancel',
            rejectButtonProps: {
                label: 'Cancel',
                severity: 'secondary',
                outlined: true,
            },
            acceptButtonProps: {
                label: 'Delete',
                severity: 'danger',
            },
            accept:async () => {
                await this.fireDb.delete(this.path,this.idSelect).then(a=>{
                })
                this.messageService.add({ severity: 'info', summary: 'Confirmed', detail: 'Record deleted' });
            },
            reject: () => {
                this.messageService.add({ severity: 'error', summary: 'Rejected', detail: 'You have rejected' });
            },
        });
    }
    
    formVisible = false;
    dialogVisible = false;

    confirmacion(confirm:boolean){
      if(confirm){
        this.fireDb.delete(this.path,this.idSelect)
      }
      this.onClose();
    }

    itemSelect = signal<any>( null);
    
    onEditar(user:UserModel){
      this.formVisible = true;
      this.dialogVisible = false;
      this.itemSelect.set(user);
      this.modal.set(true);
    }
    
    // Servicio de autenticación
   
    
    // Función para los colores de roles - corregida para PrimeNG
    // Función corregida
getRoleSeverity(role: any): any {
  // Asegurarnos de que role sea un string
  const roleString = typeof role === 'string' ? role : 
                    role?.toString ? role.toString() : 'client';
  
  // Convertir a minúsculas y manejar casos
  const roleLower = roleString.toLowerCase();
  
  switch (roleLower) {
    case 'admin':
      return 'danger';
    case 'agent':
      return 'warning';
    case 'client':
      return 'success';
    default:
      return 'info'; // Para roles desconocidos o no definidos
  }
}
}