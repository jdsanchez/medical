'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Dashboard/Sidebar/Sidebar';
import DashboardHeader from '@/components/Dashboard/DashboardHeader/DashboardHeader';
import { usuariosService, Usuario } from '@/services/usuarios.service';
import authService from '@/services/auth.service';
import dashboardStyles from '../dashboard.module.css';
import styles from './PerfilPage.module.css';

export default function PerfilPage() {
  const usuario = authService.getUsuario();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [formData, setFormData] = useState({
    codigo: '',
    correo: '',
    telefono: '',
    dpi: '',
    numero_colegiado: '',
    nombre: ''
  });
  const [foto, setFoto] = useState<File | null>(null);
  const [previewFoto, setPreviewFoto] = useState<string>('');
  const [passwords, setPasswords] = useState({
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    if (usuario) {
      loadUserData();
    }
  }, []);

  const loadUserData = async () => {
    if (!usuario) return;
    
    try {
      setLoading(true);
      const data = await usuariosService.getById(usuario.id);
      setFormData({
        codigo: data.codigo,
        correo: data.correo,
        telefono: data.telefono || '',
        dpi: data.dpi || '',
        numero_colegiado: data.numero_colegiado || '',
        nombre: data.nombre
      });
      if (data.foto) {
        setPreviewFoto(`${process.env.NEXT_PUBLIC_API_URL}${data.foto}`);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleFotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewFoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!usuario) return;

    try {
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value) formDataToSend.append(key, value);
      });
      if (foto) {
        formDataToSend.append('foto', foto);
      }

      await usuariosService.update(usuario.id, formDataToSend);
      
      // Actualizar datos en localStorage
      const updatedUser = await usuariosService.getById(usuario.id);
      localStorage.setItem('usuario', JSON.stringify(updatedUser));
      
      setSuccess('Perfil actualizado exitosamente');
      setTimeout(() => {
        setSuccess('');
        window.location.reload();
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al actualizar perfil');
    }
  };

  const handleChangePassword = async () => {
    if (!usuario) return;

    if (passwords.newPassword !== passwords.confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (passwords.newPassword.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    try {
      await usuariosService.changePassword(usuario.id, passwords.newPassword);
      setSuccess('Contraseña actualizada exitosamente');
      setShowPasswordModal(false);
      setPasswords({ newPassword: '', confirmPassword: '' });
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al cambiar contraseña');
    }
  };

  const getInitials = (nombre: string) => {
    const parts = nombre.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return nombre.substring(0, 2).toUpperCase();
  };

  return (
    <div className={dashboardStyles.dashboardLayout}>
      <Sidebar />
      
      <div className={dashboardStyles.mainContent}>
        <DashboardHeader />
        
        <div className={dashboardStyles.contentArea}>
          <div className={styles.container}>
            <div className={styles.header}>
              <h1>Mi Perfil</h1>
            </div>

            {error && <div className={styles.alert}>{error}</div>}
            {success && <div className={styles.success}>{success}</div>}

            {loading ? (
              <div className={styles.loading}>Cargando...</div>
            ) : (
              <div className={styles.profileContent}>
                {/* Avatar Section */}
                <div className={styles.avatarSection}>
                  <div className={styles.avatarContainer}>
                    {previewFoto ? (
                      <img src={previewFoto} alt="Avatar" className={styles.avatarImage} />
                    ) : (
                      <div className={styles.avatarInitials}>
                        {getInitials(formData.nombre || 'Usuario')}
                      </div>
                    )}
                  </div>
                  <div className={styles.avatarActions}>
                    <label className={styles.btnUpload}>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFotoChange}
                        style={{ display: 'none' }}
                      />
                      Cambiar Foto
                    </label>
                    <button 
                      onClick={() => setShowPasswordModal(true)}
                      className={styles.btnPassword}
                    >
                      Cambiar Contraseña
                    </button>
                  </div>
                </div>

                {/* Form Section */}
                <div className={styles.formSection}>
                  <form onSubmit={handleSubmit}>
                    <div className={styles.formRow}>
                      <div className={styles.formGroup}>
                        <label>Código *</label>
                        <input
                          type="text"
                          value={formData.codigo}
                          disabled
                        />
                      </div>
                      <div className={styles.formGroup}>
                        <label>Correo *</label>
                        <input
                          type="email"
                          value={formData.correo}
                          onChange={(e) => setFormData({ ...formData, correo: e.target.value })}
                          required
                        />
                      </div>
                    </div>

                    <div className={styles.formGroup}>
                      <label>Nombre Completo *</label>
                      <input
                        type="text"
                        value={formData.nombre}
                        onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                        required
                      />
                    </div>

                    <div className={styles.formRow}>
                      <div className={styles.formGroup}>
                        <label>Teléfono</label>
                        <input
                          type="text"
                          value={formData.telefono}
                          onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                        />
                      </div>
                      <div className={styles.formGroup}>
                        <label>DPI</label>
                        <input
                          type="text"
                          value={formData.dpi}
                          onChange={(e) => setFormData({ ...formData, dpi: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className={styles.formGroup}>
                      <label>Número Colegiado</label>
                      <input
                        type="text"
                        value={formData.numero_colegiado}
                        onChange={(e) => setFormData({ ...formData, numero_colegiado: e.target.value })}
                      />
                    </div>

                    <div className={styles.formActions}>
                      <button type="submit" className={styles.btnSave}>
                        Guardar Cambios
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Modal Cambiar Contraseña */}
            {showPasswordModal && (
              <div className={styles.modalOverlay}>
                <div className={styles.modal}>
                  <h2>Cambiar Contraseña</h2>
                  <div className={styles.formGroup}>
                    <label>Nueva Contraseña *</label>
                    <input
                      type="password"
                      value={passwords.newPassword}
                      onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                      placeholder="Mínimo 6 caracteres"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Confirmar Contraseña *</label>
                    <input
                      type="password"
                      value={passwords.confirmPassword}
                      onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                      placeholder="Repite la contraseña"
                    />
                  </div>
                  {error && <div className={styles.error}>{error}</div>}
                  <div className={styles.modalActions}>
                    <button 
                      onClick={() => {
                        setShowPasswordModal(false);
                        setError('');
                        setPasswords({ newPassword: '', confirmPassword: '' });
                      }} 
                      className={styles.btnCancel}
                    >
                      Cancelar
                    </button>
                    <button onClick={handleChangePassword} className={styles.btnSave}>
                      Guardar
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
