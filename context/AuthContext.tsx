import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { AppUser, UserRole, VehicleType } from '@/types';

const AUTH_KEY = '@onroadfix_user';

/** In-memory auth persistence (no extra dependency). Install @react-native-async-storage/async-storage for persistent login. */
const storage = {
  _mem: new Map<string, string>(),
  async getItem(key: string): Promise<string | null> {
    return this._mem.get(key) ?? null;
  },
  async setItem(key: string, value: string): Promise<void> {
    this._mem.set(key, value);
  },
  async removeItem(key: string): Promise<void> {
    this._mem.delete(key);
  },
};

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  vehicleType?: VehicleType;
  vehicleModel?: string;
}

export interface UpdateProfileInput {
  name?: string;
  vehicleType?: VehicleType;
  vehicleModel?: string;
}

interface AuthContextValue {
  user: AppUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  /** All registered mechanic users (so car owner dashboard can show them) */
  registeredMechanics: AppUser[];
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (input: RegisterInput) => Promise<{ success: boolean; error?: string }>;
  updateProfile: (updates: UpdateProfileInput) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// In-memory store (no backend). Keyed by email, value = { password, user }
const USER_STORE: Map<string, { password: string; user: AppUser }> = new Map();

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [registeredMechanics, setRegisteredMechanics] = useState<AppUser[]>([]);

  const loadStoredUser = useCallback(async () => {
    try {
      const raw = await storage.getItem(AUTH_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AppUser;
        setUser(parsed);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStoredUser();
  }, [loadStoredUser]);

  const persistUser = useCallback(async (u: AppUser | null) => {
    if (u) await storage.setItem(AUTH_KEY, JSON.stringify(u));
    else await storage.removeItem(AUTH_KEY);
    setUser(u);
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
      const normalized = email.trim().toLowerCase();
      const stored = USER_STORE.get(normalized);
      if (!stored || stored.password !== password) {
        return { success: false, error: 'Invalid email or password' };
      }
      await persistUser(stored.user);
      return { success: true };
    },
    [persistUser]
  );

  const register = useCallback(
    async (input: RegisterInput): Promise<{ success: boolean; error?: string }> => {
      const normalized = input.email.trim().toLowerCase();
      if (USER_STORE.has(normalized)) {
        return { success: false, error: 'Email already registered' };
      }
      if (input.role === 'owner' && (!input.vehicleType || !input.vehicleModel?.trim())) {
        return { success: false, error: 'Vehicle type and model are required for car owners' };
      }
      const newUser: AppUser = {
        id: `user-${Date.now()}`,
        name: input.name.trim(),
        email: normalized,
        role: input.role,
        ...(input.role === 'owner' && {
          vehicleType: input.vehicleType,
          vehicleModel: input.vehicleModel?.trim() ?? '',
        }),
      };
      USER_STORE.set(normalized, { password: input.password, user: newUser });
      if (newUser.role === 'mechanic') {
        setRegisteredMechanics((prev) => [...prev, newUser]);
      }
      await persistUser(newUser);
      return { success: true };
    },
    [persistUser]
  );

  const updateProfile = useCallback(
    async (updates: UpdateProfileInput): Promise<{ success: boolean; error?: string }> => {
      if (!user) return { success: false, error: 'Not logged in' };
      const normalized = user.email.trim().toLowerCase();
      const stored = USER_STORE.get(normalized);
      if (!stored) return { success: false, error: 'Account not found' };
      const updatedUser: AppUser = {
        ...stored.user,
        ...(updates.name != null && { name: updates.name.trim() }),
        ...(user.role === 'owner' && updates.vehicleType != null && { vehicleType: updates.vehicleType }),
        ...(user.role === 'owner' && updates.vehicleModel != null && { vehicleModel: updates.vehicleModel.trim() }),
      };
      USER_STORE.set(normalized, { ...stored, user: updatedUser });
      if (user.role === 'mechanic') {
        setRegisteredMechanics((prev) =>
          prev.map((m) => (m.id === updatedUser.id ? updatedUser : m))
        );
      }
      await persistUser(updatedUser);
      return { success: true };
    },
    [user]
  );

  const logout = useCallback(async () => {
    await persistUser(null);
  }, [persistUser]);

  const value: AuthContextValue = {
    user,
    isLoading,
    isAuthenticated: !!user,
    registeredMechanics,
    login,
    register,
    updateProfile,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
