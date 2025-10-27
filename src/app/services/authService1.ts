import { inject, Injectable, PLATFORM_ID, Inject } from "@angular/core"
import { BehaviorSubject, from, Observable, of } from "rxjs";
import { map, tap } from "rxjs/operators";
import { FirebaseService, PATHFireBase } from "./firebase.service";
import { isPlatformBrowser } from '@angular/common';

export interface User {
  uid: string;
  email: string;
  name: string;
  rol: string;
}

@Injectable({providedIn: 'root'})
export class AuthService1 {
  private userSubject = new BehaviorSubject<User | null>(null);
  public user$ = this.userSubject.asObservable();
    public logeado = false;
  
  private readonly STORAGE_KEY = 'currentUser';
  
  // Inyectar PLATFORM_ID para verificar si estamos en el navegador
  constructor(
    private firebaseService: FirebaseService,
    @Inject(PLATFORM_ID) private platformId: any
  ) {
    this.checkStoredUser();
  }
  
  
  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }
  
  
  private checkStoredUser(): void {
    if (!this.isBrowser()) {
        this.userSubject.next(null); 
        return;
    }
    
    try {
        const storedUser = localStorage.getItem(this.STORAGE_KEY);
        console.log('📦 Usuario en localStorage:', storedUser);
        
        if (storedUser) {
            const user = JSON.parse(storedUser);
            console.log('✅ Usuario recuperado:', user.name);
            this.userSubject.next(user);
        } else {
            console.log('❌ No hay usuario en localStorage');
            this.userSubject.next(null);
        }
    } catch (error) {
        console.error('💥 Error recuperando usuario:', error);
        this.clearStoredUser();
        this.userSubject.next(null); 
    }
    }
  
  private storeUser(user: User): void {
    if (!this.isBrowser()) {
      return; 
    }
    
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
    } catch (error) {
      console.error('Error storing user:', error);
    }
  }
  
 
  private clearStoredUser(): void {
    if (!this.isBrowser()) {
      return;
    }
    
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing stored user:', error);
    }
  }
  
  
  login(email: string, password: string): Observable<{ success: boolean; user?: User; error?: string }> {
    return from(
      this.firebaseService.getCollectionWhere(PATHFireBase.Usuarios, 'email', email)
    ).pipe(
      map(users => {
        // Verificar si se encontró algún usuario con ese email
        if (users.length === 0) {
          return { success: false, error: 'Usuario no encontrado' };
        }
        
        const user = users[0];
        
        // Verificar contraseña (en un caso real deberías usar hash)
        if (user.password !== password) {
          return { success: false, error: 'Contraseña incorrecta' };
        }
        
        // Crear objeto User sin la contraseña
        const userData: User = {
          uid: user.id,
          email: user.email,
          name: user.name,
          rol: user.rol
        };
        
        // Almacenar en localStorage y subject
        this.storeUser(userData);
        this.userSubject.next(userData);
        
        return { success: true, user: userData };
      })
    );
  }
  
  
  logout(): Observable<void> {
    return of(void 0).pipe(
      tap(() => {
        this.clearStoredUser();
        this.userSubject.next(null);
      })
    );
  }
  
 
  isLoggedIn(): boolean {
    return this.userSubject.value !== null;
  }
  
  
  getCurrentUser(): User | null {
    return this.userSubject.value;
  }
  
  getUserInfo(): string {
    const user = this.userSubject.value;
    if (!user) return 'No user logged in';
    
    return `Email: ${user.email}, Name: ${user.name}, Rol: ${user.rol}, UID: ${user.uid}`;
  }
 
  hasRole(role: string): boolean {
    const user = this.userSubject.value;
    return user?.rol === role;
  }
  
  getUserName(): string | null {
  return this.userSubject.value?.name || null;
  }

  getUserId(): string | null {
  return this.userSubject.value?.uid || null;
  }

  getUserEmail(): string | null {
    return this.userSubject.value?.email || null;
  }
 
  getUserRole(): string | null {
    return this.userSubject.value?.rol || null;
  }
  
  
  autoLogin(): void {
    this.checkStoredUser();
  }
}