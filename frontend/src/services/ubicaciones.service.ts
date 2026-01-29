export interface Departamento {
  id: number;
  nombre: string;
  codigo: string;
}

export interface Municipio {
  id: number;
  departamento_id: number;
  nombre: string;
  codigo_postal: string;
  tiene_zonas: boolean;
}

export interface Zona {
  id: number;
  municipio_id: number;
  numero: number;
  nombre: string;
  codigo_postal: string;
}

export interface UbicacionCompleta {
  municipio_id: number;
  municipio: string;
  municipio_codigo_postal: string;
  tiene_zonas: boolean;
  departamento_id: number;
  departamento: string;
  departamento_codigo: string;
  codigo_postal: string;
  zona?: Zona;
}

class UbicacionesService {
  private baseURL = 'http://localhost:5003/api/ubicaciones';

  async getDepartamentos(): Promise<Departamento[]> {
    const response = await fetch(`${this.baseURL}/departamentos`);
    const result = await response.json();
    return result.data || [];
  }

  async getMunicipiosByDepartamento(departamentoId: number): Promise<Municipio[]> {
    const response = await fetch(`${this.baseURL}/municipios/${departamentoId}`);
    const result = await response.json();
    return result.data || [];
  }

  async getZonasByMunicipio(municipioId: number): Promise<{ zonas: Zona[]; tiene_zonas: boolean }> {
    const response = await fetch(`${this.baseURL}/zonas/${municipioId}`);
    const result = await response.json();
    return {
      zonas: result.data || [],
      tiene_zonas: result.tiene_zonas || false
    };
  }

  async getCodigoPostal(municipioId: number, zonaId?: number): Promise<string> {
    const params = new URLSearchParams({ municipio_id: municipioId.toString() });
    if (zonaId) {
      params.append('zona_id', zonaId.toString());
    }
    
    const response = await fetch(`${this.baseURL}/codigo-postal?${params}`);
    const result = await response.json();
    return result.codigo_postal || '';
  }

  async getUbicacionCompleta(municipioId: number, zonaId?: number): Promise<UbicacionCompleta | null> {
    const params = new URLSearchParams({ municipio_id: municipioId.toString() });
    if (zonaId) {
      params.append('zona_id', zonaId.toString());
    }
    
    const response = await fetch(`${this.baseURL}/ubicacion-completa?${params}`);
    const result = await response.json();
    return result.success ? result.data : null;
  }
}

export default new UbicacionesService();
