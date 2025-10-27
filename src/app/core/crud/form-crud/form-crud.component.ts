import { Component, inject, signal,OnInit,output,input, computed } from '@angular/core';

import { ReactiveFormsModule,FormBuilder, FormGroup, Validators } from '@angular/forms';
import { sign } from 'crypto';
import { FirebaseService, PATHFireBase } from '../../../services/firebase.service';
import { v4 as uuidv4 } from 'uuid';
import { UserModel, UsuarioModel } from '../../../models/usuario.model';
import { ButtonModule } from 'primeng/button';
import { PanelModule } from 'primeng/panel';
import { FloatLabelModule } from "primeng/floatlabel"
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { MessageModule } from 'primeng/message'
import { ListboxModule } from 'primeng/listbox';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { SelectButtonModule } from 'primeng/selectbutton';

@Component({
  selector: 'app-form-crud',
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    PanelModule,
    FloatLabelModule,
    InputTextModule,
    MessageModule,
    FormsModule,
    ListboxModule
  ],
  templateUrl: './form-crud.component.html',
  styleUrl: './form-crud.component.css'
})
export class FormCrudComponent implements OnInit {
  salir = output<boolean>();
  data = input<UserModel|null>(null);
  fb = inject(FormBuilder);
  datosFormGroup=this.fb.group({
        name:[this.data()?this.data()?.name:'',[Validators.required,Validators.minLength(3)]],
        email:[this.data()?this.data()?.email:'',[Validators.required,Validators.email]],
        password:[this.data()?this.data()?.password:'',[Validators.required,Validators.minLength(3)]],
        rol: [this.data() ? this.data()?.rol : 'client', [Validators.required]]
    });
  ngOnInit(){
    this.datosFormGroup.setValue({
      name:this.data()?.name??'',
      email:this.data()?.email??'',
      password:this.data()?.password??'',
      rol:this.data()?.rol??'client'
    });
  }
  error = signal<string>('');
  emailError = signal<string>('');
  loading = signal<boolean>(false);
  editando = computed(()=>{
    return this.data()?.id?true:false;
  })

  onSalir(){
    this.salir.emit(true);
  }
  //editando=signal<boolean>(false);
  dbFire = inject(FirebaseService);
  enviar(){

  }
  async guardar(){
    
    Object.keys(this.datosFormGroup.controls).forEach(key=>{
      this.datosFormGroup.get(key)?.markAsTouched();
    })
    if(this.datosFormGroup.invalid){
      this.error.set('Corregir los errores');
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.emailError.set('');

    try {
      const email = this.datosFormGroup.value.email;
      const data_ = {
        name: this.datosFormGroup.value.name,
        email: email,
        password: this.datosFormGroup.value.password,
        rol: this.datosFormGroup.value.rol // Usar el rol existente o 'client' por defecto
      };

      // Verificar si el email ya existe
      const usuariosConEmail = await this.dbFire.getCollectionWhereQuery(
        PATHFireBase.Usuarios,
        'email',
        email
      );

      if (this.editando()) {
        // Modo edición
        const currentUser = this.data();
        
        // Verificar si el email fue modificado
        if (email !== currentUser?.email) {
          // Si el email cambió, verificar que no exista
          if (usuariosConEmail.length > 0) {
            this.emailError.set('El email ya está registrado por otro usuario');
            this.loading.set(false);
            return;
          }
        }

        // Actualizar usuario
        await this.dbFire.edit(PATHFireBase.Usuarios, currentUser?.id ?? '', data_);
        this.salir.emit(true);

      } else {
        // Modo creación - verificar que el email no exista
        if (usuariosConEmail.length > 0) {
          this.emailError.set('El email ya está registrado');
          this.loading.set(false);
          return;
        }

        // Crear nuevo usuario
        const uid = uuidv4();
        await this.dbFire.add(PATHFireBase.Usuarios, uid, data_);
        this.salir.emit(true);
      }

    } catch (error) {
      this.error.set('Error al guardar los datos');
      console.error('Error:', error);
    } finally {
      this.loading.set(false);
    }
  }
  /////
  hasError(field:string){
    const control = this.datosFormGroup.get(field);
    return !!(control && control.invalid && control.touched)
  }
  getErrorMessage(field:string):string{
    const control1 = this.datosFormGroup.get(field);
    if(!control1?.errors)
      return '';
    if(control1?.errors['required'])
      return 'Este campo es obligatorio';
    if(control1?.errors['email'])
      return 'Este campo no es un email valido';
    if(control1?.errors['minlength'])
      return 'Este campo debe tener un minimo de '+control1.errors['minlength'].requiredLength;
    return '';
  }

  onEmailChange() {
    this.emailError.set('');
  }

  rolesDisponibles = [
  'client',
  'agent', 
  'admin'
];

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
