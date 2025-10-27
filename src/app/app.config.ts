import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideDatabase, getDatabase } from '@angular/fire/database';
import { providePrimeNG } from 'primeng/config';
import { provideAuth,getAuth } from '@angular/fire/auth'

import Aura from '@primeuix/themes/aura';
const firebaseConfig = {
  apiKey: "AIzaSyCkZ0967fDCZ0EbcaZ6iHNgbWgRMO-uJBY",
  authDomain: "nose-c279d.firebaseapp.com",
  databaseURL: "https://nose-c279d-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "nose-c279d",
  storageBucket: "nose-c279d.firebasestorage.app",
  messagingSenderId: "569005150381",
  appId: "1:569005150381:web:207c7cb3e49d725ba27624"
};
export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideDatabase(() => getDatabase()),
    
    provideAuth(() => getAuth()),

    provideAnimationsAsync(),
    providePrimeNG({
        theme: {
            preset: Aura
        }
    })
    
  ]
};
