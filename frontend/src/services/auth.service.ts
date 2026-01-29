import { apiService } from './api.service';
import { API_ENDPOINTS } from '@/config/api.config';

export interface LoginData {
  identificador: string;
  password: string;
  recordar?: boolean;
}

export interface RegistroData {
  codigo: string;
  correo: string;
  telefono?: string;
  dpi?: string;
  numero_colegiado?: string;
  password: string;
  nombre: string;
  rol?: string;
}

export interface Usuario {
  id: number;
  codigo: string;
  correo: string;
  telefono?: string;
  dpi?: string;
  numero_colegiado?: string;
  nombre: string;
  rol: string;
  activo: boolean;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    token: string;
    usuario: Usuario;
  };
}

/**
 * Servicio de autenticación
 */
export const authService = {
  /**
   * Login
   */
  async login(data: LoginData): Promise<AuthResponse> {
    const response = await apiService.post<AuthResponse>(
      API_ENDPOINTS.AUTH.LOGIN,
      data
    );
    
    // Guardar token en localStorage
    if (response.data.success && response.data.data?.token) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('usuario', JSON.stringify(response.data.data.usuario));
    }
    
    return response.data;
  },

  /**
   * Registro
   */
  async registro(data: RegistroData): Promise<AuthResponse> {
    const response = await apiService.post<AuthResponse>(
      API_ENDPOINTS.AUTH.REGISTRO,
      data
    );
    return response.data;
  },

  /**
   * Verificar token
   */
  async verificarToken(): Promise<AuthResponse> {
    const token = localStorage.getItem('token');
    
    if (!token) {
      throw new Error('No hay token');
    }
    
    const response = await apiService.get<AuthResponse>(
      API_ENDPOINTS.AUTH.VERIFICAR
    );
    return response.data;
  },

  /**
   * Logout
   */
  async logout(): Promise<void> {
    try {
      await apiService.post(API_ENDPOINTS.AUTH.LOGOUT);
    } catch (error) {
      console.error('Error en logout:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
    }
  },

  /**
   * Obtener token del localStorage
   */
  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token');
    }
    return null;
  },

  /**
   * Obtener usuario del localStorage
   */
  getUsuario(): Usuario | null {
    if (typeof window !== 'undefined') {
      const usuario = localStorage.getItem('usuario');
      return usuario ? JSON.parse(usuario) : null;
    }
    return null;
  },

  /**
   * Verificar si está autenticado
   */
  isAuthenticated(): boolean {
    return !!this.getToken();
  }
};

export default authService;
