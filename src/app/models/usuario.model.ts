export interface UsuarioModel{
  id:string,
  name:string,
  email:string
}
export interface UserModel {
  id: string;
  name: string;
  email: string;
  password: string;
  rol: 'admin' | 'agent' | 'client';
}