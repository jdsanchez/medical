'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Sidebar from '@/components/Dashboard/Sidebar/Sidebar';
import DashboardHeader from '@/components/Dashboard/DashboardHeader/DashboardHeader';
import establecimientosService, { Establecimiento } from '@/services/establecimientos.service';
import usuariosService from '@/services/usuarios.service';
import dashboardStyles from '../../dashboard.module.css';
import styles from './EstablecimientoFormPage.module.css';

export default function EstablecimientoFormPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const establecimientoId = searchParams.get('id');
  const isEditMode = !!establecimientoId;

  const [loading, setLoading] = useState(isEditMode);
  const [encargados, setEncargados] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({
    tipo: 'hospital' as 'hospital' | 'clinica' | 'sanatorio',
    nombre: '',
    direccion: '',
    ubicacion_maps: '',
    telefono: '',
    celular: '',
    whatsapp: '',
    facebook: '',
    instagram: '',
    twitter: '',
    linkedin: '',
    website: '',
    encargado_id: ''
  });

  const [logo, setLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [fotos, setFotos] = useState<File[]>([]);
  const [fotosPreview, setFotosPreview] = useState<string[]>([]);
  const [existingFotos, setExistingFotos] = useState<string[]>([]);

  useEffect(() => {
    loadEncargados();
    if (isEditMode && establecimientoId) {
      loadEstablecimiento();
    }
  }, [isEditMode, establecimientoId]);

  const loadEncargados = async () => {
    try {
      const response = await usuariosService.getAll();
      const usuariosData = response || [];
      // Filtrar solo usuarios con rol admin
      const administradores = usuariosData.filter((u: any) => u.rol === 'admin');
      console.log('Usuarios totales:', usuariosData.length);
      console.log('Administradores encontrados:', administradores.length);
      console.log('Administradores:', administradores);
      setEncargados(administradores);
    } catch (error) {
      console.error('Error al cargar encargados:', error);
      alert('Error al cargar la lista de encargados');
    }
  };

  const loadEstablecimiento = async () => {
    try {
      console.log('Cargando establecimiento ID:', establecimientoId);
      const data = await establecimientosService.getById(Number(establecimientoId));
      console.log('Datos recibidos:', data);
      
      const redesSociales = data.redes_sociales || {};
      
      setFormData({
        tipo: data.tipo,
        nombre: data.nombre || '',
        direccion: data.direccion || '',
        ubicacion_maps: data.ubicacion_maps || '',
        telefono: data.telefono || '',
        celular: data.celular || '',
        whatsapp: data.whatsapp || '',
        facebook: redesSociales.facebook || '',
        instagram: redesSociales.instagram || '',
        twitter: redesSociales.twitter || '',
        linkedin: redesSociales.linkedin || '',
        website: redesSociales.website || '',
        encargado_id: data.encargado_id?.toString() || ''
      });

      if (data.logo) {
        setLogoPreview(`http://localhost:5003/${data.logo}`);
      }

      if (data.fotos && Array.isArray(data.fotos)) {
        setExistingFotos(data.fotos);
      }

      setLoading(false);
      console.log('FormData actualizado:', formData);
    } catch (error) {
      console.error('Error al cargar establecimiento:', error);
      alert('Error al cargar el establecimiento');
      router.back();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogo(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFotosChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    if (files.length + fotos.length + existingFotos.length > 10) {
      alert('Máximo 10 fotos permitidas');
      return;
    }

    setFotos(prev => [...prev, ...files]);

    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFotosPreview(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeFoto = (index: number) => {
    setFotos(prev => prev.filter((_, i) => i !== index));
    setFotosPreview(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingFoto = async (foto: string) => {
    if (!confirm('¿Estás seguro de eliminar esta foto?')) return;

    try {
      await establecimientosService.deleteFoto(Number(establecimientoId), foto);
      setExistingFotos(prev => prev.filter(f => f !== foto));
      alert('Foto eliminada exitosamente');
    } catch (error) {
      console.error('Error al eliminar foto:', error);
      alert('Error al eliminar la foto');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nombre.trim()) {
      alert('El nombre es obligatorio');
      return;
    }

    try {
      const redesSociales = {
        facebook: formData.facebook,
        instagram: formData.instagram,
        twitter: formData.twitter,
        linkedin: formData.linkedin,
        website: formData.website
      };

      const establecimientoData = {
        tipo: formData.tipo,
        nombre: formData.nombre,
        direccion: formData.direccion,
        ubicacion_maps: formData.ubicacion_maps,
        telefono: formData.telefono,
        celular: formData.celular,
        whatsapp: formData.whatsapp,
        redes_sociales: redesSociales,
        encargado_id: formData.encargado_id ? Number(formData.encargado_id) : null
      };

      let establecimientoIdNum: number;

      if (isEditMode) {
        await establecimientosService.update(Number(establecimientoId), establecimientoData);
        establecimientoIdNum = Number(establecimientoId);
        alert('Establecimiento actualizado exitosamente');
      } else {
        const newEstablecimiento = await establecimientosService.create(establecimientoData);
        establecimientoIdNum = newEstablecimiento.id;
        alert('Establecimiento creado exitosamente');
      }

      // Upload logo if selected
      if (logo) {
        try {
          await establecimientosService.uploadLogo(establecimientoIdNum, logo);
        } catch (error) {
          console.error('Error al subir logo:', error);
        }
      }

      // Upload fotos if selected
      if (fotos.length > 0) {
        try {
          await establecimientosService.uploadFotos(establecimientoIdNum, fotos);
        } catch (error) {
          console.error('Error al subir fotos:', error);
        }
      }

      router.push('/dashboard/establecimientos');
    } catch (error: any) {
      console.error('Error al guardar establecimiento:', error);
      alert(error.response?.data?.error || 'Error al guardar el establecimiento');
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
        <div className={dashboardStyles.contentArea}>
          <div className={styles.header}>
            <div>
              <h1 className={styles.title}>
                {isEditMode ? 'Editar Establecimiento' : 'Nuevo Establecimiento'}
              </h1>
              <p className={styles.subtitle}>
                {isEditMode 
                  ? 'Modifica los datos del establecimiento' 
                  : 'Completa los datos del nuevo establecimiento'}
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
            {/* Logo Section */}
            <div className={styles.logoSection}>
              <div className={styles.logoPreview}>
                {logoPreview ? (
                  <img src={logoPreview} alt="Logo" />
                ) : (
                  <div className={styles.logoPlaceholder}>
                    🏥
                  </div>
                )}
              </div>
              <div className={styles.logoUpload}>
                <label htmlFor="logo-upload" className={styles.uploadBtn}>
                  {logo || logoPreview ? 'Cambiar Logo' : 'Subir Logo'}
                </label>
                <input
                  id="logo-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  style={{ display: 'none' }}
                />
                <small>PNG, JPG o JPEG. Máximo 2MB</small>
              </div>
            </div>

            {/* Datos Generales */}
            <div className={styles.section}>
              <h3>📋 Datos Generales</h3>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label htmlFor="tipo">Tipo de Establecimiento *</label>
                  <select
                    id="tipo"
                    name="tipo"
                    value={formData.tipo}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="hospital">Hospital</option>
                    <option value="clinica">Clínica</option>
                    <option value="sanatorio">Sanatorio</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="nombre">Nombre del Establecimiento *</label>
                  <input
                    id="nombre"
                    type="text"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleInputChange}
                    placeholder="Ej: Hospital General San Juan"
                    required
                  />
                </div>

                <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
                  <label htmlFor="direccion">Dirección</label>
                  <input
                    id="direccion"
                    type="text"
                    name="direccion"
                    value={formData.direccion}
                    onChange={handleInputChange}
                    placeholder="Dirección completa del establecimiento"
                  />
                </div>

                <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
                  <label htmlFor="ubicacion_maps">Ubicación en Mapa</label>
                  <input
                    id="ubicacion_maps"
                    type="url"
                    name="ubicacion_maps"
                    value={formData.ubicacion_maps}
                    onChange={handleInputChange}
                    placeholder="https://maps.google.com/... o https://waze.com/..."
                  />
                  <small style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                    Link de Google Maps o Waze
                  </small>
                </div>
              </div>
            </div>

            {/* Información de Contacto */}
            <div className={styles.section}>
              <h3>📞 Información de Contacto</h3>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label htmlFor="telefono">Teléfono</label>
                  <input
                    id="telefono"
                    type="tel"
                    name="telefono"
                    value={formData.telefono}
                    onChange={handleInputChange}
                    placeholder="2222-2222"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="celular">Celular</label>
                  <input
                    id="celular"
                    type="tel"
                    name="celular"
                    value={formData.celular}
                    onChange={handleInputChange}
                    placeholder="5555-5555"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="whatsapp">WhatsApp</label>
                  <input
                    id="whatsapp"
                    type="tel"
                    name="whatsapp"
                    value={formData.whatsapp}
                    onChange={handleInputChange}
                    placeholder="5555-5555"
                  />
                </div>
              </div>
            </div>

            {/* Redes Sociales */}
            <div className={styles.section}>
              <h3>🌐 Redes Sociales y Sitio Web</h3>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label htmlFor="facebook">Facebook</label>
                  <input
                    id="facebook"
                    type="url"
                    name="facebook"
                    value={formData.facebook}
                    onChange={handleInputChange}
                    placeholder="https://facebook.com/..."
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="instagram">Instagram</label>
                  <input
                    id="instagram"
                    type="url"
                    name="instagram"
                    value={formData.instagram}
                    onChange={handleInputChange}
                    placeholder="https://instagram.com/..."
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="twitter">Twitter</label>
                  <input
                    id="twitter"
                    type="url"
                    name="twitter"
                    value={formData.twitter}
                    onChange={handleInputChange}
                    placeholder="https://twitter.com/..."
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="linkedin">LinkedIn</label>
                  <input
                    id="linkedin"
                    type="url"
                    name="linkedin"
                    value={formData.linkedin}
                    onChange={handleInputChange}
                    placeholder="https://linkedin.com/..."
                  />
                </div>

                <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
                  <label htmlFor="website">Sitio Web</label>
                  <input
                    id="website"
                    type="url"
                    name="website"
                    value={formData.website}
                    onChange={handleInputChange}
                    placeholder="https://ejemplo.com"
                  />
                </div>
              </div>
            </div>

            {/* Encargado */}
            <div className={styles.section}>
              <h3>👤 Encargado del Establecimiento</h3>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label htmlFor="encargado_id">Seleccionar Encargado</label>
                  <select
                    id="encargado_id"
                    name="encargado_id"
                    value={formData.encargado_id}
                    onChange={handleInputChange}
                  >
                    <option value="">Sin encargado</option>
                    {encargados.map(enc => (
                      <option key={enc.id} value={enc.id}>
                        {enc.nombre} - {enc.rol_nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Fotos Section */}
            <div className={styles.section}>
              <h3>📸 Fotos del Establecimiento</h3>
              
              {/* Existing Photos */}
              {existingFotos.length > 0 && (
                <div className={styles.fotosGrid}>
                  {existingFotos.map((foto, index) => (
                    <div key={`existing-${index}`} className={styles.fotoItem}>
                      <img src={`http://localhost:5003/${foto}`} alt={`Foto ${index + 1}`} />
                      <button
                        type="button"
                        className={styles.btnRemoveFoto}
                        onClick={() => removeExistingFoto(foto)}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* New Photos Preview */}
              {fotosPreview.length > 0 && (
                <div className={styles.fotosGrid}>
                  {fotosPreview.map((preview, index) => (
                    <div key={`preview-${index}`} className={styles.fotoItem}>
                      <img src={preview} alt={`Nueva foto ${index + 1}`} />
                      <button
                        type="button"
                        className={styles.btnRemoveFoto}
                        onClick={() => removeFoto(index)}
                      >
                        ✕
                      </button>
                      <span className={styles.newBadge}>Nueva</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Upload Button */}
              {(fotos.length + existingFotos.length) < 10 && (
                <div className={styles.fotosUpload}>
                  <label htmlFor="fotos-upload" className={styles.uploadBtn}>
                    + Agregar Fotos
                  </label>
                  <input
                    id="fotos-upload"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFotosChange}
                    style={{ display: 'none' }}
                  />
                  <small>
                    Máximo 10 fotos. Actualmente: {fotos.length + existingFotos.length}/10
                  </small>
                </div>
              )}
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
                {isEditMode ? 'Actualizar Establecimiento' : 'Crear Establecimiento'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
