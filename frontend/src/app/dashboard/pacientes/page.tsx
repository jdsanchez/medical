'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Dashboard/Sidebar/Sidebar';
import DashboardHeader from '@/components/Dashboard/DashboardHeader/DashboardHeader';
import Toast from '@/components/Toast/Toast';
import pacientesService, { Paciente } from '@/services/pacientes.service';
import dashboardStyles from '../dashboard.module.css';
import styles from './PacientesPage.module.css';

export default function PacientesPage() {
  const router = useRouter();
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEstado, setFilterEstado] = useState<string>('todos');
  const [toast, setToast] = useState<{show: boolean; message: string; type: 'success' | 'error' | 'warning' | 'info'}>({ show: false, message: '', type: 'info' });

  useEffect(() => {
    cargarPacientes();
  }, []);

  const cargarPacientes = async () => {
    try {
      setLoading(true);
      console.log('🔍 Iniciando carga de pacientes...');
      const response = await pacientesService.getAll();
      console.log('✅ Respuesta recibida:', response);
      console.log('📊 Datos completos:', response.data);
      
      // El backend responde con {success: true, data: [...]}
      // Axios envuelve eso en response.data
      // Entonces los pacientes están en response.data.data
      const pacientesData = response.data?.data || response.data || [];
      console.log('👥 Array de pacientes:', pacientesData);
      
      setPacientes(Array.isArray(pacientesData) ? pacientesData : []);
    } catch (error) {
      console.error('❌ Error al cargar pacientes:', error);
      setToast({ show: true, message: 'Error al cargar pacientes', type: 'error' });
      setPacientes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    router.push('/dashboard/pacientes/form');
  };

  const handleEdit = (id: number) => {
    router.push(`/dashboard/pacientes/form?id=${id}`);
  };

  const handleView = (id: number) => {
    router.push(`/dashboard/pacientes/${id}`);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este paciente?')) return;
    
    try {
      await pacientesService.delete(id);
      setToast({ show: true, message: 'Paciente eliminado exitosamente', type: 'success' });
      cargarPacientes();
    } catch (error) {
      console.error('Error al eliminar:', error);
      setToast({ show: true, message: 'Error al eliminar paciente', type: 'error' });
    }
  };

  const handleToggleStatus = async (id: number, estadoActual: string) => {
    const nuevoEstado = estadoActual === 'activo' ? 'inactivo' : 'activo';
    
    try {
      await pacientesService.toggleStatus(id, nuevoEstado as any);
      setToast({ show: true, message: 'Estado actualizado exitosamente', type: 'success' });
      cargarPacientes();
    } catch (error) {
      console.error('Error al cambiar estado:', error);
      setToast({ show: true, message: 'Error al cambiar estado', type: 'error' });
    }
  };

  const filteredPacientes = pacientes.filter(paciente => {
    const matchSearch = searchTerm === '' || 
      paciente.nombre_completo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      paciente.dpi?.includes(searchTerm) ||
      paciente.telefono_principal?.includes(searchTerm) ||
      paciente.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchEstado = filterEstado === 'todos' || paciente.estado === filterEstado;
    
    return matchSearch && matchEstado;
  });

  const getEstadoBadgeClass = (estado: string) => {
    switch (estado) {
      case 'activo': return styles.estadoActivo;
      case 'inactivo': return styles.estadoInactivo;
      case 'fallecido': return styles.estadoFallecido;
      default: return '';
    }
  };

  const getSexoIcon = (sexo: string) => {
    switch (sexo) {
      case 'masculino': return '♂️';
      case 'femenino': return '♀️';
      default: return '⚧️';
    }
  };

  if (loading) {
    return (
      <div className={dashboardStyles.dashboardLayout}>
        <Sidebar />
        <div className={dashboardStyles.mainContent}>
          <DashboardHeader />
          <div className={styles.loading}>Cargando pacientes...</div>
        </div>
      </div>
    );
  }

  return (
    <div className={dashboardStyles.dashboardLayout}>
      <Sidebar />
      <div className={dashboardStyles.mainContent}>
        <DashboardHeader />
        
        <div className={styles.container}>
          <div className={styles.header}>
            <div>
              <h1 className={styles.title}>Gestión de Pacientes</h1>
              <p className={styles.subtitle}>Administra el registro de pacientes y su información médica</p>
            </div>
            <button onClick={handleCreate} className={styles.btnPrimary}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              Nuevo Paciente
            </button>
          </div>

          <div className={styles.filters}>
            <div className={styles.searchBox}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"></circle>
                <path d="m21 21-4.35-4.35"></path>
              </svg>
              <input
                type="text"
                placeholder="Buscar por nombre, DPI, teléfono o email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
            </div>
            <select
              value={filterEstado}
              onChange={(e) => setFilterEstado(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="todos">Todos los estados</option>
              <option value="activo">Activos</option>
              <option value="inactivo">Inactivos</option>
              <option value="fallecido">Fallecidos</option>
            </select>
          </div>

          <div className={styles.statsCards}>
            <div className={styles.statCard}>
              <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #3498db, #2980b9)' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
              </div>
              <div>
                <div className={styles.statNumber}>{pacientes.length}</div>
                <div className={styles.statLabel}>Total Pacientes</div>
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #2ecc71, #27ae60)' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
              </div>
              <div>
                <div className={styles.statNumber}>{pacientes.filter(p => p.estado === 'activo').length}</div>
                <div className={styles.statLabel}>Activos</div>
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #e74c3c, #c0392b)' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="15" y1="9" x2="9" y2="15"></line>
                  <line x1="9" y1="9" x2="15" y2="15"></line>
                </svg>
              </div>
              <div>
                <div className={styles.statNumber}>{pacientes.filter(p => p.estado === 'inactivo').length}</div>
                <div className={styles.statLabel}>Inactivos</div>
              </div>
            </div>
          </div>

          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Foto</th>
                  <th>Nombre Completo</th>
                  <th>DPI</th>
                  <th>Edad/Sexo</th>
                  <th>Contacto</th>
                  <th>Tipo Sangre</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredPacientes.map((paciente) => (
                  <tr key={paciente.id}>
                    <td>
                      <div className={styles.fotoCell}>
                        {paciente.foto ? (
                          <img 
                            src={`http://localhost:5003${paciente.foto}`} 
                            alt={paciente.nombre_completo}
                            className={styles.fotoImg}
                          />
                        ) : (
                          <div className={styles.fotoPlaceholder}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                              <circle cx="12" cy="7" r="4"></circle>
                            </svg>
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className={styles.nombreCell}>
                        <span className={styles.nombrePrincipal}>{paciente.nombre_completo}</span>
                        <span className={styles.codigoSecundario}>{paciente.codigo_paciente}</span>
                      </div>
                    </td>
                    <td>{paciente.dpi || 'N/A'}</td>
                    <td>
                      <div className={styles.edadSexoCell}>
                        <span>{paciente.edad || 0} años</span>
                        <span className={styles.sexoIcon}>{getSexoIcon(paciente.sexo)}</span>
                      </div>
                    </td>
                    <td>
                      <div className={styles.contactoCell}>
                        {paciente.telefono_principal && (
                          <span>📞 {paciente.telefono_principal}</span>
                        )}
                        {paciente.email && (
                          <span>📧 {paciente.email}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      {paciente.tipo_sangre ? (
                        <span className={styles.tipoSangreBadge}>{paciente.tipo_sangre}</span>
                      ) : (
                        <span className={styles.noData}>N/A</span>
                      )}
                    </td>
                    <td>
                      <button
                        onClick={() => handleToggleStatus(paciente.id, paciente.estado)}
                        className={`${styles.estadoBadge} ${getEstadoBadgeClass(paciente.estado)}`}
                      >
                        {paciente.estado.charAt(0).toUpperCase() + paciente.estado.slice(1)}
                      </button>
                    </td>
                    <td>
                      <div className={styles.actions}>
                        <button
                          onClick={() => handleView(paciente.id)}
                          className={styles.iconBtn}
                          title="Ver detalles"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                            <circle cx="12" cy="12" r="3"></circle>
                          </svg>
                        </button>
                        <button
                          onClick={() => handleEdit(paciente.id)}
                          className={styles.iconBtn}
                          title="Editar"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(paciente.id)}
                          className={styles.iconBtn}
                          title="Eliminar"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {filteredPacientes.length === 0 && (
              <div className={styles.noData}>
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <line x1="18" y1="8" x2="23" y2="13"></line>
                  <line x1="23" y1="8" x2="18" y2="13"></line>
                </svg>
                <p>No se encontraron pacientes</p>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {toast.show && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast({ ...toast, show: false })}
        />
      )}
    </div>
  );
}
