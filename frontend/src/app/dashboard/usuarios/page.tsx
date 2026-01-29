'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Dashboard/Sidebar/Sidebar';
import DashboardHeader from '@/components/Dashboard/DashboardHeader/DashboardHeader';
import { usuariosService, Usuario } from '@/services/usuarios.service';
import { rolesService, Rol } from '@/services/roles.service';
import dashboardStyles from '../dashboard.module.css';
import styles from './UsuariosPage.module.css';

export default function UsuariosPage() {
  const router = useRouter();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [roles, setRoles] = useState<Rol[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentUsuario, setCurrentUsuario] = useState<Usuario | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [usuariosData, rolesData] = await Promise.all([
        usuariosService.getAll(),
        rolesService.getAll()
      ]);
      setUsuarios(usuariosData);
      setRoles(rolesData);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (nombre: string) => {
    const parts = nombre.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return nombre.substring(0, 2).toUpperCase();
  };

  const handleOpenCreate = () => {
    router.push('/dashboard/usuarios/form');
  };

  const handleOpenEdit = (usuarioId: number) => {
    router.push(`/dashboard/usuarios/form?id=${usuarioId}`);
  };

  const handleOpenInfoMedica = (usuarioId: number) => {
    router.push(`/dashboard/usuarios/info-medica?userId=${usuarioId}`);
  };

  const handleOpenDelete = (usuario: Usuario) => {
    setCurrentUsuario(usuario);
    setShowDeleteModal(true);
  };

  const handleOpenPassword = (usuario: Usuario) => {
    setCurrentUsuario(usuario);
    setNewPassword('');
    setShowPasswordModal(true);
    setError('');
  };

  const handleDelete = async () => {
    if (!currentUsuario) return;

    try {
      await usuariosService.delete(currentUsuario.id);
      setSuccess('Usuario eliminado exitosamente');
      setShowDeleteModal(false);
      loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al eliminar usuario');
      setShowDeleteModal(false);
    }
  };

  const handleToggleStatus = async (usuario: Usuario) => {
    try {
      await usuariosService.toggleStatus(usuario.id, !usuario.activo);
      setSuccess(`Usuario ${!usuario.activo ? 'activado' : 'desactivado'} exitosamente`);
      loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al cambiar estado');
    }
  };

  const handleChangePassword = async () => {
    if (!currentUsuario) return;

    try {
      await usuariosService.changePassword(currentUsuario.id, newPassword);
      setSuccess('Contraseña actualizada exitosamente');
      setShowPasswordModal(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al cambiar contraseña');
    }
  };

  const handleAssignRole = async (usuario: Usuario, newRole: string) => {
    try {
      await usuariosService.assignRole(usuario.id, newRole);
      setSuccess('Rol asignado exitosamente');
      loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al asignar rol');
    }
  };

  return (
    <div className={dashboardStyles.dashboardLayout}>
      <Sidebar />
      
      <div className={dashboardStyles.mainContent}>
        <DashboardHeader />
        
        <div className={dashboardStyles.contentArea}>
          <div className={styles.container}>
            <div className={styles.header}>
              <h1>Gestión de Usuarios</h1>
              <button onClick={handleOpenCreate} className={styles.btnCreate}>
                <span>+</span> Nuevo Usuario
              </button>
            </div>

            {error && <div className={styles.alert}>{error}</div>}
            {success && <div className={styles.success}>{success}</div>}

      {loading ? (
        <div className={styles.loading}>Cargando...</div>
      ) : (
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Avatar</th>
                <th>Código</th>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((usuario) => (
                <tr key={usuario.id}>
                  <td>
                    <div className={styles.avatar}>
                      {usuario.foto ? (
                        <img 
                          src={`${process.env.NEXT_PUBLIC_API_URL}${usuario.foto}`} 
                          alt={usuario.nombre}
                        />
                      ) : (
                        <div className={styles.initials}>
                          {getInitials(usuario.nombre)}
                        </div>
                      )}
                    </div>
                  </td>
                  <td>{usuario.codigo}</td>
                  <td>{usuario.nombre}</td>
                  <td>{usuario.correo}</td>
                  <td>
                    <select
                      value={usuario.rol}
                      onChange={(e) => handleAssignRole(usuario, e.target.value)}
                      className={styles.roleSelect}
                    >
                      {roles.map((rol) => (
                        <option key={rol.id} value={rol.nombre}>
                          {rol.nombre}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button
                      onClick={() => handleToggleStatus(usuario)}
                      className={`${styles.statusBtn} ${usuario.activo ? styles.active : styles.inactive}`}
                    >
                      {usuario.activo ? 'Activo' : 'Inactivo'}
                    </button>
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <button onClick={() => handleOpenEdit(usuario.id)} className={styles.btnEdit} title="Editar usuario">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                      </button>
                      {(usuario.rol === 'medico' || usuario.rol === 'medico_residente') && (
                        <button 
                          onClick={() => handleOpenInfoMedica(usuario.id)} 
                          className={styles.btnInfo} 
                          title="Información médica"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                            <line x1="16" y1="13" x2="8" y2="13"></line>
                            <line x1="16" y1="17" x2="8" y2="17"></line>
                            <polyline points="10 9 9 9 8 9"></polyline>
                          </svg>
                        </button>
                      )}
                      <button onClick={() => handleOpenPassword(usuario)} className={styles.btnPassword} title="Cambiar contraseña">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                          <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                        </svg>
                      </button>
                      <button onClick={() => handleOpenDelete(usuario)} className={styles.btnDelete} title="Eliminar usuario">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          <line x1="10" y1="11" x2="10" y2="17"></line>
                          <line x1="14" y1="11" x2="14" y2="17"></line>
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Cambiar Contraseña */}
      {showPasswordModal && currentUsuario && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h2>Cambiar Contraseña</h2>
            <p>Usuario: <strong>{currentUsuario.nombre}</strong></p>
            <div className={styles.formGroup}>
              <label>Nueva Contraseña *</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
              />
            </div>
            {error && <div className={styles.error}>{error}</div>}
            <div className={styles.modalActions}>
              <button onClick={() => setShowPasswordModal(false)} className={styles.btnCancel}>
                Cancelar
              </button>
              <button onClick={handleChangePassword} className={styles.btnSave}>
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Eliminar */}
      {showDeleteModal && currentUsuario && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h2>Confirmar Eliminación</h2>
            <p>¿Está seguro que desea eliminar al usuario <strong>{currentUsuario.nombre}</strong>?</p>
            <div className={styles.modalActions}>
              <button onClick={() => setShowDeleteModal(false)} className={styles.btnCancel}>
                Cancelar
              </button>
              <button onClick={handleDelete} className={styles.btnDelete}>
                Eliminar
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
