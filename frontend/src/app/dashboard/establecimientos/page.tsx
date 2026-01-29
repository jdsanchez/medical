'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Dashboard/Sidebar/Sidebar';
import DashboardHeader from '@/components/Dashboard/DashboardHeader/DashboardHeader';
import establecimientosService, { Establecimiento } from '@/services/establecimientos.service';
import dashboardStyles from '../dashboard.module.css';
import styles from './EstablecimientosPage.module.css';

export default function EstablecimientosPage() {
  const router = useRouter();
  const [establecimientos, setEstablecimientos] = useState<Establecimiento[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFotosModal, setShowFotosModal] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [selectedEstablecimiento, setSelectedEstablecimiento] = useState<Establecimiento | null>(null);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const establecimientosRes = await establecimientosService.getAll();
      setEstablecimientos(establecimientosRes.data);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      alert('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleShowMedicos = (est: Establecimiento) => {
    router.push(`/dashboard/establecimientos/medicos?id=${est.id}&nombre=${encodeURIComponent(est.nombre)}`);
  };

  const handleCreate = () => {
    router.push('/dashboard/establecimientos/form');
  };

  const handleEdit = (id: number) => {
    router.push(`/dashboard/establecimientos/form?id=${id}`);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este establecimiento?')) return;
    
    try {
      await establecimientosService.delete(id);
      alert('Establecimiento eliminado exitosamente');
      cargarDatos();
    } catch (error) {
      console.error('Error al eliminar:', error);
      alert('Error al eliminar establecimiento');
    }
  };

  const handleToggleStatus = async (id: number) => {
    try {
      await establecimientosService.toggleStatus(id);
      cargarDatos();
    } catch (error) {
      console.error('Error al cambiar estado:', error);
      alert('Error al cambiar estado');
    }
  };

  const handleDeleteFoto = async (establecimientoId: number, fotoUrl: string) => {
    if (!confirm('¿Estás seguro de eliminar esta foto?')) return;
    
    try {
      await establecimientosService.deleteFoto(establecimientoId, fotoUrl);
      cargarDatos();
      if (selectedEstablecimiento?.id === establecimientoId) {
        const updated = await establecimientosService.getById(establecimientoId);
        setSelectedEstablecimiento(updated.data);
      }
    } catch (error) {
      console.error('Error al eliminar foto:', error);
      alert('Error al eliminar foto');
    }
  };

  const abrirModalFotos = (establecimiento: Establecimiento) => {
    setSelectedEstablecimiento(establecimiento);
    setShowFotosModal(true);
  };

  const getTipoLabel = (tipo: string) => {
    const labels: Record<string, string> = {
      hospital: 'Hospital',
      clinica: 'Clínica',
      sanatorio: 'Sanatorio'
    };
    return labels[tipo] || tipo;
  };

  const getTipoColor = (tipo: string) => {
    const colors: Record<string, string> = {
      hospital: '#3498db',
      clinica: '#2ecc71',
      sanatorio: '#9b59b6'
    };
    return colors[tipo] || '#95a5a6';
  };

  if (loading) {
    return (
      <div className={dashboardStyles.dashboardLayout}>
        <Sidebar />
        <div className={dashboardStyles.mainContent}>
          <DashboardHeader />
          <div className={styles.loading}>Cargando...</div>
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
              <h1 className={styles.title}>Gestión de Establecimientos</h1>
              <p className={styles.subtitle}>Administra hospitales, clínicas y sanatorios</p>
            </div>
            <button onClick={handleCreate} className={styles.btnPrimary}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              Nuevo Establecimiento
            </button>
          </div>

          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Logo</th>
                  <th>Tipo</th>
                  <th>Nombre</th>
                  <th>Encargado</th>
                  <th>Médicos</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {establecimientos.map((est) => (
                  <tr key={est.id}>
                    <td>
                      <div className={styles.logoCell}>
                        {est.logo ? (
                          <img 
                            src={`http://localhost:5003${est.logo}`} 
                            alt={est.nombre}
                            className={styles.logoImg}
                          />
                        ) : (
                          <div className={styles.logoPlaceholder}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                              <polyline points="9 22 9 12 15 12 15 22"></polyline>
                            </svg>
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <span 
                        className={styles.tipoBadge}
                        style={{ backgroundColor: getTipoColor(est.tipo) }}
                      >
                        {getTipoLabel(est.tipo)}
                      </span>
                    </td>
                    <td className={styles.nombreCell}>{est.nombre}</td>
                    <td>
                      {est.encargado_nombre ? (
                        <div className={styles.encargadoCell}>
                          {est.encargado_nombre}
                        </div>
                      ) : (
                        <span className={styles.sinEncargado}>Sin asignar</span>
                      )}
                    </td>
                    <td>
                      <button 
                        className={styles.medicosCell}
                        onClick={() => handleShowMedicos(est)}
                        title="Ver médicos asignados"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                          <circle cx="9" cy="7" r="4"></circle>
                          <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                          <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                          <line x1="9" y1="11" x2="9" y2="17"></line>
                          <line x1="6" y1="14" x2="12" y2="14"></line>
                        </svg>
                        <span className={styles.medicosCount}>{est.cantidad_medicos || 0}</span>
                      </button>
                    </td>
                    <td>
                      <button
                        onClick={() => handleToggleStatus(est.id)}
                        className={`${styles.estadoBtn} ${est.estado ? styles.activo : styles.inactivo}`}
                      >
                        {est.estado ? 'Activo' : 'Inactivo'}
                      </button>
                    </td>
                    <td>
                      <div className={styles.actions}>
                        <button
                          onClick={() => {
                            setSelectedEstablecimiento(est);
                            setShowInfoModal(true);
                          }}
                          className={styles.iconBtn}
                          title="Ver información"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                            <circle cx="12" cy="12" r="3"></circle>
                          </svg>
                        </button>
                        <button
                          onClick={() => abrirModalFotos(est)}
                          className={styles.iconBtn}
                          title="Ver fotos"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                            <circle cx="8.5" cy="8.5" r="1.5"></circle>
                            <polyline points="21 15 16 10 5 21"></polyline>
                          </svg>
                        </button>
                        <button
                          onClick={() => handleEdit(est.id)}
                          className={styles.iconBtn}
                          title="Editar"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(est.id)}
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
          </div>
        </div>
      </div>

      {/* Modal Crear/Editar - REMOVED: Now uses dedicated /form page */}

      {/* Modal Fotos */}
      {showFotosModal && selectedEstablecimiento && (
        <div className={styles.modalOverlay} onClick={() => setShowFotosModal(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>Fotos de {selectedEstablecimiento.nombre}</h2>
              <button onClick={() => setShowFotosModal(false)} className={styles.closeBtn}>×</button>
            </div>
            
            <div className={styles.fotosGrid}>
              {selectedEstablecimiento.fotos && selectedEstablecimiento.fotos.length > 0 ? (
                selectedEstablecimiento.fotos.map((foto, index) => (
                  <div key={index} className={styles.fotoItem}>
                    <img 
                      src={`http://localhost:5003${foto}`} 
                      alt={`Foto ${index + 1}`}
                    />
                    <button
                      onClick={() => handleDeleteFoto(selectedEstablecimiento.id, foto)}
                      className={styles.deleteFotoBtn}
                      title="Eliminar foto"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                      </svg>
                    </button>
                  </div>
                ))
              ) : (
                <div className={styles.noFotos}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                    <circle cx="8.5" cy="8.5" r="1.5"></circle>
                    <polyline points="21 15 16 10 5 21"></polyline>
                  </svg>
                  <p>No hay fotos disponibles</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Información */}
      {showInfoModal && selectedEstablecimiento && (
        <div className={styles.modalOverlay} onClick={() => setShowInfoModal(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>Información de {selectedEstablecimiento.nombre}</h2>
              <button onClick={() => setShowInfoModal(false)} className={styles.closeBtn}>×</button>
            </div>
            
            <div className={styles.infoContent}>
              <div className={styles.infoSection}>
                <h3>Datos Generales</h3>
                <div className={styles.infoGrid}>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Tipo:</span>
                    <span 
                      className={styles.tipoBadge}
                      style={{ backgroundColor: getTipoColor(selectedEstablecimiento.tipo) }}
                    >
                      {getTipoLabel(selectedEstablecimiento.tipo)}
                    </span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Estado:</span>
                    <span className={`${styles.estadoBadge} ${selectedEstablecimiento.estado ? styles.activo : styles.inactivo}`}>
                      {selectedEstablecimiento.estado ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>
                  <div className={styles.infoItem} style={{gridColumn: '1 / -1'}}>
                    <span className={styles.infoLabel}>Dirección:</span>
                    <span className={styles.infoValue}>{selectedEstablecimiento.direccion}</span>
                  </div>
                  {selectedEstablecimiento.ubicacion_maps && (
                    <div className={styles.infoItem} style={{gridColumn: '1 / -1'}}>
                      <span className={styles.infoLabel}>Ubicación:</span>
                      <a 
                        href={selectedEstablecimiento.ubicacion_maps} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className={styles.linkButton}
                      >
                        📍 Ver en Mapa
                      </a>
                    </div>
                  )}
                </div>
              </div>

              <div className={styles.infoSection}>
                <h3>Contacto</h3>
                <div className={styles.infoGrid}>
                  {selectedEstablecimiento.telefono && (
                    <div className={styles.infoItem}>
                      <span className={styles.infoLabel}>Teléfono:</span>
                      <span className={styles.infoValue}>📞 {selectedEstablecimiento.telefono}</span>
                    </div>
                  )}
                  {selectedEstablecimiento.celular && (
                    <div className={styles.infoItem}>
                      <span className={styles.infoLabel}>Celular:</span>
                      <span className={styles.infoValue}>📱 {selectedEstablecimiento.celular}</span>
                    </div>
                  )}
                  {selectedEstablecimiento.whatsapp && (
                    <div className={styles.infoItem}>
                      <span className={styles.infoLabel}>WhatsApp:</span>
                      <span className={styles.infoValue}>💬 {selectedEstablecimiento.whatsapp}</span>
                    </div>
                  )}
                </div>
              </div>

              {selectedEstablecimiento.redes_sociales && Object.values(selectedEstablecimiento.redes_sociales).some(v => v) && (
                <div className={styles.infoSection}>
                  <h3>Redes Sociales</h3>
                  <div className={styles.socialLinks}>
                    {selectedEstablecimiento.redes_sociales.facebook && (
                      <a href={selectedEstablecimiento.redes_sociales.facebook} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                        📘 Facebook
                      </a>
                    )}
                    {selectedEstablecimiento.redes_sociales.instagram && (
                      <a href={selectedEstablecimiento.redes_sociales.instagram} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                        📷 Instagram
                      </a>
                    )}
                    {selectedEstablecimiento.redes_sociales.twitter && (
                      <a href={selectedEstablecimiento.redes_sociales.twitter} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                        🐦 Twitter
                      </a>
                    )}
                    {selectedEstablecimiento.redes_sociales.linkedin && (
                      <a href={selectedEstablecimiento.redes_sociales.linkedin} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                        💼 LinkedIn
                      </a>
                    )}
                    {selectedEstablecimiento.redes_sociales.website && (
                      <a href={selectedEstablecimiento.redes_sociales.website} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                        🌐 Sitio Web
                      </a>
                    )}
                  </div>
                </div>
              )}

              {selectedEstablecimiento.encargado_nombre && (
                <div className={styles.infoSection}>
                  <h3>Encargado</h3>
                  <div className={styles.infoGrid}>
                    <div className={styles.infoItem}>
                      <span className={styles.infoLabel}>Nombre:</span>
                      <span className={styles.infoValue}>{selectedEstablecimiento.encargado_nombre}</span>
                    </div>
                    <div className={styles.infoItem}>
                      <span className={styles.infoLabel}>Correo:</span>
                      <span className={styles.infoValue}>{selectedEstablecimiento.encargado_correo}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
