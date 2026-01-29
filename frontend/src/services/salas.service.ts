import apiService from './api.service';

const SALAS_API = '/salas';

export const salasService = {
  getAll: async () => {
    const response = await apiService.get(SALAS_API);
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiService.get(`${SALAS_API}/${id}`);
    return response.data.data;
  },

  create: async (data: any) => {
    const response = await apiService.post(SALAS_API, data);
    return response.data;
  },

  update: async (id: number, data: any) => {
    const response = await apiService.put(`${SALAS_API}/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await apiService.delete(`${SALAS_API}/${id}`);
    return response.data;
  },

  toggleDisponibilidad: async (id: number, disponible: boolean) => {
    const response = await apiService.patch(`${SALAS_API}/${id}/disponibilidad`, { disponible });
    return response.data;
  },

  getByTipo: async (tipo: string) => {
    const response = await apiService.get(`${SALAS_API}/tipo/${tipo}`);
    return response.data;
  },

  getDisponibles: async () => {
    const response = await apiService.get(`${SALAS_API}/disponibles`);
    return response.data;
  }
};
