import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import { AuthContext } from './AuthContextValue';
import { authService } from '../services/authService';
import type {
  User,
  LoginRequest,
  RegisterRequest,
} from '../types/auth';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Registration
  const register = useCallback(
    async (data: RegisterRequest) => {
      const response = await authService.register(data);
      setUser(response.user);
    },
    []
  );

  // Login
  const login = useCallback(async (data: LoginRequest) => {
    const response = await authService.login(data);
    setUser(response.user);
  }, []);

  // Logout
  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  // Handle expired or invalid authentication
  const handleUnauthorized = useCallback(() => {
    setUser(null);
  }, []);

  // Restore authentication after page refresh
  useEffect(() => {
    let active = true;

    async function initializeAuth() {
      try {
        const currentUser = await authService.getCurrentUser();
        if (active) {
          setUser(currentUser);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    window.addEventListener(
      'auth:unauthorized',
      handleUnauthorized
    );
    void initializeAuth();

    return () => {
      active = false;
      window.removeEventListener(
        'auth:unauthorized',
        handleUnauthorized
      );
    };
  }, [handleUnauthorized]);

  
  
  const value = useMemo(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      login,
      register,
      logout,
    }),
    [user, isLoading, login, register, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
