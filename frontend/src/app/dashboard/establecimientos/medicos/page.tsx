'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Sidebar from '@/components/Dashboard/Sidebar/Sidebar';
import DashboardHeader from '@/components/Dashboard/DashboardHeader/DashboardHeader';
import establecimientosService from '@/services/establecimientos.service';
import dashboardStyles from '../../dashboard.module.css';
import styles from './MedicosEstablecimiento.module.css';

export default function MedicosEstablecimientoPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const establecimientoId = searchParams.get('id');
  const establecimientoNombre = searchParams.get('nombre');

  const [medicos, setMedicos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (establecimientoId) {
      cargarMedicos();
    }
  }, [establecimientoId]);

  const cargarMedicos = async () => {
    try {
      setLoading(true);
      const response = await establecimientosService.getMedicosByEstablecimiento(Number(establecimientoId));
      setMedicos(response.data);
    } catch (error) {
      console.error('Error al cargar médicos:', error);
      alert('Error al cargar médicos');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.push('/dashboard/establecimientos');
  };

  const handleVerPerfil = (medicoId: number) => {
    router.push(`/dashboard/usuarios/form?id=${medicoId}`);
  };

  if (loading) {
    return (
      <div className={dashboardStyles.dashboardLayout}>
        <Sidebar />
        <div className={dashboardStyles.mainContent}>
          <DashboardHeader />
          <div className={styles.loading}>Cargando médicos...</div>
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
            <div className={styles.headerLeft}>
              <button onClick={handleBack} className={styles.btnBack}>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="19" y1="12" x2="5" y2="12"></line>
                  <polyline points="12 19 5 12 12 5"></polyline>
                </svg>
                Volver
              </button>
              <div>
                <h1 className={styles.title}>Médicos Asignados</h1>
                <p className={styles.subtitle}>{establecimientoNombre}</p>
              </div>
            </div>
            <div className={styles.statsCard}>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              <div>
                <span className={styles.statsNumber}>{medicos.length}</span>
                <span className={styles.statsLabel}>Médicos</span>
              </div>
            </div>
          </div>

          {medicos.length > 0 ? (
            <div className={styles.medicosGrid}>
              {medicos.map((medico) => (
                <div key={medico.id} className={styles.medicoCard}>
                  <div className={styles.medicoHeader}>
                    <div className={styles.medicoAvatar}>
                      {medico.foto ? (
                        <img 
                          src={`http://localhost:5003${medico.foto}`} 
                          alt={medico.nombre}
                          className={styles.medicoFoto}
                        />
                      ) : (
                        <div className={styles.medicoPlaceholder}>
                          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                            <circle cx="12" cy="7" r="4"></circle>
                          </svg>
                        </div>
                      )}
                    </div>
                    <span className={`${styles.medicoEstado} ${medico.activo ? styles.activo : styles.inactivo}`}>
                      {medico.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>

                  <div className={styles.medicoBody}>
                    <h3 className={styles.medicoNombre}>{medico.nombre}</h3>
                    
                    <div className={styles.medicoDetails}>
                      <div className={styles.detailItem}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                          <circle cx="9" cy="7" r="4"></circle>
                          <line x1="9" y1="11" x2="9" y2="17"></line>
                          <line x1="6" y1="14" x2="12" y2="14"></line>
                        </svg>
                        <span>Código: {medico.codigo}</span>
                      </div>

                      {medico.numero_colegiado && (
                        <div className={styles.detailItem}>
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                            <line x1="12" y1="18" x2="12" y2="12"></line>
                            <line x1="9" y1="15" x2="15" y2="15"></line>
                          </svg>
                          <span>Col. {medico.numero_colegiado}</span>
                        </div>
                      )}

                      <div className={styles.detailItem}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                          <polyline points="22,6 12,13 2,6"></polyline>
                        </svg>
                        <span>{medico.correo}</span>
                      </div>

                      {medico.telefono && (
                        <div className={styles.detailItem}>
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                          </svg>
                          <span>{medico.telefono}</span>
                        </div>
                      )}

                      {medico.dpi && (
                        <div className={styles.detailItem}>
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                          </svg>
                          <span>DPI: {medico.dpi}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className={styles.medicoFooter}>
                    <button 
                      onClick={() => handleVerPerfil(medico.id)}
                      className={styles.btnPerfil}
                    >
                      Ver Perfil
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                        <polyline points="12 5 19 12 12 19"></polyline>
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.noMedicos}>
              <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <line x1="18" y1="8" x2="23" y2="13"></line>
                <line x1="23" y1="8" x2="18" y2="13"></line>
              </svg>
              <h3>No hay médicos asignados</h3>
              <p>Este establecimiento aún no tiene médicos asignados</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
