import { Component, inject, signal, input, output, ViewChild } from '@angular/core';
import { v4 as uuidv4 } from 'uuid';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { PanelModule } from 'primeng/panel';
import { CardModule } from 'primeng/card';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { EventoModel } from '../../models/evento.model';
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';
import { AuthService1 } from '../../services/authService1';
import { CompraModel } from '../../models/compra.model';
import { GenerarQrComponent } from '../generar-qr/generar-qr.component';

@Component({
  selector: 'app-compra',
  imports: [
    CommonModule,
    ButtonModule,
    PanelModule,
    CardModule,
    ConfirmDialogModule,
    ToastModule,
    DialogModule,
    GenerarQrComponent
  ],
  providers: [ConfirmationService, MessageService],
  templateUrl: './compra.component.html',
  styleUrl: './compra.component.css'
})
export class CompraComponent {
  evento = input<EventoModel | null>(null);
  salir = output<void>();
  compraExitosa = output<void>();

  @ViewChild(GenerarQrComponent) qrComponent!: GenerarQrComponent;

  private dbFire = inject(FirebaseService);
  private authService = inject(AuthService1);
  private confirmationService = inject(ConfirmationService);
  private messageService = inject(MessageService);

  loading = signal<boolean>(false);
  mostrarModalQr = signal<boolean>(false);
  compraData = signal<CompraModel | null>(null);
  qrGenerado = signal<boolean>(false);
  pasoActual = signal<'compra' | 'confirmacion' | 'qr'>('compra');

  // Función para confirmar la compra
  confirmarCompra(event: Event) {
    console.log('Botón confirmarCompra clickeado', this.evento());
    
    if (!this.evento()) {
      this.messageService.add({ 
        severity: 'error', 
        summary: 'Error', 
        detail: 'No hay evento seleccionado' 
      });
      return;
    }

    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: `¿Confirmas la compra del boleto para "${this.evento()?.name}" por $${this.evento()?.priceBoleto || 0}?`,
      header: 'Confirmar Compra',
      icon: 'pi pi-shopping-cart',
      acceptLabel: 'Sí, Comprar',
      rejectLabel: 'Cancelar',
      acceptButtonProps: {
        label: 'Sí, Comprar',
        severity: 'success',
      },
      rejectButtonProps: {
        label: 'Cancelar',
        severity: 'secondary',
        outlined: true,
      },
      accept: async () => {
        await this.realizarCompra();
      },
      reject: () => {
        this.messageService.add({ 
          severity: 'warn', 
          summary: 'Compra Cancelada', 
          detail: 'Has cancelado la compra del boleto' 
        });
      },
    });
  }

  // Función para realizar la compra en la base de datos
  // Función para realizar la compra en la base de datos
async realizarCompra() {
  if (!this.evento()) return;

  this.loading.set(true);

  try {
    const evento = this.evento()!;
    const usuario = this.authService.getCurrentUser();
    
    if (!usuario) {
      this.messageService.add({ 
        severity: 'error', 
        summary: 'Error', 
        detail: 'Debes iniciar sesión para comprar boletos' 
      });
      return;
    }

    // Crear el objeto de compra
    const compraData: CompraModel = {
      id: uuidv4(),
      userId: usuario.uid,
      eventoId: evento.id,
      eventoName: evento.name,
      precioBoleto: evento.priceBoleto || 0,
      fechaCompra: new Date(),
      estado: 'confirmada',
      codigoQr: uuidv4().substring(0, 8).toUpperCase()
    };

    // 1. Guardar la compra en Firebase
    await this.dbFire.add(PATHFireBase.Compras, compraData.id, compraData);

    // 2. Actualizar el contador de boletos vendidos en el evento
    const nuevosBoletosVendidos = (evento.boletosVendidos || 0) + 1;
    await this.dbFire.edit(PATHFireBase.Eventos, evento.id, {
      boletosVendidos: nuevosBoletosVendidos
    });

    // 3. Guardar datos de la compra y cambiar al paso del QR
    this.compraData.set(compraData);
    this.pasoActual.set('qr');
    
    // 4. EMITIR EL EVENTO SOLO CUANDO SE FINALICE, NO INMEDIATAMENTE
    // this.compraExitosa.emit(); // ← COMENTA ESTA LÍNEA

  } catch (error) {
    console.error('Error al realizar la compra:', error);
    this.messageService.add({ 
      severity: 'error', 
      summary: 'Error', 
      detail: 'Ocurrió un error al procesar tu compra. Por favor intenta nuevamente.' 
    });
  } finally {
    this.loading.set(false);
  }
}

// Finalizar y cerrar - AQUÍ SÍ EMITIR
finalizar() {
  this.compraExitosa.emit(); // ← EMITIR AL FINALIZAR
  this.salir.emit();
}

  // Generar contenido para el QR
  generarContenidoQr(): string {
    const compra = this.compraData();
    if (!compra) return '';

    const contenido = {
      compraId: compra.id,
      evento: compra.eventoName,
      eventoId: compra.eventoId,
      usuarioId: compra.userId,
      codigo: compra.codigoQr,
      fecha: compra.fechaCompra.toISOString(),
      precio: compra.precioBoleto
    };

    return JSON.stringify(contenido);
  }

  // Descargar el QR
  descargarQr() {
    if (this.qrComponent) {
      const eventoNombre = this.evento()?.name || 'boleto';
      const nombreArchivo = `boleto-${eventoNombre.replace(/\s+/g, '-').toLowerCase()}`;
      this.qrComponent.descargarQr(nombreArchivo);
    }
  }

  // Finalizar y cerrar
  

  // Volver atrás
  volverACompra() {
    this.pasoActual.set('compra');
  }

  onSalir() {
    this.salir.emit();
  }

  getPrecioFormateado(): string {
    return this.evento()?.priceBoleto ? `$${this.evento()?.priceBoleto}` : 'Gratis';
  }
  getHeader(): string {
  switch (this.pasoActual()) {
    case 'compra': return 'Comprar Boleto';
    case 'qr': return 'Boleto Generado';
    default: return 'Comprar Boleto';
  }
}
}