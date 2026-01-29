'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import ThemeToggle from '@/components/ThemeToggle/ThemeToggle';
import passwordResetService from '@/services/password-reset.service';
import styles from '../../login/page.module.css';

export default function ResetPasswordPage() {
  const router = useRouter();
  const params = useParams();
  const token = params.token as string;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [tokenValido, setTokenValido] = useState(false);
  const [usuarioData, setUsuarioData] = useState<any>(null);
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  const [mostrarPassword, setMostrarPassword] = useState(false);

  useEffect(() => {
    verificarToken();
  }, [token]);

  const verificarToken = async () => {
    try {
      const response = await passwordResetService.verificarToken(token);
      setTokenValido(true);
      setUsuarioData(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'El enlace es inválido o ha expirado');
      setTokenValido(false);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (formData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setLoading(true);

    try {
      await passwordResetService.restablecerPassword(token, formData.password);
      setSuccess(true);
      setTimeout(() => {
        router.push('/login');
      }, 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al restablecer contraseña');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      {/* Banner izquierdo */}
      <div className={styles.bannerSection}>
        <div className={styles.bannerContent}>
          <div className={styles.bannerImage}>
            <svg
              className={styles.medicalSvg}
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 200 200"
            >
              <circle cx="100" cy="100" r="90" fill="rgba(255,255,255,0.1)" />
              <path
                d="M100 30 L100 170 M30 100 L170 100"
                stroke="white"
                strokeWidth="20"
                strokeLinecap="round"
              />
              <circle cx="100" cy="100" r="30" fill="rgba(255,255,255,0.2)" />
            </svg>
          </div>
          <h1 className={styles.bannerTitle}>Nueva Contraseña</h1>
          <p className={styles.bannerText}>
            Ingresa tu nueva contraseña para restablecer el acceso a tu cuenta
          </p>
        </div>
      </div>

      {/* Formulario */}
      <div className={styles.formSection}>
        <div className={styles.themeToggleContainer}>
          <ThemeToggle />
        </div>

        <div className={styles.formContainer}>
          <div className={styles.logoContainer}>
            <div className={styles.logo}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 50 50"
                width="50"
                height="50"
              >
                <circle cx="25" cy="25" r="22" fill="var(--primary-color)" />
                <path
                  d="M25 12 L25 38 M12 25 L38 25"
                  stroke="white"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          <h2 className={styles.title}>Restablecer Contraseña</h2>
          {usuarioData && (
            <p className={styles.subtitle}>
              {usuarioData.nombre} ({usuarioData.correo})
            </p>
          )}

          {error && (
            <div className={styles.error}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              {error}
            </div>
          )}

          {loading && !tokenValido ? (
            <div className={styles.loading}>
              <p>Verificando enlace...</p>
            </div>
          ) : !tokenValido ? (
            <div className={styles.errorContainer}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="60"
                height="60"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className={styles.errorIcon}
              >
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="15" y1="9" x2="9" y2="15"></line>
                <line x1="9" y1="9" x2="15" y2="15"></line>
              </svg>
              <h3>Enlace Inválido</h3>
              <p>{error}</p>
              <button
                onClick={() => router.push('/recuperar-password')}
                className={styles.button}
              >
                Solicitar Nuevo Enlace
              </button>
            </div>
          ) : success ? (
            <div className={styles.successMessage}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="60"
                height="60"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className={styles.successIcon}
              >
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M9 12l2 2 4-4"></path>
              </svg>
              <h3>¡Contraseña Restablecida!</h3>
              <p>Tu contraseña ha sido actualizada exitosamente.</p>
              <p>Redirigiendo al login...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.inputGroup}>
                <label htmlFor="password" className={styles.label}>
                  Nueva Contraseña
                </label>
                <div className={styles.passwordContainer}>
                  <input
                    type={mostrarPassword ? 'text' : 'password'}
                    id="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Mínimo 6 caracteres"
                    className={styles.input}
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarPassword(!mostrarPassword)}
                    className={styles.togglePassword}
                  >
                    {mostrarPassword ? (
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                        <line x1="1" y1="1" x2="23" y2="23"></line>
                      </svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="confirmPassword" className={styles.label}>
                  Confirmar Contraseña
                </label>
                <input
                  type={mostrarPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="Repite tu contraseña"
                  className={styles.input}
                  required
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                className={styles.button}
                disabled={loading}
              >
                {loading ? 'Guardando...' : 'Restablecer Contraseña'}
              </button>

              <div className={styles.backToLogin}>
                <a href="/login">← Volver al inicio de sesión</a>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
