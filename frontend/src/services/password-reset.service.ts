import apiClient from './api.service';

export const passwordResetService = {
  async solicitarRecuperacion(correo: string) {
    const response = await apiClient.post('/password-reset/solicitar', { correo });
    return response.data;
  },

  async verificarToken(token: string) {
    const response = await apiClient.get(`/password-reset/verificar/${token}`);
    return response.data;
  },

  async restablecerPassword(token: string, password: string) {
    const response = await apiClient.post(`/password-reset/restablecer/${token}`, { password });
    return response.data;
  }
};

export default passwordResetService;
