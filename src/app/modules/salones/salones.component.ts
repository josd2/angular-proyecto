import { Component, computed, inject, signal, effect } from '@angular/core';
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';
import { SalonModel } from '../../models/salon.model';
import { FormSalonComponent } from './form-salon/form-salon.component';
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
import { CommonModule } from '@angular/common';
import { ReservaComponent } from './reserva/reserva.component';

@Component({
  selector: 'app-salones',
  imports: [
    CommonModule,
    FormSalonComponent,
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
  templateUrl: './salones.component.html',
  styleUrl: './salones.component.css'
})
export class SalonesComponent {
  private fireDb = inject(FirebaseService);
  private path = PATHFireBase.Salones; // Asegúrate de tener este path definido
  private authService = inject(AuthService1);
  private confirmationService = inject(ConfirmationService);
  private messageService = inject(MessageService);

  error = signal<string | undefined>('');
  modal = signal<boolean>(false);
  formVisible = false;
  dialogVisible = false;
  idSelect = '';
  itemSelect = signal<SalonModel | null>(null);

  salonesResource = this.fireDb.createResource(this.path);
  
  salones = computed(() => {
    const datos = this.salonesResource.value()?.data;
    return datos as SalonModel[];
  });

  constructor() {
    effect(() => {
      this.error.set(this.salonesResource.value()?.error);
    });
  }

  onAdd(event: Event) {
    this.itemSelect.set(null);
    this.formVisible = true;
    this.dialogVisible = false;
    this.modal.set(true);
  }

  onClose() {
    this.modal.set(false);
  }

  onEliminar(event: Event, id: string) {
    this.idSelect = id;
    
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: '¿Está seguro de que desea eliminar este salón?',
      header: 'Zona de Peligro',
      icon: 'pi pi-info-circle',
      rejectLabel: 'Cancelar',
      rejectButtonProps: {
        label: 'Cancelar',
        severity: 'secondary',
        outlined: true,
      },
      acceptButtonProps: {
        label: 'Eliminar',
        severity: 'danger',
      },
      accept: async () => {
        try {
          await this.fireDb.delete(this.path, this.idSelect);
          this.messageService.add({ 
            severity: 'success', 
            summary: 'Confirmado', 
            detail: 'Salón eliminado correctamente' 
          });
        } catch (error) {
          this.messageService.add({ 
            severity: 'error', 
            summary: 'Error', 
            detail: 'Error al eliminar el salón' 
          });
        }
      },
      reject: () => {
        this.messageService.add({ 
          severity: 'warn', 
          summary: 'Cancelado', 
          detail: 'Eliminación cancelada' 
        });
      },
    });
  }

  onEditar(salon: SalonModel) {
    this.formVisible = true;
    this.dialogVisible = false;
    this.itemSelect.set(salon);
    this.modal.set(true);
  }

  confirmacion(confirm: boolean) {
    if (confirm) {
      this.fireDb.delete(this.path, this.idSelect);
    }
    this.onClose();
  }

  // Método auxiliar para obtener la imagen principal
  getMainImage(salon: SalonModel): string {
    return salon.images && salon.images.length > 0 
      ? salon.images[0] 
      : 'https://www.eventosgrandia.com.mx/wp-content/uploads/2019/06/3KmmTB7C_img1.jpeg';
  }

  // Método para calcular capacidad total si no está definida
  getCapacity(salon: SalonModel): number {
    return salon.capacity || salon.sillas;
  }

  onReservar(event: Event, id: string){
    
  }
}