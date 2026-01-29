'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import ThemeToggle from '@/components/ThemeToggle/ThemeToggle';
import authService from '@/services/auth.service';
import styles from './page.module.css';

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    identificador: '',
    password: '',
    recordar: false,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mostrarPassword, setMostrarPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authService.login(formData);
      
      if (response.success) {
        // Redirigir al dashboard
        router.push('/dashboard');
      } else {
        setError(response.message || 'Error al iniciar sesión');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  return (
    <div className={styles.container}>
      {/* Banner izquierdo con imágenes médicas */}
      <div className={styles.bannerSection}>
        <div className={styles.bannerContent}>
          <div className={styles.bannerImage}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 400 400"
              className={styles.medicalSvg}
            >
              <circle cx="200" cy="200" r="150" fill="var(--primary-color)" opacity="0.1" />
              <path
                d="M200 120 L200 280 M120 200 L280 200"
                stroke="var(--primary-color)"
                strokeWidth="20"
                strokeLinecap="round"
              />
              <circle cx="200" cy="200" r="100" stroke="var(--primary-color)" strokeWidth="8" fill="none" />
            </svg>
          </div>
          <h1 className={styles.bannerTitle}>Sistema de Gestión Médica</h1>
          <p className={styles.bannerText}>
            Plataforma integral para la administración de consultas, pacientes y personal médico
          </p>
        </div>
      </div>

      {/* Sección derecha con formulario */}
      <div className={styles.formSection}>
        {/* Toggle de tema en la esquina superior derecha */}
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
          <h2 className={styles.title}>Iniciar Sesión</h2>
          <p className={styles.subtitle}>Ingrese sus credenciales para continuar</p>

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

            {/* Campo identificador */}
            <div className={styles.inputGroup}>
              <label htmlFor="identificador" className={styles.label}>
                Usuario
              </label>
              <input
                type="text"
                id="identificador"
                name="identificador"
                value={formData.identificador}
                onChange={handleChange}
                placeholder="Código, correo, teléfono, DPI o colegiado"
                className={styles.input}
                required
                disabled={loading}
              />
              <span className={styles.inputHint}>
                Puedes usar: código, correo, teléfono, DPI o número de colegiado
              </span>
            </div>

            {/* Campo contraseña */}
            <div className={styles.inputGroup}>
              <div className={styles.labelRow}>
                <label htmlFor="password" className={styles.label}>
                  Contraseña
                </label>
                <a href="/recuperar-password" className={styles.forgotPasswordLink}>
                  ¿Olvidaste tu contraseña?
                </a>
              </div>
              <div className={styles.passwordContainer}>
                <input
                  type={mostrarPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Ingrese su contraseña"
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

            {/* Botón de ingreso */}
            <button
              type="submit"
              className={styles.button}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className={styles.spinner}></span>
                  Iniciando...
                </>
              ) : (
                'Ingresar'
              )}
            </button>

            {/* Recordar sesión */}
            <div className={styles.checkboxGroup}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  name="recordar"
                  checked={formData.recordar}
                  onChange={handleChange}
                  className={styles.checkbox}
                  disabled={loading}
                />
                <span>Recordar sesión</span>
              </label>
            </div>

            {/* Link a registro */}
            <div className={styles.registerLink}>
              ¿No tienes usuario?{' '}
              <Link href="/registro" className={styles.link}>
                Regístrate aquí
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
