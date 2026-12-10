import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { loginRequest, logoutRequest, verifyRequest } from '../services/api';
import type { RolUsuario, UsuarioSesion } from '../types/auth';

interface AuthContextValue {
  token: string;
  user: UsuarioSesion | null;
  checkingSession: boolean;
  isAuthenticated: boolean;
  login: (usuario: string, password: string) => Promise<UsuarioSesion>;
  logout: () => void;
  hasRole: (roles: RolUsuario[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string>(() => localStorage.getItem('token') ?? '');
  const [user, setUser] = useState<UsuarioSesion | null>(() => {
    const saved = localStorage.getItem('user');
    if (!saved) return null;
    try {
      return JSON.parse(saved) as UsuarioSesion;
    } catch {
      return null;
    }
  });
  const [checkingSession, setCheckingSession] = useState<boolean>(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    if (!savedToken) {
      setCheckingSession(false);
      return;
    }

    let active = true;
    verifyRequest()
      .then((res) => {
        if (!active) return;
        if (res.success && res.user && (res.user.rol === 'admin' || res.user.rol === 'invitado')) {
          setUser(res.user);
          localStorage.setItem('user', JSON.stringify(res.user));
        } else {
          setToken('');
          setUser(null);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      })
      .catch(() => {
        if (!active) return;
        setToken('');
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = async (usuario: string, password: string): Promise<UsuarioSesion> => {
    const data = await loginRequest(usuario, password);
    if (!data.success || !data.token || !data.user) {
      throw new Error(data.message || 'Credenciales inválidas');
    }

    if (data.user.rol !== 'admin' && data.user.rol !== 'invitado') {
      throw new Error('Rol de usuario no permitido en este sistema');
    }

    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data.user;
  };

  const logout = (): void => {
    void logoutRequest().catch(() => {});
    setToken('');
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const hasRole = (roles: RolUsuario[]): boolean => {
    if (!user) return false;
    return roles.includes(user.rol);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        checkingSession,
        isAuthenticated: Boolean(token && user),
        login,
        logout,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
}