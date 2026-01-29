'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Dashboard/Sidebar/Sidebar';
import DashboardHeader from '@/components/Dashboard/DashboardHeader/DashboardHeader';
import { rolesService, Rol } from '@/services/roles.service';
import dashboardStyles from '../dashboard.module.css';
import styles from './RolesPage.module.css';

export default function RolesPage() {
  const [roles, setRoles] = useState<Rol[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [currentRol, setCurrentRol] = useState<Rol | null>(null);
  const [formData, setFormData] = useState({ nombre: '', descripcion: '', permisos: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = async () => {
    try {
      setLoading(true);
      const data = await rolesService.getAll();
      setRoles(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al cargar roles');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setCurrentRol(null);
    setFormData({ nombre: '', descripcion: '', permisos: '' });
    setShowModal(true);
    setError('');
  };

  const handleOpenEdit = (rol: Rol) => {
    setCurrentRol(rol);
    setFormData({
      nombre: rol.nombre,
      descripcion: rol.descripcion || '',
      permisos: rol.permisos || ''
    });
    setShowModal(true);
    setError('');
  };

  const handleOpenDelete = (rol: Rol) => {
    setCurrentRol(rol);
    setShowDeleteModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (currentRol) {
        await rolesService.update(currentRol.id, formData);
        setSuccess('Rol actualizado exitosamente');
      } else {
        await rolesService.create(formData);
        setSuccess('Rol creado exitosamente');
      }
      setShowModal(false);
      loadRoles();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al guardar rol');
    }
  };

  const handleDelete = async () => {
    if (!currentRol) return;

    try {
      await rolesService.delete(currentRol.id);
      setSuccess('Rol eliminado exitosamente');
      setShowDeleteModal(false);
      loadRoles();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al eliminar rol');
      setShowDeleteModal(false);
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
              <h1>Gestión de Roles</h1>
              <button onClick={handleOpenCreate} className={styles.btnCreate}>
                <span>+</span> Nuevo Rol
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
                <th>ID</th>
                <th>Nombre</th>
                <th>Descripción</th>
                <th>Fecha de Creación</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {roles.map((rol) => (
                <tr key={rol.id}>
                  <td>{rol.id}</td>
                  <td>{rol.nombre}</td>
                  <td>{rol.descripcion || '-'}</td>
                  <td>{rol.fecha_creacion ? new Date(rol.fecha_creacion).toLocaleDateString() : '-'}</td>
                  <td>
                    <div className={styles.actions}>
                      <button onClick={() => handleOpenEdit(rol)} className={styles.btnEdit} title="Editar rol">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                      </button>
                      <button onClick={() => handleOpenDelete(rol)} className={styles.btnDelete} title="Eliminar rol">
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

      {/* Modal Crear/Editar */}
      {showModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h2>{currentRol ? 'Editar Rol' : 'Crear Rol'}</h2>
            <form onSubmit={handleSubmit}>
              <div className={styles.formGroup}>
                <label>Nombre *</label>
                <input
                  type="text"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label>Descripción</label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  rows={3}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Permisos (JSON)</label>
                <textarea
                  value={formData.permisos}
                  onChange={(e) => setFormData({ ...formData, permisos: e.target.value })}
                  rows={3}
                  placeholder='{"read": true, "write": false}'
                />
              </div>
              {error && <div className={styles.error}>{error}</div>}
              <div className={styles.modalActions}>
                <button type="button" onClick={() => setShowModal(false)} className={styles.btnCancel}>
                  Cancelar
                </button>
                <button type="submit" className={styles.btnSave}>
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Eliminar */}
      {showDeleteModal && currentRol && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h2>Confirmar Eliminación</h2>
            <p>¿Está seguro que desea eliminar el rol <strong>{currentRol.nombre}</strong>?</p>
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
