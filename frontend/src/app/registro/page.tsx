'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import ThemeToggle from '@/components/ThemeToggle/ThemeToggle';
import authService from '@/services/auth.service';
import styles from './page.module.css';

export default function RegistroPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    codigo: '',
    correo: '',
    telefono: '',
    dpi: '',
    numero_colegiado: '',
    password: '',
    confirmarPassword: '',
    nombre: '',
    rol: 'paciente',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarConfirmarPassword, setMostrarConfirmarPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validar contraseñas
    if (formData.password !== formData.confirmarPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (formData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setLoading(true);

    try {
      const { confirmarPassword, ...dataToSend } = formData;
      const response = await authService.registro(dataToSend);

      if (response.success) {
        // Redirigir al login con mensaje de éxito
        router.push('/login?registro=exitoso');
      } else {
        setError(response.message || 'Error al registrar usuario');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  return (
    <div className={styles.container}>
      {/* Banner izquierdo */}
      <div className={styles.bannerSection}>
        <div className={styles.bannerContent}>
          <div className={styles.bannerImage}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 400 400"
              className={styles.medicalSvg}
            >
              <circle cx="200" cy="200" r="150" fill="white" opacity="0.1" />
              <path
                d="M200 120 L200 280 M120 200 L280 200"
                stroke="white"
                strokeWidth="20"
                strokeLinecap="round"
              />
              <circle cx="200" cy="200" r="100" stroke="white" strokeWidth="8" fill="none" />
            </svg>
          </div>
          <h1 className={styles.bannerTitle}>Únete a Nuestro Sistema</h1>
          <p className={styles.bannerText}>
            Regístrate para acceder a todas las funcionalidades del sistema médico
          </p>
        </div>
      </div>

      {/* Sección derecha con formulario */}
      <div className={styles.formSection}>
        {/* Toggle de tema */}
        <div className={styles.themeToggleContainer}>
          <ThemeToggle />
        </div>

        <div className={styles.formContainer}>
          {/* Logo */}
          <div className={styles.logoContainer}>
            <div className={styles.logo}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 100 100"
                width="80"
                height="80"
              >
                <circle cx="50" cy="50" r="45" fill="var(--primary-color)" />
                <path
                  d="M50 25 L50 75 M25 50 L75 50"
                  stroke="white"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* Título */}
          <h2 className={styles.title}>Crear Cuenta</h2>
          <p className={styles.subtitle}>Complete el formulario para registrarse</p>

          {/* Formulario */}
          <form onSubmit={handleSubmit} className={styles.form}>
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

            {/* Nombre completo */}
            <div className={styles.inputGroup}>
              <label htmlFor="nombre" className={styles.label}>
                Nombre Completo <span className={styles.required}>*</span>
              </label>
              <input
                type="text"
                id="nombre"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                placeholder="Ingrese su nombre completo"
                className={styles.input}
                required
                disabled={loading}
              />
            </div>

            {/* Código */}
            <div className={styles.inputGroup}>
              <label htmlFor="codigo" className={styles.label}>
                Código de Usuario <span className={styles.required}>*</span>
              </label>
              <input
                type="text"
                id="codigo"
                name="codigo"
                value={formData.codigo}
                onChange={handleChange}
                placeholder="Ej: MED001"
                className={styles.input}
                required
                disabled={loading}
              />
            </div>

            {/* Correo */}
            <div className={styles.inputGroup}>
              <label htmlFor="correo" className={styles.label}>
                Correo Electrónico <span className={styles.required}>*</span>
              </label>
              <input
                type="email"
                id="correo"
                name="correo"
                value={formData.correo}
                onChange={handleChange}
                placeholder="correo@ejemplo.com"
                className={styles.input}
                required
                disabled={loading}
              />
            </div>

            {/* Teléfono */}
            <div className={styles.inputGroup}>
              <label htmlFor="telefono" className={styles.label}>
                Teléfono
              </label>
              <input
                type="tel"
                id="telefono"
                name="telefono"
                value={formData.telefono}
                onChange={handleChange}
                placeholder="Ej: 55551234"
                className={styles.input}
                disabled={loading}
              />
            </div>

            {/* DPI */}
            <div className={styles.inputGroup}>
              <label htmlFor="dpi" className={styles.label}>
                DPI
              </label>
              <input
                type="text"
                id="dpi"
                name="dpi"
                value={formData.dpi}
                onChange={handleChange}
                placeholder="Número de DPI"
                className={styles.input}
                disabled={loading}
              />
            </div>

            {/* Número de colegiado */}
            <div className={styles.inputGroup}>
              <label htmlFor="numero_colegiado" className={styles.label}>
                Número de Colegiado (Solo para médicos)
              </label>
              <input
                type="text"
                id="numero_colegiado"
                name="numero_colegiado"
                value={formData.numero_colegiado}
                onChange={handleChange}
                placeholder="Número de colegiado"
                className={styles.input}
                disabled={loading}
              />
            </div>

            {/* Rol */}
            <div className={styles.inputGroup}>
              <label htmlFor="rol" className={styles.label}>
                Rol <span className={styles.required}>*</span>
              </label>
              <select
                id="rol"
                name="rol"
                value={formData.rol}
                onChange={handleChange}
                className={styles.input}
                required
                disabled={loading}
              >
                <option value="paciente">Paciente</option>
                <option value="medico">Médico</option>
                <option value="enfermera">Enfermera</option>
                <option value="recepcionista">Recepcionista</option>
              </select>
            </div>

            {/* Contraseña */}
            <div className={styles.inputGroup}>
              <label htmlFor="password" className={styles.label}>
                Contraseña <span className={styles.required}>*</span>
              </label>
              <div className={styles.passwordContainer}>
                <input
                  type={mostrarPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Mínimo 6 caracteres"
                  className={styles.input}
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setMostrarPassword(!mostrarPassword)}
                  className={styles.togglePassword}
                  aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {mostrarPassword ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                      <line x1="1" y1="1" x2="23" y2="23"></line>
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Confirmar contraseña */}
            <div className={styles.inputGroup}>
              <label htmlFor="confirmarPassword" className={styles.label}>
                Confirmar Contraseña <span className={styles.required}>*</span>
              </label>
              <div className={styles.passwordContainer}>
                <input
                  type={mostrarConfirmarPassword ? 'text' : 'password'}
                  id="confirmarPassword"
                  name="confirmarPassword"
                  value={formData.confirmarPassword}
                  onChange={handleChange}
                  placeholder="Repita su contraseña"
                  className={styles.input}
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setMostrarConfirmarPassword(!mostrarConfirmarPassword)}
                  className={styles.togglePassword}
                  aria-label={mostrarConfirmarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {mostrarConfirmarPassword ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                      <line x1="1" y1="1" x2="23" y2="23"></line>
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Botón de registro */}
            <button
              type="submit"
              className={styles.button}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className={styles.spinner}></span>
                  Registrando...
                </>
              ) : (
                'Crear Cuenta'
              )}
            </button>

            {/* Link a login */}
            <div className={styles.loginLink}>
              ¿Ya tienes cuenta?{' '}
              <Link href="/login" className={styles.link}>
                Inicia sesión aquí
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
