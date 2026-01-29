'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Dashboard/Sidebar/Sidebar';
import DashboardHeader from '@/components/Dashboard/DashboardHeader/DashboardHeader';
import Toast from '@/components/Toast/Toast';
import dashboardStyles from '../dashboard.module.css';
import styles from './salas.module.css';
import { salasService } from '@/services/salas.service';

export default function SalasPage() {
  const router = useRouter();
  const [salas, setSalas] = useState<any[]>([]);
  const [filteredSalas, setFilteredSalas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTipo, setFilterTipo] = useState('todos');
  const [filterDisponibilidad, setFilterDisponibilidad] = useState('todos');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null);

  useEffect(() => {
    loadSalas();
  }, []);

  useEffect(() => {
    filterSalas();
  }, [searchTerm, filterTipo, filterDisponibilidad, salas]);

  const loadSalas = async () => {
    try {
      setLoading(true);
      const response = await salasService.getAll();
      setSalas(response.data || []);
    } catch (error) {
      console.error('Error al cargar salas:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterSalas = () => {
    let filtered = [...salas];

    // Filtrar por búsqueda
    if (searchTerm) {
      filtered = filtered.filter(sala =>
        sala.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (sala.descripcion && sala.descripcion.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Filtrar por tipo
    if (filterTipo !== 'todos') {
      filtered = filtered.filter(sala => sala.tipo === filterTipo);
    }

    // Filtrar por disponibilidad
    if (filterDisponibilidad !== 'todos') {
      const disponible = filterDisponibilidad === 'disponible';
      filtered = filtered.filter(sala => sala.disponible === disponible);
    }

    setFilteredSalas(filtered);
  };

  const handleToggleDisponibilidad = async (id: number, disponible: boolean) => {
    try {
      await salasService.toggleDisponibilidad(id, !disponible);
      setToast({ 
        message: disponible ? 'Sala marcada como ocupada' : 'Sala marcada como disponible', 
        type: 'success' 
      });
      loadSalas();
    } catch (error) {
      console.error('Error al cambiar disponibilidad:', error);
      setToast({ message: 'Error al cambiar disponibilidad', type: 'error' });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Está seguro de eliminar esta sala?')) return;

    try {
      await salasService.delete(id);
      setToast({ message: 'Sala eliminada exitosamente', type: 'success' });
      loadSalas();
    } catch (error) {
      console.error('Error al eliminar sala:', error);
      setToast({ message: 'Error al eliminar sala', type: 'error' });
    }
  };

  const getTipoLabel = (tipo: string) => {
    const tipos: any = {
      habitacion: 'Habitación',
      cirugia: 'Cirugía',
      emergencia: 'Emergencia',
      uci: 'UCI',
      consulta: 'Consulta'
    };
    return tipos[tipo] || tipo;
  };

  if (loading) {
    return (
      <div className={dashboardStyles.dashboardLayout}>
        <Sidebar />
        <main className={dashboardStyles.mainContent}>
          <DashboardHeader />
          <div className={dashboardStyles.contentArea}>
            <div className={styles.loading}>Cargando salas...</div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
      <div className={dashboardStyles.dashboardLayout}>
      <Sidebar />
      <main className={dashboardStyles.mainContent}>
        <DashboardHeader />
        <div className={dashboardStyles.contentArea}>
          {/* Header */}
          <div className={styles.header}>
            <div>
              <h1 className={styles.title}>Gestión de Salas</h1>
              <p className={styles.subtitle}>
                Administración de salas, habitaciones y consultorios
              </p>
            </div>
            <button
              className={styles.addButton}
              onClick={() => router.push('/dashboard/salas/form')}
            >
              <span className={styles.addIcon}>+</span>
              Nueva Sala
            </button>
          </div>

          {/* Filtros */}
          <div className={styles.filters}>
            <div className={styles.searchBox}>
              <input
                type="text"
                placeholder="Buscar por número o descripción..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
            </div>

            <select
              value={filterTipo}
              onChange={(e) => setFilterTipo(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="todos">Todos los tipos</option>
              <option value="habitacion">Habitación</option>
              <option value="cirugia">Cirugía</option>
              <option value="emergencia">Emergencia</option>
              <option value="uci">UCI</option>
              <option value="consulta">Consulta</option>
            </select>

            <select
              value={filterDisponibilidad}
              onChange={(e) => setFilterDisponibilidad(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="todos">Todas</option>
              <option value="disponible">Disponibles</option>
              <option value="ocupado">Ocupadas</option>
            </select>
          </div>

          {/* Grid de salas */}
          <div className={styles.salasGrid}>
            {filteredSalas.map((sala) => (
              <div key={sala.id} className={`${styles.salaCard} ${!sala.disponible ? styles.ocupada : ''}`}>
                {/* Número grande */}
                <div className={styles.numeroGrande}>
                  {sala.numero}
                </div>

                {/* Información */}
                <div className={styles.salaInfo}>
                  <div className={styles.salaHeader}>
                    <span className={`${styles.tipoBadge} ${styles[`tipo-${sala.tipo}`]}`}>
                      {getTipoLabel(sala.tipo)}
                    </span>
                    <span className={`${styles.estadoBadge} ${sala.disponible ? styles.disponible : styles.ocupada}`}>
                      {sala.disponible ? '🟢 Disponible' : '🔴 Ocupada'}
                    </span>
                  </div>

                  {sala.piso && (
                    <div className={styles.detalle}>
                      <strong>Piso:</strong> {sala.piso}
                    </div>
                  )}

                  <div className={styles.detalle}>
                    <strong>Capacidad:</strong> {sala.capacidad} {sala.capacidad === 1 ? 'persona' : 'personas'}
                  </div>

                  {sala.establecimiento_nombre && (
                    <div className={styles.detalle}>
                      <strong>Establecimiento:</strong> {sala.establecimiento_nombre}
                    </div>
                  )}

                  {sala.medico_nombre && (
                    <div className={styles.detalle}>
                      <strong>Médico:</strong> 👨‍⚕️ {sala.medico_nombre}
                    </div>
                  )}

                  {sala.descripcion && (
                    <div className={styles.descripcion}>
                      {sala.descripcion}
                    </div>
                  )}

                  {sala.precio_dia && (
                    <div className={styles.precio}>
                      ${sala.precio_dia}/día
                    </div>
                  )}
                </div>

                {/* Acciones */}
                <div className={styles.salaActions}>
                  <button
                    className={styles.toggleButton}
                    onClick={() => handleToggleDisponibilidad(sala.id, sala.disponible)}
                    title={sala.disponible ? 'Marcar como ocupada' : 'Marcar como disponible'}
                  >
                    {sala.disponible ? '🔒 Ocupar' : '🔓 Liberar'}
                  </button>
                  <button
                    className={styles.editButton}
                    onClick={() => router.push(`/dashboard/salas/form?id=${sala.id}`)}
                  >
                    ✏️ Editar
                  </button>
                  <button
                    className={styles.deleteButton}
                    onClick={() => handleDelete(sala.id)}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredSalas.length === 0 && (
            <div className={styles.emptyState}>
              <p>No se encontraron salas</p>
            </div>
          )}
        </div>
      </main>
    </div>
    </>
  );
}
