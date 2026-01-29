'use client';

import { useState, useEffect } from 'react';
import ubicacionesService, { Departamento, Municipio, Zona } from '@/services/ubicaciones.service';
import styles from './UbicacionSelector.module.css';

interface UbicacionSelectorProps {
  departamentoId?: number;
  municipioId?: number;
  zonaId?: number;
  onDepartamentoChange: (id: number) => void;
  onMunicipioChange: (id: number) => void;
  onZonaChange?: (id: number | null) => void;
  onCodigoPostalChange?: (codigoPostal: string) => void;
  disabled?: boolean;
  required?: boolean;
}

export default function UbicacionSelector({
  departamentoId,
  municipioId,
  zonaId,
  onDepartamentoChange,
  onMunicipioChange,
  onZonaChange,
  onCodigoPostalChange,
  disabled = false,
  required = false
}: UbicacionSelectorProps) {
  const [departamentos, setDepartamentos] = useState<Departamento[]>([]);
  const [municipios, setMunicipios] = useState<Municipio[]>([]);
  const [zonas, setZonas] = useState<Zona[]>([]);
  const [tieneZonas, setTieneZonas] = useState(false);
  const [codigoPostal, setCodigoPostal] = useState('');
  const [loading, setLoading] = useState(true);

  // Cargar departamentos al montar
  useEffect(() => {
    cargarDepartamentos();
  }, []);

  // Cargar municipios cuando cambia el departamento
  useEffect(() => {
    if (departamentoId) {
      cargarMunicipios(departamentoId);
    } else {
      setMunicipios([]);
      setZonas([]);
      setTieneZonas(false);
    }
  }, [departamentoId]);

  // Cargar zonas cuando cambia el municipio
  useEffect(() => {
    if (municipioId) {
      cargarZonas(municipioId);
    } else {
      setZonas([]);
      setTieneZonas(false);
      setCodigoPostal('');
    }
  }, [municipioId]);

  // Actualizar código postal cuando cambia la zona
  useEffect(() => {
    if (municipioId) {
      actualizarCodigoPostal(municipioId, zonaId);
    }
  }, [municipioId, zonaId]);

  const cargarDepartamentos = async () => {
    try {
      setLoading(true);
      const data = await ubicacionesService.getDepartamentos();
      setDepartamentos(data);
    } catch (error) {
      console.error('Error al cargar departamentos:', error);
    } finally {
      setLoading(false);
    }
  };

  const cargarMunicipios = async (deptoId: number) => {
    try {
      const data = await ubicacionesService.getMunicipiosByDepartamento(deptoId);
      setMunicipios(data);
    } catch (error) {
      console.error('Error al cargar municipios:', error);
    }
  };

  const cargarZonas = async (munId: number) => {
    try {
      const { zonas: zonasData, tiene_zonas } = await ubicacionesService.getZonasByMunicipio(munId);
      setZonas(zonasData);
      setTieneZonas(tiene_zonas);
      
      // Si no tiene zonas, limpiar la selección de zona
      if (!tiene_zonas && onZonaChange) {
        onZonaChange(null);
      }
    } catch (error) {
      console.error('Error al cargar zonas:', error);
    }
  };

  const actualizarCodigoPostal = async (munId: number, zId?: number) => {
    try {
      const codigo = await ubicacionesService.getCodigoPostal(munId, zId);
      setCodigoPostal(codigo);
      if (onCodigoPostalChange) {
        onCodigoPostalChange(codigo);
      }
    } catch (error) {
      console.error('Error al obtener código postal:', error);
    }
  };

  const handleDepartamentoChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value) {
      onDepartamentoChange(parseInt(value));
    }
    // Limpiar municipio y zona al cambiar departamento
    setMunicipios([]);
    setZonas([]);
    setTieneZonas(false);
  };

  const handleMunicipioChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value) {
      onMunicipioChange(parseInt(value));
    }
  };

  const handleZonaChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (onZonaChange) {
      onZonaChange(value ? parseInt(value) : null);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Cargando ubicaciones...</div>;
  }

  return (
    <div className={styles.ubicacionSelector}>
      <div className={styles.formGroup}>
        <label>Departamento {required && <span className={styles.required}>*</span>}</label>
        <select
          value={departamentoId || ''}
          onChange={handleDepartamentoChange}
          disabled={disabled}
          required={required}
          className={styles.select}
        >
          <option value="">Seleccione un departamento</option>
          {departamentos.map((depto) => (
            <option key={depto.id} value={depto.id}>
              {depto.nombre}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.formGroup}>
        <label>Municipio {required && <span className={styles.required}>*</span>}</label>
        <select
          value={municipioId || ''}
          onChange={handleMunicipioChange}
          disabled={disabled || !departamentoId || municipios.length === 0}
          required={required}
          className={styles.select}
        >
          <option value="">Seleccione un municipio</option>
          {municipios.map((muni) => (
            <option key={muni.id} value={muni.id}>
              {muni.nombre}
            </option>
          ))}
        </select>
      </div>

      {tieneZonas && (
        <div className={styles.formGroup}>
          <label>Zona</label>
          <select
            value={zonaId || ''}
            onChange={handleZonaChange}
            disabled={disabled || !municipioId || zonas.length === 0}
            className={styles.select}
          >
            <option value="">Seleccione una zona</option>
            {zonas.map((zona) => (
              <option key={zona.id} value={zona.id}>
                Zona {zona.numero}
              </option>
            ))}
          </select>
        </div>
      )}

      {codigoPostal && (
        <div className={styles.formGroup}>
          <label>Código Postal</label>
          <input
            type="text"
            value={codigoPostal}
            disabled
            readOnly
            className={styles.inputReadonly}
          />
        </div>
      )}
    </div>
  );
}
