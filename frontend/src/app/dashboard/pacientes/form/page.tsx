'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Sidebar from '@/components/Dashboard/Sidebar/Sidebar';
import DashboardHeader from '@/components/Dashboard/DashboardHeader/DashboardHeader';
import UbicacionSelector from '@/components/UbicacionSelector/UbicacionSelector';
import Toast from '@/components/Toast/Toast';
import pacientesService, { Paciente } from '@/services/pacientes.service';
import dashboardStyles from '../../dashboard.module.css';
import styles from './PacienteFormPage.module.css';

export default function PacienteFormPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pacienteId = searchParams.get('id');
  const isEdit = !!pacienteId;

  const [loading, setLoading] = useState(isEdit);
  
  // Estado para Toast
  const [toast, setToast] = useState<{show: boolean; message: string; type: 'success' | 'error' | 'warning' | 'info'}>({
    show: false,
    message: '',
    type: 'info'
  });
  
  // Estado para ubicación
  const [departamentoId, setDepartamentoId] = useState<number | undefined>();
  const [municipioId, setMunicipioId] = useState<number | undefined>();
  const [zonaId, setZonaId] = useState<number | undefined>();
  
  const [formData, setFormData] = useState({
    usuario_id: '',
    nombres: '',
    apellidos: '',
    fecha_nacimiento: '',
    sexo: 'masculino',
    estado_civil: 'soltero',
    
    dpi: '',
    pasaporte: '',
    numero_seguro_social: '',
    
    telefono_principal: '',
    telefono_secundario: '',
    email: '',
    direccion_completa: '',
    municipio: '',
    departamento: '',
    codigo_postal: '',
    zona: '',
    
    contacto_emergencia_nombre: '',
    contacto_emergencia_relacion: '',
    contacto_emergencia_telefono: '',
    
    ocupacion: '',
    lugar_trabajo: '',
    
    tipo_sangre: '',
    alergias: '',
    enfermedades_cronicas: '',
    medicamentos_actuales: '',
    cirugias_previas: '',
    antecedentes_familiares: '',
    
    tiene_seguro: false,
    nombre_aseguradora: '',
    numero_poliza: '',
    tipo_cobertura: '',
    
    observaciones: ''
  });

  const [foto, setFoto] = useState<File | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string>('');

  useEffect(() => {
    if (isEdit) {
      loadPaciente();
    }
  }, []);

  const loadPaciente = async () => {
    try {
      setLoading(true);
      console.log('🔍 Cargando paciente ID:', pacienteId);
      const response = await pacientesService.getById(parseInt(pacienteId!));
      console.log('✅ Respuesta recibida:', response);
      console.log('📊 Datos:', response.data);
      
      // El backend responde con {success: true, data: {...}}
      // Axios envuelve eso en response.data
      const paciente = response.data?.data || response.data;
      console.log('👤 Paciente:', paciente);
      
      // Cargar IDs de ubicación
      if (paciente.departamento_id) setDepartamentoId(paciente.departamento_id);
      if (paciente.municipio_id) setMunicipioId(paciente.municipio_id);
      if (paciente.zona_id) setZonaId(paciente.zona_id);
      
      setFormData({
        usuario_id: paciente.usuario_id?.toString() || '',
        nombres: paciente.nombres || '',
        apellidos: paciente.apellidos || '',
        fecha_nacimiento: paciente.fecha_nacimiento ? paciente.fecha_nacimiento.split('T')[0] : '',
        sexo: paciente.sexo || 'masculino',
        estado_civil: paciente.estado_civil || 'soltero',
        
        dpi: paciente.dpi || '',
        pasaporte: paciente.pasaporte || '',
        numero_seguro_social: paciente.numero_seguro_social || '',
        
        telefono_principal: paciente.telefono_principal || '',
        telefono_secundario: paciente.telefono_secundario || '',
        email: paciente.email || '',
        direccion_completa: paciente.direccion_completa || '',
        municipio: paciente.municipio || '',
        departamento: paciente.departamento || '',
        codigo_postal: paciente.codigo_postal || '',
        zona: paciente.zona || '',
        
        contacto_emergencia_nombre: paciente.contacto_emergencia_nombre || '',
        contacto_emergencia_relacion: paciente.contacto_emergencia_relacion || '',
        contacto_emergencia_telefono: paciente.contacto_emergencia_telefono || '',
        
        ocupacion: paciente.ocupacion || '',
        lugar_trabajo: paciente.lugar_trabajo || '',
        
        tipo_sangre: paciente.tipo_sangre || '',
        alergias: paciente.alergias || '',
        enfermedades_cronicas: paciente.enfermedades_cronicas || '',
        medicamentos_actuales: paciente.medicamentos_actuales || '',
        cirugias_previas: paciente.cirugias_previas || '',
        antecedentes_familiares: paciente.antecedentes_familiares || '',
        
        tiene_seguro: paciente.tiene_seguro || false,
        nombre_aseguradora: paciente.nombre_aseguradora || '',
        numero_poliza: paciente.numero_poliza || '',
        tipo_cobertura: paciente.tipo_cobertura || '',
        
        observaciones: paciente.observaciones || ''
      });

      if (paciente.foto) {
        setFotoPreview(`http://localhost:5003${paciente.foto}`);
      }
    } catch (error) {
      console.error('❌ Error al cargar paciente:', error);
      setToast({ show: true, message: 'Error al cargar paciente', type: 'error' });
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
        setFotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nombres || !formData.apellidos || !formData.fecha_nacimiento) {
      setToast({ show: true, message: 'Por favor complete los campos requeridos: Nombres, Apellidos y Fecha de Nacimiento', type: 'warning' });
      return;
    }

    try {
      const formDataToSend = new FormData();
      
      // Agregar ubicación IDs
      if (departamentoId) formDataToSend.append('departamento_id', departamentoId.toString());
      if (municipioId) formDataToSend.append('municipio_id', municipioId.toString());
      if (zonaId) formDataToSend.append('zona_id', zonaId.toString());
      
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          formDataToSend.append(key, value.toString());
        }
      });
      
      if (foto) {
        formDataToSend.append('foto', foto);
      }

      if (isEdit) {
        await pacientesService.update(parseInt(pacienteId!), formDataToSend);
        setToast({ show: true, message: 'Paciente actualizado exitosamente', type: 'success' });
      } else {
        await pacientesService.create(formDataToSend);
        setToast({ show: true, message: 'Paciente creado exitosamente', type: 'success' });
      }

      setTimeout(() => router.push('/dashboard/pacientes'), 1500);
    } catch (error: any) {
      console.error('Error al guardar:', error);
      setToast({ show: true, message: error.response?.data?.message || 'Error al guardar paciente', type: 'error' });
    }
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
              <h1 className={styles.title}>
                {isEdit ? 'Editar Paciente' : 'Nuevo Paciente'}
              </h1>
              <p className={styles.subtitle}>
                {isEdit ? 'Actualiza la información del paciente' : 'Completa el formulario para registrar un nuevo paciente'}
              </p>
            </div>
            <button onClick={() => router.back()} className={styles.btnBack}>
              Cancelar
            </button>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            {/* Sección: Información Personal */}
            <div className={styles.formSection}>
              <h2 className={styles.sectionTitle}>📋 Información Personal</h2>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Nombres *</label>
                  <input
                    type="text"
                    value={formData.nombres}
                    onChange={(e) => setFormData({ ...formData, nombres: e.target.value })}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Apellidos *</label>
                  <input
                    type="text"
                    value={formData.apellidos}
                    onChange={(e) => setFormData({ ...formData, apellidos: e.target.value })}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Fecha de Nacimiento *</label>
                  <input
                    type="date"
                    value={formData.fecha_nacimiento}
                    onChange={(e) => setFormData({ ...formData, fecha_nacimiento: e.target.value })}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Sexo *</label>
                  <select
                    value={formData.sexo}
                    onChange={(e) => setFormData({ ...formData, sexo: e.target.value })}
                    required
                  >
                    <option value="masculino">Masculino</option>
                    <option value="femenino">Femenino</option>
                    <option value="otro">Otro</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label>Estado Civil</label>
                  <select
                    value={formData.estado_civil}
                    onChange={(e) => setFormData({ ...formData, estado_civil: e.target.value })}
                  >
                    <option value="soltero">Soltero/a</option>
                    <option value="casado">Casado/a</option>
                    <option value="divorciado">Divorciado/a</option>
                    <option value="viudo">Viudo/a</option>
                    <option value="union_libre">Unión Libre</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label>Foto del Paciente</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFotoChange}
                  />
                  {fotoPreview && (
                    <div className={styles.fotoPreview}>
                      <img src={fotoPreview} alt="Preview" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Sección: Identificación */}
            <div className={styles.formSection}>
              <h2 className={styles.sectionTitle}>🆔 Identificación</h2>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>DPI</label>
                  <input
                    type="text"
                    value={formData.dpi}
                    onChange={(e) => setFormData({ ...formData, dpi: e.target.value })}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Pasaporte</label>
                  <input
                    type="text"
                    value={formData.pasaporte}
                    onChange={(e) => setFormData({ ...formData, pasaporte: e.target.value })}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Número de Seguro Social</label>
                  <input
                    type="text"
                    value={formData.numero_seguro_social}
                    onChange={(e) => setFormData({ ...formData, numero_seguro_social: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Sección: Contacto */}
            <div className={styles.formSection}>
              <h2 className={styles.sectionTitle}>📞 Información de Contacto</h2>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Teléfono Principal</label>
                  <input
                    type="tel"
                    value={formData.telefono_principal}
                    onChange={(e) => setFormData({ ...formData, telefono_principal: e.target.value })}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Teléfono Secundario</label>
                  <input
                    type="tel"
                    value={formData.telefono_secundario}
                    onChange={(e) => setFormData({ ...formData, telefono_secundario: e.target.value })}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
                  <label>Dirección Completa</label>
                  <textarea
                    value={formData.direccion_completa}
                    onChange={(e) => setFormData({ ...formData, direccion_completa: e.target.value })}
                    rows={3}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <UbicacionSelector
                    departamentoId={departamentoId}
                    municipioId={municipioId}
                    zonaId={zonaId}
                    onDepartamentoChange={async (id) => {
                      setDepartamentoId(id);
                      setMunicipioId(undefined);
                      setZonaId(undefined);
                      // Obtener ubicación completa para guardar nombres
                      const ubicacionesService = (await import('@/services/ubicaciones.service')).default;
                      const deptos = await ubicacionesService.getDepartamentos();
                      const depto = deptos.find(d => d.id === id);
                      if (depto) {
                        setFormData(prev => ({ ...prev, departamento: depto.nombre }));
                      }
                    }}
                    onMunicipioChange={async (id) => {
                      setMunicipioId(id);
                      setZonaId(undefined);
                      if (departamentoId) {
                        const ubicacionesService = (await import('@/services/ubicaciones.service')).default;
                        const municipios = await ubicacionesService.getMunicipiosByDepartamento(departamentoId);
                        const muni = municipios.find(m => m.id === id);
                        if (muni) {
                          setFormData(prev => ({ ...prev, municipio: muni.nombre }));
                        }
                      }
                    }}
                    onZonaChange={async (id) => {
                      setZonaId(id || undefined);
                      if (id && municipioId) {
                        const ubicacionesService = (await import('@/services/ubicaciones.service')).default;
                        const { zonas } = await ubicacionesService.getZonasByMunicipio(municipioId);
                        const zona = zonas.find(z => z.id === id);
                        if (zona) {
                          setFormData(prev => ({ ...prev, zona: `Zona ${zona.numero}` }));
                        }
                      } else {
                        setFormData(prev => ({ ...prev, zona: '' }));
                      }
                    }}
                    onCodigoPostalChange={(codigo) => {
                      setFormData({ ...formData, codigo_postal: codigo });
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Sección: Contacto de Emergencia */}
            <div className={styles.formSection}>
              <h2 className={styles.sectionTitle}>🚨 Contacto de Emergencia</h2>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Nombre Completo</label>
                  <input
                    type="text"
                    value={formData.contacto_emergencia_nombre}
                    onChange={(e) => setFormData({ ...formData, contacto_emergencia_nombre: e.target.value })}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Relación</label>
                  <input
                    type="text"
                    value={formData.contacto_emergencia_relacion}
                    onChange={(e) => setFormData({ ...formData, contacto_emergencia_relacion: e.target.value })}
                    placeholder="Ej: Madre, Esposo/a, Hijo/a"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Teléfono</label>
                  <input
                    type="tel"
                    value={formData.contacto_emergencia_telefono}
                    onChange={(e) => setFormData({ ...formData, contacto_emergencia_telefono: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Sección: Información Laboral */}
            <div className={styles.formSection}>
              <h2 className={styles.sectionTitle}>💼 Información Laboral</h2>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Ocupación</label>
                  <input
                    type="text"
                    value={formData.ocupacion}
                    onChange={(e) => setFormData({ ...formData, ocupacion: e.target.value })}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Lugar de Trabajo</label>
                  <input
                    type="text"
                    value={formData.lugar_trabajo}
                    onChange={(e) => setFormData({ ...formData, lugar_trabajo: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Sección: Información Médica */}
            <div className={styles.formSection}>
              <h2 className={styles.sectionTitle}>⚕️ Información Médica</h2>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Tipo de Sangre</label>
                  <select
                    value={formData.tipo_sangre}
                    onChange={(e) => setFormData({ ...formData, tipo_sangre: e.target.value })}
                  >
                    <option value="">Seleccione</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>

                <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
                  <label>Alergias</label>
                  <textarea
                    value={formData.alergias}
                    onChange={(e) => setFormData({ ...formData, alergias: e.target.value })}
                    rows={2}
                    placeholder="Describa alergias a medicamentos, alimentos, etc."
                  />
                </div>

                <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
                  <label>Enfermedades Crónicas</label>
                  <textarea
                    value={formData.enfermedades_cronicas}
                    onChange={(e) => setFormData({ ...formData, enfermedades_cronicas: e.target.value })}
                    rows={2}
                    placeholder="Diabetes, hipertensión, asma, etc."
                  />
                </div>

                <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
                  <label>Medicamentos Actuales</label>
                  <textarea
                    value={formData.medicamentos_actuales}
                    onChange={(e) => setFormData({ ...formData, medicamentos_actuales: e.target.value })}
                    rows={2}
                    placeholder="Medicamentos que toma regularmente"
                  />
                </div>

                <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
                  <label>Cirugías Previas</label>
                  <textarea
                    value={formData.cirugias_previas}
                    onChange={(e) => setFormData({ ...formData, cirugias_previas: e.target.value })}
                    rows={2}
                    placeholder="Historial de cirugías"
                  />
                </div>

                <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
                  <label>Antecedentes Familiares</label>
                  <textarea
                    value={formData.antecedentes_familiares}
                    onChange={(e) => setFormData({ ...formData, antecedentes_familiares: e.target.value })}
                    rows={2}
                    placeholder="Enfermedades hereditarias o condiciones familiares relevantes"
                  />
                </div>
              </div>
            </div>

            {/* Sección: Seguro Médico */}
            <div className={styles.formSection}>
              <h2 className={styles.sectionTitle}>🏥 Seguro Médico</h2>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={formData.tiene_seguro}
                      onChange={(e) => setFormData({ ...formData, tiene_seguro: e.target.checked })}
                    />
                    <span>Tiene Seguro Médico</span>
                  </label>
                </div>

                {formData.tiene_seguro && (
                  <>
                    <div className={styles.formGroup}>
                      <label>Nombre de la Aseguradora</label>
                      <input
                        type="text"
                        value={formData.nombre_aseguradora}
                        onChange={(e) => setFormData({ ...formData, nombre_aseguradora: e.target.value })}
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label>Número de Póliza</label>
                      <input
                        type="text"
                        value={formData.numero_poliza}
                        onChange={(e) => setFormData({ ...formData, numero_poliza: e.target.value })}
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label>Tipo de Cobertura</label>
                      <input
                        type="text"
                        value={formData.tipo_cobertura}
                        onChange={(e) => setFormData({ ...formData, tipo_cobertura: e.target.value })}
                        placeholder="Ej: Básica, Premium, Familiar"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Sección: Observaciones */}
            <div className={styles.formSection}>
              <h2 className={styles.sectionTitle}>📝 Observaciones Generales</h2>
              <div className={styles.formGrid}>
                <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
                  <label>Observaciones</label>
                  <textarea
                    value={formData.observaciones}
                    onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
                    rows={4}
                    placeholder="Cualquier información adicional relevante"
                  />
                </div>
              </div>
            </div>

            <div className={styles.formActions}>
              <button type="button" onClick={() => router.back()} className={styles.btnSecondary}>
                Cancelar
              </button>
              <button type="submit" className={styles.btnPrimary}>
                {isEdit ? 'Actualizar Paciente' : 'Registrar Paciente'}
              </button>
            </div>
          </form>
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
