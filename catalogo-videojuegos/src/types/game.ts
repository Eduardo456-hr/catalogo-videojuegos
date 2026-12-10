export interface Videojuego {
  id: number;
  titulo: string;
  plataforma: string;
  genero: string;
  anio: number;
  precio: number | string;
}

export interface VideojuegoInput {
  id?: number;
  titulo: string;
  plataforma: string;
  genero: string;
  anio: number;
  precio: number;
}

export interface Plataforma {
  id: number;
  nombre: string;
  fabricante: string;
}

export interface Genero {
  id: number;
  nombre: string;
  descripcion: string;
}

export interface VideojuegosResponse {
  success: boolean;
  total?: number;
  videojuegos?: Videojuego[];
  message?: string;
  id?: number | string;
}

export interface PlataformasResponse {
  success: boolean;
  total?: number;
  plataformas?: Plataforma[];
  message?: string;
}

export interface GenerosResponse {
  success: boolean;
  total?: number;
  generos?: Genero[];
  message?: string;
}