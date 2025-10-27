import { Component, inject, signal, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

import { FirebaseService, PATHFireBase } from '../../../services/firebase.service';
import { v4 as uuidv4 } from 'uuid';
import { UserModel } from '../../../models/usuario.model';
import { ButtonModule } from 'primeng/button';
import { PanelModule } from 'primeng/panel';
import { FloatLabelModule } from "primeng/floatlabel";
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { MessageModule } from 'primeng/message';
import { ListboxModule } from 'primeng/listbox';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { SelectButtonModule } from 'primeng/selectbutton';
import { CardModule } from 'primeng/card';
import { ProgressSpinnerModule } from 'primeng/progressspinner';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    PanelModule,
    FloatLabelModule,
    InputTextModule,
    MessageModule,
    FormsModule,
    ListboxModule,
    CardModule,
    ProgressSpinnerModule
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent implements OnInit {
  
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private dbFire = inject(FirebaseService);

  registerForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]],
    rol: ['client', [Validators.required]]
  }, { validators: this.passwordMatchValidator });

  error = signal<string>('');
  emailError = signal<string>('');
  loading = signal<boolean>(false);
  success = signal<boolean>(false);

  ngOnInit() {
    // Inicialización si es necesaria
  }

  // Validador personalizado para confirmar contraseña
  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  async register() {
    // Marcar todos los campos como tocados
    Object.keys(this.registerForm.controls).forEach(key => {
      this.registerForm.get(key)?.markAsTouched();
    });

    // Verificar si el formulario es válido
    if (this.registerForm.invalid) {
      if (this.registerForm.errors?.['passwordMismatch']) {
        this.error.set('Las contraseñas no coinciden');
      } else {
        this.error.set('Por favor, corrige los errores en el formulario');
      }
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.emailError.set('');

    try {
      const formValue = this.registerForm.value;
      
      // Verificar si el email ya existe
      const usuariosConEmail = await this.dbFire.getCollectionWhereQuery(
        PATHFireBase.Usuarios,
        'email',
        formValue.email
      );

      if (usuariosConEmail.length > 0) {
        this.emailError.set('El email ya está registrado');
        this.loading.set(false);
        return;
      }

      // Datos del usuario a guardar
      const userData: UserModel = {
        id: uuidv4(),
        name: formValue.name,
        email: formValue.email,
        password: formValue.password, // En un caso real, esto debería estar encriptado
        rol: 'client'
      };

      // Guardar usuario en Firebase
      await this.dbFire.add(PATHFireBase.Usuarios, userData.id, userData);
      
      // Mostrar éxito y redireccionar
      this.success.set(true);
      
      // Redireccionar después de 2 segundos para mostrar mensaje de éxito
      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 2000);

    } catch (error) {
      this.error.set('Error al registrar el usuario. Por favor, intenta nuevamente.');
      console.error('Error en registro:', error);
    } finally {
      this.loading.set(false);
    }
  }

  // Métodos de validación
  hasError(field: string): boolean {
    const control = this.registerForm.get(field);
    return !!(control && control.invalid && control.touched);
  }

  getErrorMessage(field: string): string {
    const control = this.registerForm.get(field);
    if (!control?.errors) return '';
    
    if (control.errors['required']) return 'Este campo es obligatorio';
    if (control.errors['email']) return 'Este campo no es un email válido';
    if (control.errors['minlength']) 
      return `Este campo debe tener un mínimo de ${control.errors['minlength'].requiredLength} caracteres`;
    
    return '';
  }

  onEmailChange() {
    this.emailError.set('');
  }

  // Método para redireccionar al login manualmente
  goToLogin() {
    this.router.navigate(['/login']);
  }

  // Opciones de rol (puedes ajustar según tus necesidades)
  rolesDisponibles = ['client', 'agent', 'admin'];

  getRolLabel(rol: string): string {
    switch(rol) {
      case 'admin': return 'Administrador';
      case 'agent': return 'Agente';
      case 'client': return 'Cliente';
      default: return 'Cliente';
    }
  }

  getRolIcon(rol: string): string {
    switch(rol) {
      case 'admin': return 'pi pi-user-plus';
      case 'agent': return 'pi pi-user';
      case 'client': return 'pi pi-users';
      default: return 'pi pi-user';
    }
  }
}