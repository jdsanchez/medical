'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Sidebar from '@/components/Dashboard/Sidebar/Sidebar';
import DashboardHeader from '@/components/Dashboard/DashboardHeader/DashboardHeader';
import Toast from '@/components/Toast/Toast';
import dashboardStyles from '../../dashboard.module.css';
import styles from './form.module.css';
import { salasService } from '@/services/salas.service';
import establecimientosService from '@/services/establecimientos.service';
import { usuariosService } from '@/services/usuarios.service';

export default function SalaFormPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const isEditMode = !!id;

  const [loading, setLoading] = useState(false);
  const [establecimientos, setEstablecimientos] = useState<any[]>([]);
  const [medicos, setMedicos] = useState<any[]>([]);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null);
  
  const [formData, setFormData] = useState({
    numero: '',
    tipo: 'habitacion',
    establecimiento_id: '',
    medico_id: '',
    capacidad: '1',
    disponible: true,
    piso: '',
    descripcion: '',
    equipamiento: '',
    precio_dia: '',
    estado: true
  });

  useEffect(() => {
    loadEstablecimientos();
    loadMedicos();
    if (isEditMode) {
      loadSala();
    }
  }, [id]);

  const loadEstablecimientos = async () => {
    try {
      const response = await establecimientosService.getAll();
      setEstablecimientos(response.data || []);
    } catch (error) {
      console.error('Error al cargar establecimientos:', error);
    }
  };

  const loadMedicos = async () => {
    try {
      const response = await usuariosService.getAll();
      const medicosData = response.filter((u: any) => u.rol === 'medico');
      setMedicos(medicosData || []);
    } catch (error) {
      console.error('Error al cargar médicos:', error);
    }
  };

  const loadSala = async () => {
    try {
      setLoading(true);
      const sala = await salasService.getById(Number(id));
      setFormData({
        numero: sala.numero || '',
        tipo: sala.tipo || 'habitacion',
        establecimiento_id: sala.establecimiento_id || '',
        medico_id: sala.medico_id || '',
        capacidad: sala.capacidad?.toString() || '1',
        disponible: sala.disponible ?? true,
        piso: sala.piso || '',
        descripcion: sala.descripcion || '',
        equipamiento: sala.equipamiento || '',
        precio_dia: sala.precio_dia || '',
        estado: sala.estado ?? true
      });
    } catch (error) {
      console.error('Error al cargar sala:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      const dataToSend = {
        ...formData,
        capacidad: parseInt(formData.capacidad),
        establecimiento_id: formData.establecimiento_id || null,
        medico_id: formData.medico_id || null,
        precio_dia: formData.precio_dia ? parseFloat(formData.precio_dia) : null
      };

      if (isEditMode) {
        await salasService.update(Number(id), dataToSend);
        setToast({ message: 'Sala actualizada exitosamente', type: 'success' });
      } else {
        await salasService.create(dataToSend);
        setToast({ message: 'Sala creada exitosamente', type: 'success' });
      }

      setTimeout(() => {
        router.push('/dashboard/salas');
      }, 1500);
    } catch (error) {
      console.error('Error al guardar sala:', error);
      setToast({ message: 'Error al guardar la sala', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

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
          <div className={styles.formHeader}>
            <div>
              <h1 className={styles.title}>
                {isEditMode ? 'Editar Sala' : 'Nueva Sala'}
              </h1>
              <p className={styles.subtitle}>
                {isEditMode ? 'Actualiza la información de la sala' : 'Registra una nueva sala en el sistema'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => router.push('/dashboard/salas')}
              className={styles.backButton}
            >
              ← Volver
            </button>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            {/* Preview del número */}
            <div className={styles.numeroPreview}>
              <div className={styles.previewLabel}>Vista previa del número:</div>
              <div className={styles.numeroGrande}>
                {formData.numero || '---'}
              </div>
            </div>

            <div className={styles.formGrid}>
              {/* Número */}
              <div className={styles.formGroup}>
                <label className={styles.label}>
                  Número de Sala <span className={styles.required}>*</span>
                </label>
                <input
                  type="text"
                  name="numero"
                  value={formData.numero}
                  onChange={handleChange}
                  className={styles.input}
                  placeholder="Ej: 101, 202, C01"
                  required
                />
              </div>

              {/* Tipo */}
              <div className={styles.formGroup}>
                <label className={styles.label}>
                  Tipo de Sala <span className={styles.required}>*</span>
                </label>
                <select
                  name="tipo"
                  value={formData.tipo}
                  onChange={handleChange}
                  className={styles.select}
                  required
                >
                  <option value="habitacion">Habitación</option>
                  <option value="cirugia">Cirugía</option>
                  <option value="emergencia">Emergencia</option>
                  <option value="uci">UCI</option>
                  <option value="consulta">Consulta</option>
                </select>
              </div>

              {/* Establecimiento */}
              <div className={styles.formGroup}>
                <label className={styles.label}>
                  Establecimiento
                </label>
                <select
                  name="establecimiento_id"
                  value={formData.establecimiento_id}
                  onChange={handleChange}
                  className={styles.select}
                >
                  <option value="">Sin establecimiento</option>
                  {establecimientos.map((est) => (
                    <option key={est.id} value={est.id}>
                      {est.nombre}
                    </option>
                  ))}
                </select>
              </div>

              {/* Médico Asignado */}
              <div className={styles.formGroup}>
                <label className={styles.label}>
                  Médico Asignado
                </label>
                <select
                  name="medico_id"
                  value={formData.medico_id}
                  onChange={handleChange}
                  className={styles.select}
                >
                  <option value="">Sin médico asignado</option>
                  {medicos.map((medico) => (
                    <option key={medico.id} value={medico.id}>
                      {medico.nombre}
                    </option>
                  ))}
                </select>
              </div>

              {/* Capacidad */}
              <div className={styles.formGroup}>
                <label className={styles.label}>
                  Capacidad (personas) <span className={styles.required}>*</span>
                </label>
                <input
                  type="number"
                  name="capacidad"
                  value={formData.capacidad}
                  onChange={handleChange}
                  className={styles.input}
                  min="1"
                  required
                />
              </div>

              {/* Piso */}
              <div className={styles.formGroup}>
                <label className={styles.label}>
                  Piso
                </label>
                <input
                  type="text"
                  name="piso"
                  value={formData.piso}
                  onChange={handleChange}
                  className={styles.input}
                  placeholder="Ej: 1, 2, Planta baja"
                />
              </div>

              {/* Precio por día */}
              <div className={styles.formGroup}>
                <label className={styles.label}>
                  Precio por Día (opcional)
                </label>
                <input
                  type="number"
                  name="precio_dia"
                  value={formData.precio_dia}
                  onChange={handleChange}
                  className={styles.input}
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                />
              </div>

              {/* Descripción - Full Width */}
              <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                <label className={styles.label}>
                  Descripción
                </label>
                <textarea
                  name="descripcion"
                  value={formData.descripcion}
                  onChange={handleChange}
                  className={styles.textarea}
                  rows={3}
                  placeholder="Describe las características de la sala"
                />
              </div>

              {/* Equipamiento - Full Width */}
              <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                <label className={styles.label}>
                  Equipamiento
                </label>
                <textarea
                  name="equipamiento"
                  value={formData.equipamiento}
                  onChange={handleChange}
                  className={styles.textarea}
                  rows={3}
                  placeholder="Lista el equipamiento disponible"
                />
              </div>

              {/* Checkboxes */}
              <div className={styles.formGroup}>
                <label className={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    name="disponible"
                    checked={formData.disponible}
                    onChange={handleChange}
                    className={styles.checkbox}
                  />
                  <span>Sala disponible</span>
                </label>
              </div>

              {isEditMode && (
                <div className={styles.formGroup}>
                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      name="estado"
                      checked={formData.estado}
                      onChange={handleChange}
                      className={styles.checkbox}
                    />
                    <span>Sala activa</span>
                  </label>
                </div>
              )}
            </div>

            {/* Botones */}
            <div className={styles.formActions}>
              <button
                type="button"
                onClick={() => router.push('/dashboard/salas')}
                className={styles.cancelButton}
                disabled={loading}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className={styles.submitButton}
                disabled={loading}
              >
                {loading ? 'Guardando...' : isEditMode ? 'Actualizar Sala' : 'Crear Sala'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
    </>
  );
}
