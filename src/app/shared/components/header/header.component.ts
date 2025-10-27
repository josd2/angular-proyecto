import { Component, inject } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { AuthService1 } from '../../../services/authService1';
import { Router } from '@angular/router';
import { MenubarModule } from 'primeng/menubar';
import { AvatarModule } from 'primeng/avatar';

@Component({
  selector: 'app-header',
  imports: [
    ButtonModule,
    MenubarModule,
    AvatarModule
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {
  menuItems: any[] = [];
  authService = inject(AuthService1);
  router = inject(Router);
  logout(){
    this.authService.logout().subscribe({
      next: () => {
        console.log('Logout exitoso');
        this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error('Error en logout:', error);
        this.router.navigate(['/login']);
      }
    });
  }
}
