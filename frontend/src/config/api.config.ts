/**
 * Configuración centralizada de la API
 * Usa variables de entorno para no tener URLs hardcodeadas
 */

export const API_CONFIG = {
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5003',
  basePath: process.env.NEXT_PUBLIC_API_BASE_PATH || '/api',
  timeout: 30000,
};

/**
 * Obtiene la URL completa de un endpoint
 */
export const getApiUrl = (endpoint: string): string => {
  return `${API_CONFIG.baseURL}${API_CONFIG.basePath}${endpoint}`;
};

/**
 * Definición de endpoints disponibles en la API
 * Estos deben coincidir con los endpoints del backend
 */
export const API_ENDPOINTS = {
  // Health check
  HEALTH: '/health',
  
  // Autenticación
  AUTH: {
    LOGIN: '/auth/login',
    REGISTRO: '/auth/registro',
    VERIFICAR: '/auth/verificar',
    LOGOUT: '/auth/logout',
  },
  
  // Roles
  ROLES: {
    GET_ALL: '/roles',
    GET_BY_ID: (id: number) => `/roles/${id}`,
    CREATE: '/roles',
    UPDATE: (id: number) => `/roles/${id}`,
    DELETE: (id: number) => `/roles/${id}`
  },
  
  // Usuarios
  USUARIOS: {
    GET_ALL: '/usuarios',
    GET_BY_ID: (id: number) => `/usuarios/${id}`,
    CREATE: '/usuarios',
    UPDATE: (id: number) => `/usuarios/${id}`,
    DELETE: (id: number) => `/usuarios/${id}`,
    TOGGLE_STATUS: (id: number) => `/usuarios/${id}/status`,
    CHANGE_PASSWORD: (id: number) => `/usuarios/${id}/password`,
    ASSIGN_ROLE: (id: number) => `/usuarios/${id}/role`
  },
  
  // Aquí se agregarán los endpoints de cada módulo
  // Ejemplo:
  // PACIENTES: {
  //   GET_ALL: '/pacientes',
  //   GET_BY_ID: (id: string) => `/pacientes/${id}`,
  //   CREATE: '/pacientes',
  //   UPDATE: (id: string) => `/pacientes/${id}`,
  //   DELETE: (id: string) => `/pacientes/${id}`,
  // },
};

export default API_CONFIG;
