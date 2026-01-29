'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Sidebar from '@/components/Dashboard/Sidebar/Sidebar';
import DashboardHeader from '@/components/Dashboard/DashboardHeader/DashboardHeader';
import Toast from '@/components/Toast/Toast';
import informacionMedicaService, {
  InformacionMedica,
  Estudio,
  Certificacion,
  Idioma,
  HorarioAtencion
} from '@/services/informacion-medica.service';
import dashboardStyles from '../../dashboard.module.css';
import styles from './InfoMedicaPage.module.css';

export default function InfoMedicaPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const usuarioId = searchParams.get('userId');

  const [loading, setLoading] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null);

  const [formData, setFormData] = useState({
    especialidad: '',
    subespecialidad: '',
    numero_colegiado: '',
    universidad: '',
    anio_graduacion: '',
    experiencia_anos: '',
    areas_interes: '',
    publicaciones: '',
    premios_reconocimientos: ''
  });

  const [estudios, setEstudios] = useState<Estudio[]>([]);
  const [certificaciones, setCertificaciones] = useState<Certificacion[]>([]);
  const [idiomas, setIdiomas] = useState<Idioma[]>([]);

  useEffect(() => {
    if (usuarioId) {
      loadInformacionMedica();
    } else {
      alert('ID de usuario no proporcionado');
      router.back();
    }
  }, [usuarioId]);

  const loadInformacionMedica = async () => {
    try {
      const data = await informacionMedicaService.getByUserId(Number(usuarioId));
      
      if (data) {
        setIsEditMode(true);
        setFormData({
          especialidad: data.especialidad || '',
          subespecialidad: data.subespecialidad || '',
          numero_colegiado: data.numero_colegiado || '',
          universidad: data.universidad || '',
          anio_graduacion: data.anio_graduacion?.toString() || '',
          experiencia_anos: data.experiencia_anos?.toString() || '',
          areas_interes: data.areas_interes || '',
          publicaciones: data.publicaciones || '',
          premios_reconocimientos: data.premios_reconocimientos || ''
        });

        if (data.estudios && Array.isArray(data.estudios)) {
          setEstudios(data.estudios);
        }
        if (data.certificaciones && Array.isArray(data.certificaciones)) {
          setCertificaciones(data.certificaciones);
        }
        if (data.idiomas && Array.isArray(data.idiomas)) {
          setIdiomas(data.idiomas);
        }
      }

      setLoading(false);
    } catch (error: any) {
      if (error.response?.status === 404) {
        setLoading(false);
      } else {
        console.error('Error al cargar información médica:', error);
        alert('Error al cargar la información');
        router.back();
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Estudios
  const addEstudio = () => {
    setEstudios([...estudios, { titulo: '', institucion: '', año: '' }]);
  };

  const removeEstudio = (index: number) => {
    setEstudios(estudios.filter((_, i) => i !== index));
  };

  const updateEstudio = (index: number, field: keyof Estudio, value: string) => {
    const newEstudios = [...estudios];
    newEstudios[index][field] = value;
    setEstudios(newEstudios);
  };

  // Certificaciones
  const addCertificacion = () => {
    setCertificaciones([...certificaciones, { nombre: '', institucion: '', año: '' }]);
  };

  const removeCertificacion = (index: number) => {
    setCertificaciones(certificaciones.filter((_, i) => i !== index));
  };

  const updateCertificacion = (index: number, field: keyof Certificacion, value: string) => {
    const newCertificaciones = [...certificaciones];
    newCertificaciones[index][field] = value;
    setCertificaciones(newCertificaciones);
  };

  // Idiomas
  const addIdioma = () => {
    setIdiomas([...idiomas, { idioma: '', nivel: 'basico' }]);
  };

  const removeIdioma = (index: number) => {
    setIdiomas(idiomas.filter((_, i) => i !== index));
  };

  const updateIdioma = (index: number, field: keyof Idioma, value: string) => {
    const newIdiomas = [...idiomas];
    newIdiomas[index][field] = value;
    setIdiomas(newIdiomas);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.especialidad.trim()) {
      alert('La especialidad es obligatoria');
      return;
    }

    try {
      const data: any = {
        usuario_id: Number(usuarioId),
        especialidad: formData.especialidad,
        subespecialidad: formData.subespecialidad || null,
        numero_colegiado: formData.numero_colegiado || null,
        universidad: formData.universidad || null,
        anio_graduacion: formData.anio_graduacion ? Number(formData.anio_graduacion) : null,
        experiencia_anos: formData.experiencia_anos ? Number(formData.experiencia_anos) : null,
        areas_interes: formData.areas_interes || null,
        publicaciones: formData.publicaciones || null,
        premios_reconocimientos: formData.premios_reconocimientos || null,
        estudios: estudios.length > 0 ? estudios : null,
        certificaciones: certificaciones.length > 0 ? certificaciones : null,
        idiomas: idiomas.length > 0 ? idiomas : null
      };

      if (isEditMode) {
        await informacionMedicaService.update(Number(usuarioId), data);
        setToast({ message: 'Información médica actualizada exitosamente', type: 'success' });
      } else {
        await informacionMedicaService.create(data);
        setToast({ message: 'Información médica creada exitosamente', type: 'success' });
      }

      setTimeout(() => {
        router.push('/dashboard/usuarios');
      }, 1500);
    } catch (error: any) {
      console.error('Error al guardar información médica:', error);
      setToast({ message: error.response?.data?.error || 'Error al guardar la información', type: 'error' });
    }
  };

  if (loading) {
    return (
      <div className={dashboardStyles.dashboardLayout}>
        <Sidebar />
        <main className={dashboardStyles.mainContent}>
          <DashboardHeader />
          <div className={dashboardStyles.contentArea}>
            <div className={styles.loading}>Cargando...</div>
          </div>
        </main>
      </div>
    );
  }

  const currentYear = new Date().getFullYear();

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
          <div className={styles.header}>
            <div>
              <h1 className={styles.title}>
                {isEditMode ? 'Editar Información Médica' : 'Nueva Información Médica'}
              </h1>
              <p className={styles.subtitle}>
                {isEditMode 
                  ? 'Actualiza la información profesional del médico' 
                  : 'Completa la información profesional del médico'}
              </p>
            </div>
            <button 
              type="button" 
              onClick={() => router.back()} 
              className={styles.btnBack}
            >
              ← Volver
            </button>
          </div>

          <form onSubmit={handleSubmit} className={styles.formCard}>
            {/* Datos Profesionales */}
            <div className={styles.section}>
              <h3>🩺 Datos Profesionales</h3>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label htmlFor="especialidad">Especialidad *</label>
                  <input
                    id="especialidad"
                    type="text"
                    name="especialidad"
                    value={formData.especialidad}
                    onChange={handleInputChange}
                    placeholder="Ej: Cardiología"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="subespecialidad">Subespecialidad</label>
                  <input
                    id="subespecialidad"
                    type="text"
                    name="subespecialidad"
                    value={formData.subespecialidad}
                    onChange={handleInputChange}
                    placeholder="Ej: Cardiología Intervencionista"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="numero_colegiado">Número de Colegiado</label>
                  <input
                    id="numero_colegiado"
                    type="text"
                    name="numero_colegiado"
                    value={formData.numero_colegiado}
                    onChange={handleInputChange}
                    placeholder="12345"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="experiencia_anos">Años de Experiencia</label>
                  <input
                    id="experiencia_anos"
                    type="number"
                    name="experiencia_anos"
                    value={formData.experiencia_anos}
                    onChange={handleInputChange}
                    placeholder="10"
                    min="0"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="universidad">Universidad</label>
                  <input
                    id="universidad"
                    type="text"
                    name="universidad"
                    value={formData.universidad}
                    onChange={handleInputChange}
                    placeholder="Universidad San Carlos de Guatemala"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="anio_graduacion">Año de Graduación</label>
                  <input
                    id="anio_graduacion"
                    type="number"
                    name="anio_graduacion"
                    value={formData.anio_graduacion}
                    onChange={handleInputChange}
                    placeholder={currentYear.toString()}
                    min="1950"
                    max={currentYear}
                  />
                </div>
              </div>
            </div>

            {/* Estudios */}
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h3>🎓 Estudios de Posgrado</h3>
                <button type="button" onClick={addEstudio} className={styles.btnAdd}>
                  + Agregar Estudio
                </button>
              </div>
              {estudios.length === 0 ? (
                <p className={styles.emptyMessage}>No hay estudios agregados</p>
              ) : (
                <div className={styles.arrayList}>
                  {estudios.map((estudio, index) => (
                    <div key={index} className={styles.arrayItem}>
                      <div className={styles.arrayItemHeader}>
                        <span>Estudio {index + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeEstudio(index)}
                          className={styles.btnRemove}
                        >
                          ✕
                        </button>
                      </div>
                      <div className={styles.formGrid}>
                        <div className={styles.formGroup}>
                          <label>Título</label>
                          <input
                            type="text"
                            value={estudio.titulo}
                            onChange={(e) => updateEstudio(index, 'titulo', e.target.value)}
                            placeholder="Ej: Maestría en Cardiología"
                          />
                        </div>
                        <div className={styles.formGroup}>
                          <label>Institución</label>
                          <input
                            type="text"
                            value={estudio.institucion}
                            onChange={(e) => updateEstudio(index, 'institucion', e.target.value)}
                            placeholder="Nombre de la institución"
                          />
                        </div>
                        <div className={styles.formGroup}>
                          <label>Año</label>
                          <input
                            type="number"
                            value={estudio.año}
                            onChange={(e) => updateEstudio(index, 'año', e.target.value)}
                            placeholder={currentYear.toString()}
                            min="1950"
                            max={currentYear}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Certificaciones */}
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h3>📜 Certificaciones</h3>
                <button type="button" onClick={addCertificacion} className={styles.btnAdd}>
                  + Agregar Certificación
                </button>
              </div>
              {certificaciones.length === 0 ? (
                <p className={styles.emptyMessage}>No hay certificaciones agregadas</p>
              ) : (
                <div className={styles.arrayList}>
                  {certificaciones.map((cert, index) => (
                    <div key={index} className={styles.arrayItem}>
                      <div className={styles.arrayItemHeader}>
                        <span>Certificación {index + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeCertificacion(index)}
                          className={styles.btnRemove}
                        >
                          ✕
                        </button>
                      </div>
                      <div className={styles.formGrid}>
                        <div className={styles.formGroup}>
                          <label>Nombre</label>
                          <input
                            type="text"
                            value={cert.nombre}
                            onChange={(e) => updateCertificacion(index, 'nombre', e.target.value)}
                            placeholder="Nombre de la certificación"
                          />
                        </div>
                        <div className={styles.formGroup}>
                          <label>Institución</label>
                          <input
                            type="text"
                            value={cert.institucion}
                            onChange={(e) => updateCertificacion(index, 'institucion', e.target.value)}
                            placeholder="Nombre de la institución"
                          />
                        </div>
                        <div className={styles.formGroup}>
                          <label>Año</label>
                          <input
                            type="number"
                            value={cert.año}
                            onChange={(e) => updateCertificacion(index, 'año', e.target.value)}
                            placeholder={currentYear.toString()}
                            min="1950"
                            max={currentYear}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Idiomas */}
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h3>🌐 Idiomas</h3>
                <button type="button" onClick={addIdioma} className={styles.btnAdd}>
                  + Agregar Idioma
                </button>
              </div>
              {idiomas.length === 0 ? (
                <p className={styles.emptyMessage}>No hay idiomas agregados</p>
              ) : (
                <div className={styles.arrayList}>
                  {idiomas.map((idioma, index) => (
                    <div key={index} className={styles.arrayItem}>
                      <div className={styles.arrayItemHeader}>
                        <span>Idioma {index + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeIdioma(index)}
                          className={styles.btnRemove}
                        >
                          ✕
                        </button>
                      </div>
                      <div className={styles.formGrid}>
                        <div className={styles.formGroup}>
                          <label>Idioma</label>
                          <input
                            type="text"
                            value={idioma.idioma}
                            onChange={(e) => updateIdioma(index, 'idioma', e.target.value)}
                            placeholder="Ej: Inglés"
                          />
                        </div>
                        <div className={styles.formGroup}>
                          <label>Nivel</label>
                          <select
                            value={idioma.nivel}
                            onChange={(e) => updateIdioma(index, 'nivel', e.target.value)}
                          >
                            <option value="basico">Básico</option>
                            <option value="intermedio">Intermedio</option>
                            <option value="avanzado">Avanzado</option>
                            <option value="nativo">Nativo</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Información Adicional */}
            <div className={styles.section}>
              <h3>📝 Información Adicional</h3>
              <div className={styles.formGrid}>
                <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
                  <label htmlFor="areas_interes">Áreas de Interés</label>
                  <textarea
                    id="areas_interes"
                    name="areas_interes"
                    value={formData.areas_interes}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="Áreas de interés profesional..."
                    className={styles.textarea}
                  />
                </div>

                <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
                  <label htmlFor="publicaciones">Publicaciones</label>
                  <textarea
                    id="publicaciones"
                    name="publicaciones"
                    value={formData.publicaciones}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="Publicaciones científicas o académicas..."
                    className={styles.textarea}
                  />
                </div>

                <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
                  <label htmlFor="premios_reconocimientos">Premios y Reconocimientos</label>
                  <textarea
                    id="premios_reconocimientos"
                    name="premios_reconocimientos"
                    value={formData.premios_reconocimientos}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="Premios y reconocimientos recibidos..."
                    className={styles.textarea}
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className={styles.actions}>
              <button 
                type="button" 
                onClick={() => router.back()} 
                className={styles.btnCancel}
              >
                Cancelar
              </button>
              <button type="submit" className={styles.btnSubmit}>
                {isEditMode ? 'Actualizar Información' : 'Guardar Información'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
    </>
  );
}
