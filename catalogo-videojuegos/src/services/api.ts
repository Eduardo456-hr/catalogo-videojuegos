import axios from 'axios';
import type { LoginResponse, VerifyResponse } from '../types/auth';
import type {
  GenerosResponse,
  PlataformasResponse,
  Videojuego,
  VideojuegoInput,
  VideojuegosResponse,
} from '../types/game';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost/apicat';

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function extractApiError(err: unknown, fallback: string): Error {
  if (axios.isAxiosError<{ message?: string }>(err)) {
    const serverMsg = err.response?.data?.message;
    if (serverMsg) {
      return new Error(`${serverMsg} (${err.response?.status ?? ''})`.trim());
    }
    if (err.message) {
      return new Error(err.message);
    }
  }
  return err instanceof Error ? err : new Error(fallback);
}

export async function loginRequest(usuario: string, password: string): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/login.php', { usuario, password });
  return data;
}

export async function verifyRequest(): Promise<VerifyResponse> {
  const { data } = await api.get<VerifyResponse>('/verify.php');
  return data;
}

export async function logoutRequest(): Promise<void> {
  await api.get('/logout.php');
}

export async function getVideojuegos(): Promise<Videojuego[]> {
  const { data } = await api.get<VideojuegosResponse>('/videojuegos.php');
  if (!data.success || !Array.isArray(data.videojuegos)) {
    throw new Error(data.message || 'Error al obtener los videojuegos');
  }
  return data.videojuegos;
}

export async function createVideojuego(game: VideojuegoInput): Promise<VideojuegosResponse> {
  try {
    const { data } = await api.post<VideojuegosResponse>('/videojuegos.php', game);
    if (!data.success) {
      throw new Error(data.message || 'Error al registrar el videojuego');
    }
    return data;
  } catch (err) {
    throw extractApiError(err, 'Error al registrar el videojuego');
  }
}

export async function updateVideojuego(game: VideojuegoInput): Promise<VideojuegosResponse> {
  try {
    const { data } = await api.put<VideojuegosResponse>(`/videojuegos.php?id=${game.id}`, game);
    if (!data.success) {
      throw new Error(data.message || 'Error al actualizar el videojuego');
    }
    return data;
  } catch (err) {
    throw extractApiError(err, 'Error al actualizar el videojuego');
  }
}

export async function deleteVideojuego(id: number): Promise<VideojuegosResponse> {
  try {
    const { data } = await api.delete<VideojuegosResponse>(`/videojuegos.php?id=${id}`, {
      data: { id },
    });
    if (!data.success) {
      throw new Error(data.message || 'Error al eliminar el videojuego');
    }
    return data;
  } catch (err) {
    throw extractApiError(err, 'Error al eliminar el videojuego');
  }
}

export async function getPlataformas(): Promise<PlataformasResponse> {
  const { data } = await api.get<PlataformasResponse>('/plataformas.php');
  return data;
}

export async function getGeneros(): Promise<GenerosResponse> {
  const { data } = await api.get<GenerosResponse>('/generos.php');
  return data;
}

export default api;