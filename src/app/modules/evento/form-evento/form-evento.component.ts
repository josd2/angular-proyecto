import { Component, inject, signal, OnInit, output, input, computed, effect } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FirebaseService, PATHFireBase } from '../../../services/firebase.service';
import { v4 as uuidv4 } from 'uuid';
import { EventoModel } from '../../../models/evento.model';
import { SalonModel } from '../../../models/salon.model';
import { ButtonModule } from 'primeng/button';
import { PanelModule } from 'primeng/panel';
import { FloatLabelModule } from "primeng/floatlabel";
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TextareaModule } from 'primeng/textarea';
import { FormsModule } from '@angular/forms';
import { MessageModule } from 'primeng/message';
import { CommonModule } from '@angular/common';
import { AuthService1 } from '../../../services/authService1';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-form-evento',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    PanelModule,
    FloatLabelModule,
    InputTextModule,
    InputNumberModule,
    TextareaModule,
    MessageModule,
    FormsModule
  ],
  providers: [MessageService],
  templateUrl: './form-evento.component.html',
  styleUrl: './form-evento.component.css'
})
export class FormEventoComponent implements OnInit {
  authService = inject(AuthService1);
  salir = output<boolean>();
  data = input<EventoModel | null>(null);
  
  fb = inject(FormBuilder);
  dbFire = inject(FirebaseService);
  messageService = inject(MessageService);
  
  // Opciones para categorías
  categorias = [
    'concierto',
    'conferencia', 
    'taller',
    'fiesta',
    'exposicion',
    'deporte',
    'teatro',
    'otro'
  ];

  estados = [
    'activo',
    'cancelado', 
    'completado'
  ];

  // Lista de salones disponibles
  salones = signal<SalonModel[]>([]);
  salonesResource = this.dbFire.createResource(PATHFireBase.Salones);

  // SOLUCIÓN: No inicializar el formulario aquí, hacerlo en ngOnInit
  datosFormGroup!: FormGroup;

  constructor() {
    // Cargar los salones cuando el componente se inicializa
    effect(() => {
      const datosSalones = this.salonesResource.value()?.data;
      if (datosSalones) {
        this.salones.set(datosSalones as SalonModel[]);
      }
    });
  }

  ngOnInit() {
    // INICIALIZAR EL FORMULARIO AQUÍ CON LOS DATOS
    const eventoData = this.data();
    
    this.datosFormGroup = this.fb.group({
      name: [eventoData?.name || '', [Validators.required, Validators.minLength(3)]],
      fechaEvento: [eventoData?.fechaEvento ? new Date(eventoData.fechaEvento).toISOString().split('T')[0] : '', [Validators.required]],
      horaInicio: [eventoData?.horaInicio || '', [Validators.required]],
      horaFin: [eventoData?.horaFin || '', [Validators.required]],
      ubicacion: [eventoData?.ubicacion || '', [Validators.required]],
      capacity: [eventoData?.capacity || 0, [Validators.required, Validators.min(1)]],
      priceBoleto: [eventoData?.priceBoleto || 0, [Validators.min(0)]],
      categoria: [eventoData?.categoria || ''],
      estado: [eventoData?.estado || 'activo'],
      description: [eventoData?.description || ''],
      phone: [eventoData?.phone || ''],
      email: [eventoData?.email || '', [Validators.email]],
      salonId: [eventoData?.salonId || '', [Validators.required]]
    });

    // IMPORTANTE: Marcar como "sucio" si estamos editando
    if (eventoData) {
      // Pequeño delay para asegurar que Angular haya procesado el formulario
      setTimeout(() => {
        this.datosFormGroup.markAsDirty();
        this.datosFormGroup.markAllAsTouched();
      }, 50);
    }
  }

  error = signal<string>('');
  emailError = signal<string>('');
  loading = signal<boolean>(false);
  
  editando = computed(() => {
    return this.data()?.id ? true : false;
  });

  onSalir() {
    this.salir.emit(true);
  }

