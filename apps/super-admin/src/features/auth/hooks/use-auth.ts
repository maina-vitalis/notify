'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api/client';
import { useAuthStore, type SuperAdminUser } from '@/lib/stores/auth.store';

interface LoginCredentials {
  email: string;
  password: string;
}

interface LoginResponse {
  message: string;
  accessToken: string;
  user: SuperAdminUser;
}

export function useLogin() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const setAuth = useAuthStore((s) => s.setAuth);

  return useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const response = await apiClient.post<LoginResponse>(
        '/auth/login',
        credentials,
      );

      const data = response.data;

      // Restrict access strictly to super_admin users
      if (data.user.platformRole !== 'super_admin') {
        throw new Error(
          'Access denied. Only Super Administrators can log into this dashboard.',
        );
      }

      return data;
    },
    onSuccess: (data) => {
      setAuth(data.user, data.accessToken);
      queryClient.setQueryData(['currentUser'], data.user);
      router.push('/dashboard');
    },
  });
}

export function useCurrentUser() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);

  return useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      const response = await apiClient.get<{ user: SuperAdminUser }>('/auth/me');
      return response.data.user;
    },
    enabled: isAuthenticated,
    initialData: user ?? undefined,
  });
}

export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const logout = useAuthStore((s) => s.logout);

  return () => {
    logout();
    queryClient.clear();
    router.push('/login');
  };
}
