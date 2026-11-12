import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const secureStorageAdapter: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    if (Platform.OS === 'web') {
      return typeof window !== 'undefined' ? localStorage.getItem(name) : null;
    }
    return SecureStore.getItemAsync(name);
  },
  setItem: async (name: string, value: string): Promise<void> => {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') localStorage.setItem(name, value);
      return;
    }
    await SecureStore.setItemAsync(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') localStorage.removeItem(name);
      return;
    }
    await SecureStore.deleteItemAsync(name);
  },
};

export interface MobileUser {
  id: string;
  name: string;
  email: string;
  platformRole: 'user' | 'super_admin';
}

export interface MobileMember {
  id: string;
  role: string;
}

export interface MobileInstitution {
  id: string;
  name: string;
  code: string;
}

interface AuthState {
  user: MobileUser | null;
  member: MobileMember | null;
  institution: MobileInstitution | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  setAuth: (payload: {
    user: MobileUser;
    member: MobileMember | null;
    institution: MobileInstitution | null;
    accessToken: string;
  }) => void;
  logout: () => void;
}

export const useMobileAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      member: null,
      institution: null,
      accessToken: null,
      isAuthenticated: false,
      setAuth: ({ user, member, institution, accessToken }) =>
        set({
          user,
          member,
          institution,
          accessToken,
          isAuthenticated: true,
        }),
      logout: () =>
        set({
          user: null,
          member: null,
          institution: null,
          accessToken: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: 'notify-mobile-auth',
      storage: createJSONStorage(() => secureStorageAdapter),
    },
  ),
);
