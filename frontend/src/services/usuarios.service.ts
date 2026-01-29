import apiClient from './api.service';
import { API_ENDPOINTS } from '../config/api.config';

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
  foto?: string;
  fecha_creacion?: string;
}

export const usuariosService = {
  async getAll(params?: { activo?: boolean; rol?: string }): Promise<Usuario[]> {
    const response = await apiClient.get(API_ENDPOINTS.USUARIOS.GET_ALL, { params });
    return response.data.data;
  },

  async getById(id: number): Promise<Usuario> {
    const response = await apiClient.get(API_ENDPOINTS.USUARIOS.GET_BY_ID(id));
    return response.data.data;
  },

  async create(formData: FormData): Promise<Usuario> {
    const response = await apiClient.post(API_ENDPOINTS.USUARIOS.CREATE, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data.data;
  },

  async update(id: number, formData: FormData): Promise<Usuario> {
    const response = await apiClient.put(API_ENDPOINTS.USUARIOS.UPDATE(id), formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data.data;
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.USUARIOS.DELETE(id));
  },

  async toggleStatus(id: number, activo: boolean): Promise<void> {
    await apiClient.patch(API_ENDPOINTS.USUARIOS.TOGGLE_STATUS(id), { activo });
  },

  async changePassword(id: number, password: string): Promise<void> {
    await apiClient.patch(API_ENDPOINTS.USUARIOS.CHANGE_PASSWORD(id), { password });
  },

  async assignRole(id: number, rol: string): Promise<void> {
    await apiClient.patch(API_ENDPOINTS.USUARIOS.ASSIGN_ROLE(id), { rol });
  }
};

export default usuariosService;
