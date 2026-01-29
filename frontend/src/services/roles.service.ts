import apiClient from './api.service';
import { API_ENDPOINTS } from '../config/api.config';

export interface Rol {
  id: number;
  nombre: string;
  descripcion?: string;
  permisos?: string;
  fecha_creacion?: string;
}

export const rolesService = {
  async getAll(): Promise<Rol[]> {
    const response = await apiClient.get(API_ENDPOINTS.ROLES.GET_ALL);
    return response.data.data;
  },

  async getById(id: number): Promise<Rol> {
    const response = await apiClient.get(API_ENDPOINTS.ROLES.GET_BY_ID(id));
    return response.data.data;
  },

  async create(rol: Omit<Rol, 'id' | 'fecha_creacion'>): Promise<Rol> {
    const response = await apiClient.post(API_ENDPOINTS.ROLES.CREATE, rol);
    return response.data.data;
  },

  async update(id: number, rol: Partial<Omit<Rol, 'id' | 'fecha_creacion'>>): Promise<Rol> {
    const response = await apiClient.put(API_ENDPOINTS.ROLES.UPDATE(id), rol);
    return response.data.data;
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.ROLES.DELETE(id));
  }
};
