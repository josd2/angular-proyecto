import { Component, inject, signal } from '@angular/core';
import { DividerModule } from 'primeng/divider';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { AuthService1 } from '../../../services/authService1';
import { Router } from '@angular/router';
import { MessageModule } from 'primeng/message';

import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { CheckboxModule } from 'primeng/checkbox';

@Component({
  selector: 'app-login-form',
  imports: [
    DividerModule, 
    ButtonModule, 
    InputTextModule,
    FormsModule,
    MessageModule,
    InputGroupAddonModule,
    InputGroupModule,
    CheckboxModule
  ],
  templateUrl: './login-form.component.html',
  styleUrl: './login-form.component.css'
})
export class LoginFormComponent {
  email: string = 'js@gmail.com';
  password: string = '123456';
  error = signal<string>('');
  loading = signal<boolean>(false);

  authService = inject(AuthService1);
  router = inject(Router);
  
  login() {
    // Validaciones básicas
    if (!this.email || !this.password) {
      this.error.set('Por favor ingresa email y contraseña');
      return;
    }

    if (!this.isValidEmail(this.email)) {
      this.error.set('Por favor ingresa un email válido');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.authService.login(this.email, this.password)
      .subscribe({
        next: (result) => {
          this.loading.set(false);
          if (result.success && result.user) {
            // Login exitoso - redirigir según el rol si es necesario
            this.router.navigate(['/salones']);
          } else {
            // Error en login - mensaje unificado
            this.error.set('Email o contraseña incorrectos');
          }
        },
        error: (error) => {
          this.loading.set(false);
          this.error.set('Email o contraseña incorrectos');
          console.error('Login error:', error);
        }
      });
  }

  // Validación simple de email
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Limpiar error cuando el usuario empiece a escribir
  clearError() {
    this.error.set('');
  }
}