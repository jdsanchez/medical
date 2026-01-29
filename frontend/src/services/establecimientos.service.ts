import axios from 'axios';

const API_URL = 'http://localhost:5003/api/establecimientos';

export interface RedesSociales {
  facebook?: string;
  instagram?: string;
  twitter?: string;
  linkedin?: string;
  website?: string;
}

export interface Establecimiento {
  id: number;
  tipo: 'hospital' | 'clinica' | 'sanatorio';
  nombre: string;
  direccion: string;
  ubicacion_maps?: string;
  telefono?: string;
  celular?: string;
  whatsapp?: string;
  redes_sociales?: RedesSociales;
  logo?: string;
  fotos?: string[];
  encargado_id?: number;
  encargado_nombre?: string;
  encargado_correo?: string;
  cantidad_medicos?: number;
  estado: boolean;
  fecha_creacion: string;
  fecha_actualizacion: string;
}

export interface CreateEstablecimientoData {
  tipo: 'hospital' | 'clinica' | 'sanatorio';
  nombre: string;
  direccion: string;
  ubicacion_maps?: string;
  telefono?: string;
  celular?: string;
  whatsapp?: string;
  redes_sociales?: RedesSociales;
  encargado_id?: number;
}

export interface UpdateEstablecimientoData {
  tipo?: 'hospital' | 'clinica' | 'sanatorio';
  nombre?: string;
  direccion?: string;
  ubicacion_maps?: string;
  telefono?: string;
  celular?: string;
  whatsapp?: string;
  redes_sociales?: RedesSociales;
  encargado_id?: number;
}

const establecimientosService = {
  // Obtener todos los establecimientos
  getAll: async () => {
    const response = await axios.get(API_URL);
    return response.data;
  },

  // Obtener establecimiento por ID
  getById: async (id: number) => {
    const response = await axios.get(`${API_URL}/${id}`);
    return response.data.data;
  },

  // Crear establecimiento
  create: async (data: CreateEstablecimientoData) => {
    const response = await axios.post(API_URL, data);
    return response.data;
  },

  // Actualizar establecimiento
  update: async (id: number, data: UpdateEstablecimientoData) => {
    const response = await axios.put(`${API_URL}/${id}`, data);
    return response.data;
  },

  // Eliminar establecimiento
  delete: async (id: number) => {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
  },

  // Subir logo
  uploadLogo: async (id: number, file: File) => {
    const formData = new FormData();
    formData.append('logo', file);
    
    const response = await axios.post(`${API_URL}/${id}/logo`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Subir fotos
  uploadFotos: async (id: number, files: File[]) => {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('fotos', file);
    });
    
    const response = await axios.post(`${API_URL}/${id}/fotos`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Eliminar foto
  deleteFoto: async (id: number, fotoUrl: string) => {
    const response = await axios.delete(`${API_URL}/${id}/fotos`, {
      data: { fotoUrl }
    });
    return response.data;
  },

  // Toggle estado
  toggleStatus: async (id: number) => {
    const response = await axios.patch(`${API_URL}/${id}/toggle-status`);
    return response.data;
  },

  // Obtener médicos asignados a un establecimiento
  getMedicosByEstablecimiento: async (id: number) => {
    const response = await axios.get(`${API_URL}/${id}/medicos`);
    return response.data;
  },
};

export default establecimientosService;
