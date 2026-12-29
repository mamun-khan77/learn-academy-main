import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { AuthContext } from './auth';
import {
  AUTH_TOKEN_KEY,
  adminLoginApi,
  getMeApi,
  loginApi,
  logoutApi,
  registerApi,
  type AuthUser,
} from '@/lib/api';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(() => {
    return typeof window !== 'undefined' ? localStorage.getItem(AUTH_TOKEN_KEY) : null;
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load and verify initial session profile if token exists
  const refreshProfile = useCallback(async (): Promise<AuthUser | null> => {
    const token = typeof window !== 'undefined' ? localStorage.getItem(AUTH_TOKEN_KEY) : null;
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return null;
    }

    try {
      const profile = await getMeApi();
      setUser(profile);
      return profile;
    } catch {
      // Invalid or expired token
      if (typeof window !== 'undefined') {
        localStorage.removeItem(AUTH_TOKEN_KEY);
      }
      setAccessToken(null);
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = useCallback(async (email: string, password: string): Promise<AuthUser> => {
    const res = await loginApi({ email, password });
    if (typeof window !== 'undefined') {
      localStorage.setItem(AUTH_TOKEN_KEY, res.accessToken);
    }
    setAccessToken(res.accessToken);
    setUser(res.user);
    return res.user;
  }, []);

  const loginAdmin = useCallback(async (email: string, password: string): Promise<AuthUser> => {
    const res = await adminLoginApi({ email, password });
    if (typeof window !== 'undefined') {
      localStorage.setItem(AUTH_TOKEN_KEY, res.accessToken);
    }
    setAccessToken(res.accessToken);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(
    async (payload: { fullName: string; email: string; password: string; phone?: string }): Promise<AuthUser> => {
      const res = await registerApi(payload);
      if (typeof window !== 'undefined') {
        localStorage.setItem(AUTH_TOKEN_KEY, res.accessToken);
      }
      setAccessToken(res.accessToken);
      setUser(res.user);
      return res.user;
    },
    []
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await logoutApi();
    } catch {
      // Ignore network errors on logout
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(AUTH_TOKEN_KEY);
      }
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  const value = {
    user,
    accessToken,
    isAuthenticated: Boolean(user && accessToken),
    isLoading,
    login,
    loginAdmin,
    register,
    logout,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

