import apiService from './api.service';

export interface Paciente {
  id: number;
  usuario_id?: number;
  codigo_paciente: string;
  nombres: string;
  apellidos: string;
  nombre_completo?: string;
  fecha_nacimiento: string;
  edad?: number;
  sexo: 'masculino' | 'femenino' | 'otro';
  estado_civil?: 'soltero' | 'casado' | 'divorciado' | 'viudo' | 'union_libre';
  
  dpi?: string;
  pasaporte?: string;
  numero_seguro_social?: string;
  
  telefono_principal?: string;
  telefono_secundario?: string;
  email?: string;
  direccion_completa?: string;
  departamento_id?: number;
  municipio_id?: number;
  zona_id?: number;
  municipio?: string;
  departamento?: string;
  zona?: string;
  codigo_postal?: string;
  
  contacto_emergencia_nombre?: string;
  contacto_emergencia_relacion?: string;
  contacto_emergencia_telefono?: string;
  
  ocupacion?: string;
  lugar_trabajo?: string;
  
  tipo_sangre?: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
  alergias?: string;
  enfermedades_cronicas?: string;
  medicamentos_actuales?: string;
  cirugias_previas?: string;
  antecedentes_familiares?: string;
  
  tiene_seguro?: boolean;
  nombre_aseguradora?: string;
  numero_poliza?: string;
  tipo_cobertura?: string;
  
  observaciones?: string;
  foto?: string;
  
  estado: 'activo' | 'inactivo' | 'fallecido';
  fecha_registro: string;
  fecha_actualizacion: string;
  
  usuario_codigo?: string;
  usuario_correo?: string;
}

const pacientesService = {
  getAll: () => apiService.get<Paciente[]>('/pacientes'),
  
  getById: (id: number) => apiService.get<Paciente>(`/pacientes/${id}`),
  
  create: (data: FormData) => apiService.post<Paciente>('/pacientes', data),
  
  update: (id: number, data: FormData) => apiService.put<Paciente>(`/pacientes/${id}`, data),
  
  delete: (id: number) => apiService.delete(`/pacientes/${id}`),
  
  toggleStatus: (id: number, estado: 'activo' | 'inactivo' | 'fallecido') => 
    apiService.patch(`/pacientes/${id}/toggle-status`, { estado }),
  
  search: (query: string) => apiService.get<Paciente[]>(`/pacientes/search?query=${query}`),
};

export default pacientesService;
