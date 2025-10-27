import { Component, inject, signal, OnInit, output, input, computed } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FirebaseService, PATHFireBase } from '../../../services/firebase.service';
import { v4 as uuidv4 } from 'uuid';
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

@Component({
  selector: 'app-form-salon',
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
  templateUrl: './form-salon.component.html',
  styleUrl: './form-salon.component.css'
})
export class FormSalonComponent implements OnInit {
  authService = inject(AuthService1);
  salir = output<boolean>();
  data = input<SalonModel | null>(null);
  
  fb = inject(FormBuilder);
  dbFire = inject(FirebaseService);
  
  datosFormGroup = this.fb.group({
    name: [this.data() ? this.data()?.name : '', [Validators.required, Validators.minLength(3)]],
    address: [this.data() ? this.data()?.address : ''],
    sillas: [this.data() ? this.data()?.sillas : 0, [Validators.required, Validators.min(1)]],
    mesas: [this.data() ? this.data()?.mesas : 0, [Validators.required, Validators.min(1)]],
    capacity: [this.data() ? this.data()?.capacity : 0, [Validators.min(1)]],
    description: [this.data() ? this.data()?.description : ''],
    phone: [this.data() ? this.data()?.phone : ''],
    email: [this.data() ? this.data()?.email : '', [Validators.email]],
    pricePerHour: [this.data() ? this.data()?.pricePerHour : 0, [Validators.min(0)]]
  });

  ngOnInit() {
    this.datosFormGroup.setValue({
      name: this.data()?.name ?? '',
      address: this.data()?.address ?? '',
      sillas: this.data()?.sillas ?? 0,
      mesas: this.data()?.mesas ?? 0,
      capacity: this.data()?.capacity ?? 0,
      description: this.data()?.description ?? '',
      phone: this.data()?.phone ?? '',
      email: this.data()?.email ?? '',
      pricePerHour: this.data()?.pricePerHour ?? 0
    });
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
      this.error.set('Corregir los errores');
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.emailError.set('');

    try {
      const formData = this.datosFormGroup.value;
      const salonData = {
        name: formData.name,
        address: formData.address,
        sillas: formData.sillas,
        mesas: formData.mesas,
        capacity: formData.capacity,
        description: formData.description,
        phone: formData.phone,
        email: formData.email,
        pricePerHour: formData.pricePerHour,
        agentId: this.data()?.agentId || this.authService.getUserId(), // Deberías obtener esto del servicio de auth
        updatedAt: new Date(),
        isReservado: false
      };

      if (this.editando()) {
        // Modo edición
        const currentSalon = this.data();
        await this.dbFire.edit(PATHFireBase.Salones, currentSalon?.id ?? '', salonData);
        this.salir.emit(true);
      } else {
        // Modo creación
        const uid = uuidv4();
        const newSalon = {
          ...salonData,
          id: uid,
          createdAt: new Date(),
          isActive: true
        };
        await this.dbFire.add(PATHFireBase.Salones, uid, newSalon);
        this.salir.emit(true);
      }

    } catch (error) {
      this.error.set('Error al guardar los datos del salón');
      console.error('Error:', error);
    } finally {
      this.loading.set(false);
    }
  }

  // Métodos de validación
  hasError(field: string) {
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
}