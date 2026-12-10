export type RolUsuario = 'admin' | 'invitado';

export interface UsuarioSesion {
  id: number;
  usuario: string;
  rol: RolUsuario;
}

export interface LoginResponse {
  success: boolean;
  token?: string;
  user?: UsuarioSesion;
  message?: string;
}

export interface VerifyResponse {
  success: boolean;
  user?: UsuarioSesion;
  message?: string;
}