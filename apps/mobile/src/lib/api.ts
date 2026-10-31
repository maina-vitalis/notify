import { API_URL, authClient } from "./auth-client";

export async function apiFetch(path: string, init: RequestInit = {}) {
  const cookie = await authClient.getCookie();
  console.log(cookie);

  return fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    credentials: "omit",
  });
}
