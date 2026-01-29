'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import ThemeToggle from '@/components/ThemeToggle/ThemeToggle';
import passwordResetService from '@/services/password-reset.service';
import styles from '../login/page.module.css';

export default function RecuperarPasswordPage() {
  const router = useRouter();
  const [correo, setCorreo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [resetLink, setResetLink] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    try {
      const response = await passwordResetService.solicitarRecuperacion(correo);
      setSuccess(true);
      
      // En desarrollo, mostrar el link
      if (response.resetLink) {
        setResetLink(response.resetLink);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al solicitar recuperación');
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
          <h1 className={styles.bannerTitle}>Recuperar Contraseña</h1>
          <p className={styles.bannerText}>
            Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña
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

          <h2 className={styles.title}>Recuperar Contraseña</h2>
          <p className={styles.subtitle}>Ingresa tu correo electrónico</p>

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

          {success ? (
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
              <h3>¡Solicitud Enviada!</h3>
              <p>
                Si el correo existe en nuestro sistema, recibirás un enlace de recuperación.
                Por favor revisa tu bandeja de entrada.
              </p>
              {resetLink && (
                <div className={styles.devLink}>
                  <p><strong>Modo Desarrollo - Enlace directo:</strong></p>
                  <a href={resetLink} className={styles.resetLink}>
                    Haz clic aquí para restablecer tu contraseña
                  </a>
                </div>
              )}
              <button
                onClick={() => router.push('/login')}
                className={styles.button}
              >
                Volver al Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.inputGroup}>
                <label htmlFor="correo" className={styles.label}>
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  id="correo"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  placeholder="ejemplo@correo.com"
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
                {loading ? 'Enviando...' : 'Enviar Enlace de Recuperación'}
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
