import axios from 'axios';

const API_URL = 'http://localhost:5003/api/informacion-medica';

export interface Estudio {
  titulo: string;
  institucion: string;
  anio: number;
}

export interface Certificacion {
  nombre: string;
  institucion: string;
  anio: number;
  vigencia?: string;
}

export interface Idioma {
  idioma: string;
  nivel: string;
}

export interface HorarioAtencion {
  lunes?: { inicio: string; fin: string };
  martes?: { inicio: string; fin: string };
  miercoles?: { inicio: string; fin: string };
  jueves?: { inicio: string; fin: string };
  viernes?: { inicio: string; fin: string };
  sabado?: { inicio: string; fin: string };
  domingo?: { inicio: string; fin: string };
}

export interface InformacionMedica {
  id: number;
  usuario_id: number;
  especialidad: string;
  subespecialidad?: string;
  numero_colegiado: string;
  universidad: string;
  anio_graduacion: number;
  estudios?: Estudio[];
  certificaciones?: Certificacion[];
  experiencia_anos?: number;
  idiomas?: Idioma[];
  horarios_atencion?: HorarioAtencion;
  areas_interes?: string;
  publicaciones?: string;
  premios_reconocimientos?: string;
  medico_nombre?: string;
  medico_correo?: string;
  medico_telefono?: string;
  medico_foto?: string;
  fecha_creacion: string;
  fecha_actualizacion: string;
}

export interface CreateInformacionMedicaData {
  usuario_id: number;
  especialidad: string;
  subespecialidad?: string;
  numero_colegiado: string;
  universidad: string;
  anio_graduacion: number;
  estudios?: Estudio[];
  certificaciones?: Certificacion[];
  experiencia_anos?: number;
  idiomas?: Idioma[];
  horarios_atencion?: HorarioAtencion;
  areas_interes?: string;
  publicaciones?: string;
  premios_reconocimientos?: string;
}

export interface UpdateInformacionMedicaData {
  especialidad?: string;
  subespecialidad?: string;
  numero_colegiado?: string;
  universidad?: string;
  anio_graduacion?: number;
  estudios?: Estudio[];
  certificaciones?: Certificacion[];
  experiencia_anos?: number;
  idiomas?: Idioma[];
  horarios_atencion?: HorarioAtencion;
  areas_interes?: string;
  publicaciones?: string;
  premios_reconocimientos?: string;
}

const informacionMedicaService = {
  // Obtener información médica por usuario
  getByUserId: async (userId: number) => {
    const response = await axios.get(`${API_URL}/usuario/${userId}`);
    return response.data.data;
  },

  // Obtener todos los médicos
  getAllMedicos: async () => {
    const response = await axios.get(`${API_URL}/medicos`);
    return response.data.data;
  },

  // Crear información médica
  create: async (data: CreateInformacionMedicaData) => {
    const response = await axios.post(API_URL, data);
    return response.data.data;
  },

  // Actualizar información médica
  update: async (userId: number, data: UpdateInformacionMedicaData) => {
    const response = await axios.put(`${API_URL}/usuario/${userId}`, data);
    return response.data.data;
  },

  // Eliminar información médica
  delete: async (userId: number) => {
    const response = await axios.delete(`${API_URL}/usuario/${userId}`);
    return response.data;
  },
};

export default informacionMedicaService;
