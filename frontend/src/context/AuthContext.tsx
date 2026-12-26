import React, { createContext, useContext, useState, useCallback } from 'react';
import { User, AuthState } from '../types';
import { demoStudent, demoAdmin } from '../data/users';

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  signup: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    token: null,
  });

  const login = useCallback(async (email: string, _password: string) => {
    // Demo login — swap for real API call when backend is ready
    await new Promise((r) => setTimeout(r, 600)); // simulate network
    if (email === demoStudent.email) {
      setState({ user: demoStudent, isAuthenticated: true, token: 'demo-token-student' });
      return { success: true };
    }
    if (email === demoAdmin.email) {
      setState({ user: demoAdmin, isAuthenticated: true, token: 'demo-token-admin' });
      return { success: true };
    }
    return { success: false, error: 'Invalid email or password.' };
  }, []);

  const signup = useCallback(async (name: string, email: string, _password: string) => {
    await new Promise((r) => setTimeout(r, 600));
    const newUser: User = {
      id: `u-${Date.now()}`,
      name,
      email,
      role: 'student',
      createdAt: new Date().toISOString(),
    };
    setState({ user: newUser, isAuthenticated: true, token: 'demo-token-new' });
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    setState({ user: null, isAuthenticated: false, token: null });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, signup }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
