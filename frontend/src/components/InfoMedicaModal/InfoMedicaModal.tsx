'use client';

import { useState, useEffect } from 'react';
import informacionMedicaService, { 
  InformacionMedica, 
  Estudio, 
  Certificacion, 
  Idioma,
  HorarioAtencion 
} from '@/services/informacion-medica.service';
import styles from './InfoMedicaModal.module.css';

interface Props {
  usuarioId: number;
  usuarioNombre: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function InfoMedicaModal({ usuarioId, usuarioNombre, onClose, onSuccess }: Props) {
  const [loading, setLoading] = useState(true);
  const [existe, setExiste] = useState(false);
  const [formData, setFormData] = useState({
    especialidad: '',
    subespecialidad: '',
    numero_colegiado: '',
    universidad: '',
    anio_graduacion: new Date().getFullYear(),
    experiencia_anos: 0,
    areas_interes: '',
    publicaciones: '',
    premios_reconocimientos: ''
  });

  const [estudios, setEstudios] = useState<Estudio[]>([]);
  const [certificaciones, setCertificaciones] = useState<Certificacion[]>([]);
  const [idiomas, setIdiomas] = useState<Idioma[]>([]);
  const [horarios, setHorarios] = useState<HorarioAtencion>({});

  useEffect(() => {
    cargarInfo();
  }, [usuarioId]);

  const cargarInfo = async () => {
    try {
      setLoading(true);
      const response = await informacionMedicaService.getByUserId(usuarioId);
      const info = response.data;
      
      setFormData({
        especialidad: info.especialidad || '',
        subespecialidad: info.subespecialidad || '',
        numero_colegiado: info.numero_colegiado || '',
        universidad: info.universidad || '',
        anio_graduacion: info.anio_graduacion || new Date().getFullYear(),
        experiencia_anos: info.experiencia_anos || 0,
        areas_interes: info.areas_interes || '',
        publicaciones: info.publicaciones || '',
        premios_reconocimientos: info.premios_reconocimientos || ''
      });
      
      setEstudios(info.estudios || []);
      setCertificaciones(info.certificaciones || []);
      setIdiomas(info.idiomas || []);
      setHorarios(info.horarios_atencion || {});
      setExiste(true);
    } catch (error: any) {
      if (error.response?.status === 404) {
        setExiste(false);
      } else {
        console.error('Error al cargar información médica:', error);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const data = {
        ...formData,
        usuario_id: usuarioId,
        estudios,
        certificaciones,
        idiomas,
        horarios_atencion: horarios
      };

      if (existe) {
        await informacionMedicaService.update(usuarioId, data);
        alert('Información médica actualizada exitosamente');
      } else {
        await informacionMedicaService.create(data);
        alert('Información médica creada exitosamente');
      }
      
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error al guardar:', error);
      alert(error.response?.data?.message || 'Error al guardar información médica');
    }
  };

  const agregarEstudio = () => {
    setEstudios([...estudios, { titulo: '', institucion: '', anio: new Date().getFullYear() }]);
  };

  const eliminarEstudio = (index: number) => {
    setEstudios(estudios.filter((_, i) => i !== index));
  };

  const agregarCertificacion = () => {
    setCertificaciones([...certificaciones, { nombre: '', institucion: '', anio: new Date().getFullYear(), vigencia: '' }]);
  };

  const eliminarCertificacion = (index: number) => {
    setCertificaciones(certificaciones.filter((_, i) => i !== index));
  };

  const agregarIdioma = () => {
    setIdiomas([...idiomas, { idioma: '', nivel: 'Básico' }]);
  };

  const eliminarIdioma = (index: number) => {
    setIdiomas(idiomas.filter((_, i) => i !== index));
  };

  if (loading) {
    return (
      <div className={styles.modalOverlay} onClick={onClose}>
        <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
          <div className={styles.loading}>Cargando...</div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>Información Médica - {usuarioNombre}</h2>
          <button onClick={onClose} className={styles.closeBtn}>×</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Datos Básicos */}
          <div className={styles.section}>
            <h3>Datos Profesionales</h3>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label>Especialidad *</label>
                <input
                  type="text"
                  value={formData.especialidad}
                  onChange={(e) => setFormData({ ...formData, especialidad: e.target.value })}
                  required
                  placeholder="Ej: Cardiología"
                />
              </div>

              <div className={styles.formGroup}>
                <label>Subespecialidad</label>
                <input
                  type="text"
                  value={formData.subespecialidad}
                  onChange={(e) => setFormData({ ...formData, subespecialidad: e.target.value })}
                  placeholder="Ej: Electrofisiología"
                />
              </div>

              <div className={styles.formGroup}>
                <label>Número de Colegiado *</label>
                <input
                  type="text"
                  value={formData.numero_colegiado}
                  onChange={(e) => setFormData({ ...formData, numero_colegiado: e.target.value })}
                  required
                  placeholder="COL-12345"
                />
              </div>

              <div className={styles.formGroup}>
                <label>Años de Experiencia</label>
                <input
                  type="number"
                  value={formData.experiencia_anos}
                  onChange={(e) => setFormData({ ...formData, experiencia_anos: parseInt(e.target.value) })}
                  min="0"
                />
              </div>

              <div className={styles.formGroup}>
                <label>Universidad *</label>
                <input
                  type="text"
                  value={formData.universidad}
                  onChange={(e) => setFormData({ ...formData, universidad: e.target.value })}
                  required
                  placeholder="Universidad de San Carlos"
                />
              </div>

              <div className={styles.formGroup}>
                <label>Año de Graduación *</label>
                <input
                  type="number"
                  value={formData.anio_graduacion}
                  onChange={(e) => setFormData({ ...formData, anio_graduacion: parseInt(e.target.value) })}
                  required
                  min="1950"
                  max={new Date().getFullYear()}
                />
              </div>
            </div>
          </div>

          {/* Estudios Adicionales */}
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <h3>Estudios Adicionales</h3>
              <button type="button" onClick={agregarEstudio} className={styles.btnAdd}>+ Agregar</button>
            </div>
            {estudios.map((estudio, index) => (
              <div key={index} className={styles.arrayItem}>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label>Título</label>
                    <input
                      type="text"
                      value={estudio.titulo}
                      onChange={(e) => {
                        const newEstudios = [...estudios];
                        newEstudios[index].titulo = e.target.value;
                        setEstudios(newEstudios);
                      }}
                      placeholder="Ej: Maestría en..."
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Institución</label>
                    <input
                      type="text"
                      value={estudio.institucion}
                      onChange={(e) => {
                        const newEstudios = [...estudios];
                        newEstudios[index].institucion = e.target.value;
                        setEstudios(newEstudios);
                      }}
                      placeholder="Hospital, Universidad..."
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Año</label>
                    <input
                      type="number"
                      value={estudio.anio}
                      onChange={(e) => {
                        const newEstudios = [...estudios];
                        newEstudios[index].anio = parseInt(e.target.value);
                        setEstudios(newEstudios);
                      }}
                      min="1950"
                      max={new Date().getFullYear()}
                    />
                  </div>
                </div>
                <button type="button" onClick={() => eliminarEstudio(index)} className={styles.btnRemove}>Eliminar</button>
              </div>
            ))}
          </div>

          {/* Certificaciones */}
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <h3>Certificaciones</h3>
              <button type="button" onClick={agregarCertificacion} className={styles.btnAdd}>+ Agregar</button>
            </div>
            {certificaciones.map((cert, index) => (
              <div key={index} className={styles.arrayItem}>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label>Nombre</label>
                    <input
                      type="text"
                      value={cert.nombre}
                      onChange={(e) => {
                        const newCerts = [...certificaciones];
                        newCerts[index].nombre = e.target.value;
                        setCertificaciones(newCerts);
                      }}
                      placeholder="ACLS, BLS..."
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Institución</label>
                    <input
                      type="text"
                      value={cert.institucion}
                      onChange={(e) => {
                        const newCerts = [...certificaciones];
                        newCerts[index].institucion = e.target.value;
                        setCertificaciones(newCerts);
                      }}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Año</label>
                    <input
                      type="number"
                      value={cert.anio}
                      onChange={(e) => {
                        const newCerts = [...certificaciones];
                        newCerts[index].anio = parseInt(e.target.value);
                        setCertificaciones(newCerts);
                      }}
                      min="1950"
                      max={new Date().getFullYear()}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Vigencia</label>
                    <input
                      type="text"
                      value={cert.vigencia || ''}
                      onChange={(e) => {
                        const newCerts = [...certificaciones];
                        newCerts[index].vigencia = e.target.value;
                        setCertificaciones(newCerts);
                      }}
                      placeholder="2025"
                    />
                  </div>
                </div>
                <button type="button" onClick={() => eliminarCertificacion(index)} className={styles.btnRemove}>Eliminar</button>
              </div>
            ))}
          </div>

          {/* Idiomas */}
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <h3>Idiomas</h3>
              <button type="button" onClick={agregarIdioma} className={styles.btnAdd}>+ Agregar</button>
            </div>
            {idiomas.map((idioma, index) => (
              <div key={index} className={styles.arrayItem}>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label>Idioma</label>
                    <input
                      type="text"
                      value={idioma.idioma}
                      onChange={(e) => {
                        const newIdiomas = [...idiomas];
                        newIdiomas[index].idioma = e.target.value;
                        setIdiomas(newIdiomas);
                      }}
                      placeholder="Español, Inglés..."
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Nivel</label>
                    <select
                      value={idioma.nivel}
                      onChange={(e) => {
                        const newIdiomas = [...idiomas];
                        newIdiomas[index].nivel = e.target.value;
                        setIdiomas(newIdiomas);
                      }}
                    >
                      <option value="Nativo">Nativo</option>
                      <option value="Avanzado">Avanzado</option>
                      <option value="Intermedio">Intermedio</option>
                      <option value="Básico">Básico</option>
                    </select>
                  </div>
                </div>
                <button type="button" onClick={() => eliminarIdioma(index)} className={styles.btnRemove}>Eliminar</button>
              </div>
            ))}
          </div>

          {/* Información Adicional */}
          <div className={styles.section}>
            <h3>Información Adicional</h3>
            <div className={styles.formGroup}>
              <label>Áreas de Interés</label>
              <textarea
                value={formData.areas_interes}
                onChange={(e) => setFormData({ ...formData, areas_interes: e.target.value })}
                rows={3}
                placeholder="Áreas de interés o subespecialización..."
              />
            </div>

            <div className={styles.formGroup}>
              <label>Publicaciones</label>
              <textarea
                value={formData.publicaciones}
                onChange={(e) => setFormData({ ...formData, publicaciones: e.target.value })}
                rows={3}
                placeholder="Publicaciones o investigaciones relevantes..."
              />
            </div>

            <div className={styles.formGroup}>
              <label>Premios y Reconocimientos</label>
              <textarea
                value={formData.premios_reconocimientos}
                onChange={(e) => setFormData({ ...formData, premios_reconocimientos: e.target.value })}
                rows={3}
                placeholder="Premios o reconocimientos recibidos..."
              />
            </div>
          </div>

          <div className={styles.modalActions}>
            <button type="button" onClick={onClose} className={styles.btnSecondary}>
              Cancelar
            </button>
            <button type="submit" className={styles.btnPrimary}>
              {existe ? 'Actualizar' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
