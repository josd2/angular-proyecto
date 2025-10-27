import { Component, computed, inject, signal, effect } from '@angular/core';
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';
import { EventoModel } from '../../models/evento.model';
import { FormEventoComponent } from './form-evento/form-evento.component';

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
import { CompraComponent } from '../compra/compra.component';

@Component({
  selector: 'app-evento',
  imports: [
    CommonModule,
    FormEventoComponent,
    CompraComponent,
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
  templateUrl: './evento.component.html',
  styleUrl: './evento.component.css'
})
export class EventoComponent {
  private fireDb = inject(FirebaseService);
  private path = PATHFireBase.Eventos;
  private authService = inject(AuthService1);
  private confirmationService = inject(ConfirmationService);
  private messageService = inject(MessageService);

  error = signal<string | undefined>('');
  modal = signal<boolean>(false);
  formVisible = false;
  compraVisible = false;
  dialogVisible = false;
  idSelect = '';
  itemSelect = signal<EventoModel | null>(null);
  eventoParaComprar = signal<EventoModel | null>(null);

  eventosResource = this.fireDb.createResource(this.path);
  
  eventos = computed(() => {
    const datos = this.eventosResource.value()?.data;
    return datos as EventoModel[];
  });

  constructor() {
    effect(() => {
      this.error.set(this.eventosResource.value()?.error);
    });
  }

  onAdd(event: Event) {
    this.itemSelect.set(null);
    this.formVisible = true;
    this.compraVisible = false;
    this.dialogVisible = false;
    this.modal.set(true);
  }

  onClose() {
    this.modal.set(false);
    this.compraVisible = false;
  }

  onEliminar(event: Event, id: string) {
    this.idSelect = id;
    
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: '¿Está seguro de que desea eliminar este evento?',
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
            detail: 'Evento eliminado correctamente' 
          });
        } catch (error) {
          this.messageService.add({ 
            severity: 'error', 
            summary: 'Error', 
            detail: 'Error al eliminar el evento' 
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

  onEditar(evento: EventoModel) {
    this.formVisible = true;
    this.compraVisible = false;
    this.dialogVisible = false;
    this.itemSelect.set(evento);
    this.modal.set(true);
  }

  // Función para comprar boletos
  onComprar(event: Event, evento: EventoModel) {
    this.eventoParaComprar.set(evento);
    this.compraVisible = true;
    this.formVisible = false;
    this.dialogVisible = false;
    this.modal.set(true);
  }

  // Función cuando se completa una compra
  onCompraExitosa() {
    this.messageService.add({ 
      severity: 'success', 
      summary: '¡Compra Exitosa!', 
      detail: 'Tu boleto ha sido reservado correctamente' 
    });
    this.onClose();
  }

  confirmacion(confirm: boolean) {
    if (confirm) {
      this.fireDb.delete(this.path, this.idSelect);
    }
    this.onClose();
  }

  // Método auxiliar para obtener la imagen principal
  getMainImage(evento: EventoModel): string {
    return evento.images && evento.images.length > 0 
      ? evento.images[0] 
      : 'https://image-tc.galaxy.tf/wijpeg-44k9z8huc15eba6sj9buo3u31/tarope1_standard.jpg?crop=100%2C0%2C1601%2C1201';
  }

  // Método para formatear la fecha del evento
  getFormattedDate(evento: EventoModel): string {
    if (!evento.fechaEvento) return 'Fecha no definida';
    
    const fecha = new Date(evento.fechaEvento);
    return fecha.toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  // Método para obtener el horario del evento
  getHorarioEvento(evento: EventoModel): string {
    const horaInicio = evento.horaInicio || '--:--';
    const horaFin = evento.horaFin || '--:--';
    return `${horaInicio} - ${horaFin}`;
  }

  // Método para obtener el precio del boleto
  getPrecioBoleto(evento: EventoModel): string {
    return evento.priceBoleto ? `$${evento.priceBoleto}` : 'Gratis';
  }

  // Método para verificar disponibilidad
  getDisponibilidad(evento: EventoModel): string {
    const capacidad = evento.capacity || 0;
    const vendidos = evento.boletosVendidos || 0;
    const disponibles = capacidad - vendidos;
    
    if (disponibles <= 0) return 'Agotado';
    if (disponibles < 10) return 'Últimos boletos';
    return `${disponibles} disponibles`;
  }

  // Método para obtener severidad según disponibilidad
  getDisponibilidadSeverity(evento: EventoModel): any {
    const capacidad = evento.capacity || 0;
    const vendidos = evento.boletosVendidos || 0;
    const disponibles = capacidad - vendidos;
    
    if (disponibles <= 0) return 'danger';
    if (disponibles < 10) return 'warn';
    return 'success';
  }

  // Método para obtener severidad del precio
  getPrecioSeverity(evento: EventoModel): any {
    return evento.priceBoleto ? 'warn' : 'success';
  }
}