  async guardar() {
    // Marcar todos los campos como tocados
    Object.keys(this.datosFormGroup.controls).forEach(key => {
      this.datosFormGroup.get(key)?.markAsTouched();
    });

    if (this.datosFormGroup.invalid) {
      this.error.set('Corrige los errores en el formulario');
      return;
    }

    // Validar que la hora de fin sea mayor que la hora de inicio
    const horaInicio = this.datosFormGroup.get('horaInicio')?.value;
    const horaFin = this.datosFormGroup.get('horaFin')?.value;
    if (horaInicio && horaFin && horaInicio >= horaFin) {
      this.error.set('La hora de fin debe ser mayor que la hora de inicio');
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.emailError.set('');

    try {
      const formData = this.datosFormGroup.value;
      
      // Convertir la fecha string a Date
      const fechaEvento = formData.fechaEvento ? new Date(formData.fechaEvento) : new Date();
      
      // Obtener información del salón seleccionado
      const salonSeleccionado = this.salones().find(salon => salon.id === formData.salonId);
      
      const eventoData = {
        name: formData.name,
        fechaEvento: fechaEvento,
        horaInicio: formData.horaInicio,
        horaFin: formData.horaFin,
        ubicacion: formData.ubicacion,
        capacity: formData.capacity,
        priceBoleto: formData.priceBoleto,
        categoria: formData.categoria,
        estado: formData.estado,
        description: formData.description,
        phone: formData.phone,
        email: formData.email,
        agentId: this.data()?.agentId || this.authService.getCurrentUser()?.uid,
        salonId: formData.salonId,
        salonName: salonSeleccionado?.name,
        updatedAt: new Date(),
        boletosVendidos: this.data()?.boletosVendidos || 0
      };

      if (this.editando()) {
        // Modo edición
        const currentEvento = this.data();
        await this.dbFire.edit(PATHFireBase.Eventos, currentEvento?.id ?? '', eventoData);
        this.messageService.add({ 
          severity: 'success', 
          summary: 'Evento Actualizado', 
          detail: 'El evento se ha actualizado correctamente' 
        });
        this.salir.emit(true);
      } else {
        // Modo creación
        const uid = uuidv4();
        const newEvento = {
          ...eventoData,
          id: uid,
          createdAt: new Date()
        };
        await this.dbFire.add(PATHFireBase.Eventos, uid, newEvento);
        this.messageService.add({ 
          severity: 'success', 
          summary: 'Evento Creado', 
          detail: 'El evento se ha creado correctamente' 
        });
        this.salir.emit(true);
      }

    } catch (error) {
      this.error.set('Error al guardar los datos del evento');
      console.error('Error:', error);
      this.messageService.add({ 
        severity: 'error', 
        summary: 'Error', 
        detail: 'Ocurrió un error al guardar el evento' 
      });
    } finally {
      this.loading.set(false);
    }
  }

  // Métodos de validación
  hasError(field: string): boolean {
    const control = this.datosFormGroup.get(field);
    return !!(control && control.invalid && control.touched);
  }

  getErrorMessage(field: string): string {
    const control = this.datosFormGroup.get(field);
    if (!control?.errors) return '';
    
    if (control.errors['required']) return 'Este campo es obligatorio';
    if (control.errors['email']) return 'Este campo no es un email válido';
    if (control.errors['minlength']) return `Este campo debe tener un mínimo de ${control.errors['minlength'].requiredLength} caracteres`;
    if (control.errors['min']) return `El valor mínimo permitido es ${control.errors['min'].min}`;
    
    return '';
  }

  onEmailChange() {
    this.emailError.set('');
  }

  // Método para establecer la fecha mínima (hoy)
  getMinDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  // Método para obtener información del salón seleccionado
  getSalonSeleccionadoInfo(): string {
    const salonId = this.datosFormGroup.get('salonId')?.value;
    if (!salonId) return '';
    
    const salon = this.salones().find(s => s.id === salonId);
    return salon ? `${salon.name} (Capacidad: ${salon.capacity || salon.sillas} personas)` : '';
  }
}