'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Sidebar from '@/components/Dashboard/Sidebar/Sidebar';
import DashboardHeader from '@/components/Dashboard/DashboardHeader/DashboardHeader';
import { usuariosService, Usuario } from '@/services/usuarios.service';
import { rolesService, Rol } from '@/services/roles.service';
import establecimientosService from '@/services/establecimientos.service';
import dashboardStyles from '../../dashboard.module.css';
import styles from './UsuarioFormPage.module.css';

export default function UsuarioFormPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const usuarioId = searchParams.get('id');
  const isEdit = !!usuarioId;

  const [loading, setLoading] = useState(isEdit);
  const [roles, setRoles] = useState<Rol[]>([]);
  const [establecimientos, setEstablecimientos] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    codigo: '',
    correo: '',
    telefono: '',
    dpi: '',
    numero_colegiado: '',
    password: '',
    nombre: '',
    rol: 'paciente',
    establecimiento_id: ''
  });
  const [foto, setFoto] = useState<File | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string>('');

  useEffect(() => {
    loadRoles();
    loadEstablecimientos();
    if (isEdit) {
      loadUsuario();
    }
  }, []);

  const loadRoles = async () => {
    try {
      const data = await rolesService.getAll();
      setRoles(data);
    } catch (error) {
      console.error('Error al cargar roles:', error);
    }
  };

  const loadEstablecimientos = async () => {
    try {
      const response = await establecimientosService.getAll();
      setEstablecimientos(response.data || []);
    } catch (error) {
      console.error('Error al cargar establecimientos:', error);
    }
  };

  const loadUsuario = async () => {
    try {
      setLoading(true);
      const usuario = await usuariosService.getById(parseInt(usuarioId!));
      setFormData({
        codigo: usuario.codigo,
        correo: usuario.correo,
        telefono: usuario.telefono || '',
        dpi: usuario.dpi || '',
        numero_colegiado: usuario.numero_colegiado || '',
        password: '',
        nombre: usuario.nombre,
        rol: usuario.rol,
        establecimiento_id: usuario.establecimiento_id || ''
      });
      if (usuario.foto) {
        setFotoPreview(`http://localhost:5003${usuario.foto}`);
      }
    } catch (error) {
      console.error('Error al cargar usuario:', error);
      alert('Error al cargar usuario');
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

    try {
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value) formDataToSend.append(key, value);
      });
      if (foto) formDataToSend.append('foto', foto);

      if (isEdit) {
        await usuariosService.update(parseInt(usuarioId!), formDataToSend);
        alert('Usuario actualizado exitosamente');
      } else {
        await usuariosService.create(formDataToSend);
        alert('Usuario creado exitosamente');
      }

      router.push('/dashboard/usuarios');
    } catch (error: any) {
      console.error('Error al guardar:', error);
      alert(error.response?.data?.message || 'Error al guardar usuario');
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
                {isEdit ? 'Editar Usuario' : 'Nuevo Usuario'}
              </h1>
              <p className={styles.subtitle}>
                {isEdit ? 'Actualiza la información del usuario' : 'Completa el formulario para crear un nuevo usuario'}
              </p>
            </div>
            <button onClick={() => router.back()} className={styles.btnBack}>
              ← Volver
            </button>
          </div>

          <div className={styles.formCard}>
            <form onSubmit={handleSubmit}>
              {/* Foto de Perfil */}
              <div className={styles.photoSection}>
                <div className={styles.photoPreview}>
                  {fotoPreview ? (
                    <img src={fotoPreview} alt="Vista previa" />
                  ) : (
                    <div className={styles.photoPlaceholder}>
                      <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                    </div>
                  )}
                </div>
                <div className={styles.photoUpload}>
                  <label htmlFor="foto" className={styles.uploadBtn}>
                    Seleccionar Foto
                  </label>
                  <input
                    type="file"
                    id="foto"
                    accept="image/*"
                    onChange={handleFotoChange}
                    style={{ display: 'none' }}
                  />
                  <small>JPG, PNG o GIF (máx. 5MB)</small>
                </div>
              </div>

              {/* Información Básica */}
              <div className={styles.section}>
                <h3>Información Básica</h3>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label>Código *</label>
                    <input
                      type="text"
                      value={formData.codigo}
                      onChange={(e) => setFormData({ ...formData, codigo: e.target.value })}
                      required
                      disabled={isEdit}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>Nombre Completo *</label>
                    <input
                      type="text"
                      value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      required
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>Correo Electrónico *</label>
                    <input
                      type="email"
                      value={formData.correo}
                      onChange={(e) => setFormData({ ...formData, correo: e.target.value })}
                      required
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>Teléfono</label>
                    <input
                      type="text"
                      value={formData.telefono}
                      onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>DPI</label>
                    <input
                      type="text"
                      value={formData.dpi}
                      onChange={(e) => setFormData({ ...formData, dpi: e.target.value })}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>Número de Colegiado</label>
                    <input
                      type="text"
                      value={formData.numero_colegiado}
                      onChange={(e) => setFormData({ ...formData, numero_colegiado: e.target.value })}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>Rol *</label>
                    <select
                      value={formData.rol}
                      onChange={(e) => setFormData({ ...formData, rol: e.target.value })}
                      required
                    >
                      {roles.map((rol) => (
                        <option key={rol.id} value={rol.nombre}>
                          {rol.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  {formData.rol === 'medico' && (
                    <div className={styles.formGroup}>
                      <label>Establecimiento</label>
                      <select
                        value={formData.establecimiento_id}
                        onChange={(e) => setFormData({ ...formData, establecimiento_id: e.target.value })}
                      >
                        <option value="">Sin establecimiento</option>
                        {establecimientos.map((est) => (
                          <option key={est.id} value={est.id}>
                            {est.nombre}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {!isEdit && (
                    <div className={styles.formGroup}>
                      <label>Contraseña *</label>
                      <input
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        required={!isEdit}
                        minLength={6}
                        placeholder="Mínimo 6 caracteres"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Acciones */}
              <div className={styles.actions}>
                <button type="button" onClick={() => router.back()} className={styles.btnCancel}>
                  Cancelar
                </button>
                <button type="submit" className={styles.btnSubmit}>
                  {isEdit ? 'Actualizar Usuario' : 'Crear Usuario'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
