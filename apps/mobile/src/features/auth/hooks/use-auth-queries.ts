import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { mobileApiClient } from '../../../lib/api-client';
import {
  useMobileAuthStore,
  type MobileUser,
  type MobileMember,
  type MobileInstitution,
} from '../../../lib/stores/auth-store';

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  institutionCode: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

interface AuthResponse {
  message: string;
  accessToken: string;
  user: MobileUser;
  institution: MobileInstitution | null;
  member: MobileMember | null;
}

export function useRegister() {
  const queryClient = useQueryClient();
  const setAuth = useMobileAuthStore((s) => s.setAuth);

  return useMutation({
    mutationFn: async (payload: RegisterPayload) => {
      const response = await mobileApiClient.post<AuthResponse>(
        '/auth/register',
        payload,
      );
      return response.data;
    },
    onSuccess: (data) => {
      setAuth({
        user: data.user,
        member: data.member,
        institution: data.institution,
        accessToken: data.accessToken,
      });
      queryClient.setQueryData(['currentUser'], data.user);
    },
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  const setAuth = useMobileAuthStore((s) => s.setAuth);

  return useMutation({
    mutationFn: async (payload: LoginPayload) => {
      const response = await mobileApiClient.post<AuthResponse>(
        '/auth/login',
        payload,
      );
      return response.data;
    },
    onSuccess: (data) => {
      setAuth({
        user: data.user,
        member: data.member,
        institution: data.institution,
        accessToken: data.accessToken,
      });
      queryClient.setQueryData(['currentUser'], data.user);
    },
  });
}

export function useCurrentUser() {
  const isAuthenticated = useMobileAuthStore((s) => s.isAuthenticated);
  const user = useMobileAuthStore((s) => s.user);

  return useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      const response = await mobileApiClient.get<{
        user: MobileUser;
        institution: MobileInstitution | null;
        member: MobileMember | null;
      }>('/auth/me');
      return response.data;
    },
    enabled: isAuthenticated,
    initialData: user
      ? {
          user,
          institution: useMobileAuthStore.getState().institution,
          member: useMobileAuthStore.getState().member,
        }
      : undefined,
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const logout = useMobileAuthStore((s) => s.logout);

  return () => {
    logout();
    queryClient.clear();
  };
}
