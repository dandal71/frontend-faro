export type RegistroBase = {
  id: string;
  activo: boolean;
  fechaCreacion: string;
  fechaActualizacion: string;
};

export type Pais = RegistroBase & {
  codigo: string;
  nombre: string;
};

export type Provincia = RegistroBase & {
  paisId: string;
  codigo: string | null;
  nombre: string;
};

export type Localidad = RegistroBase & {
  provinciaId: string;
  nombre: string;
  codigoPostal: string | null;
};

export type RespuestaPaginada<T> = {
  datos: T[];
  pagina: number;
  limite: number;
  total: number;
};
