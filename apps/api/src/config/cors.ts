/**
 * Parses comma-separated CORS origins from environment variable (CORS_ORIGINS or ALLOWED_ORIGINS)
 * and combines them with standard development and mobile origins.
 */
export function getCorsOrigins(): string[] {
  const defaultOrigins = [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:3002',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:3001',
    'http://127.0.0.1:3002',
    'http://localhost:8081',
    'http://localhost:19006',
    'notify://',
  ];

  const rawOrigins =
    process.env.CORS_ORIGINS || process.env.ALLOWED_ORIGINS || '';

  const parsedOrigins = rawOrigins
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, '')) // trim whitespace and trailing slashes
    .filter(Boolean);

  // Return unique list
  return Array.from(new Set([...defaultOrigins, ...parsedOrigins]));
}

/**
 * Validates an incoming request Origin against allowed origins,
 * supporting exact matches, wildcards (e.g. https://*.vercel.app),
 * local development IPs (192.168.x.x, 10.x.x.x), and native Expo schemes.
 */
export function isOriginAllowed(
  origin: string | undefined,
  allowedOrigins: string[],
): boolean {
  // Allow requests without Origin header (mobile apps, curl, health checks, server-to-server)
  if (!origin) {
    return true;
  }

  // Normalize origin
  const normalizedOrigin = origin.replace(/\/$/, '');

  // 1. Check against configured origins (exact match or wildcard)
  const matchesConfigured = allowedOrigins.some((allowed) => {
    if (allowed === '*') return true;
    if (allowed.includes('*')) {
      const escaped = allowed
        .replace(/[.+?^${}()|[\]\\]/g, '\\$&') // escape regex special chars except *
        .replace(/\*/g, '.*');
      return new RegExp(`^${escaped}$`, 'i').test(normalizedOrigin);
    }
    return allowed.toLowerCase() === normalizedOrigin.toLowerCase();
  });

  if (matchesConfigured) {
    return true;
  }

  // 2. Check for local network / LAN IPs and Expo schemes
  const isLocalDevNetwork =
    /^http:\/\/192\.168\.\d{1,3}\.\d{1,3}:(3000|8081|19006)$/.test(
      normalizedOrigin,
    ) ||
    /^http:\/\/10\.\d{1,3}\.\d{1,3}\.\d{1,3}:(3000|8081|19006)$/.test(
      normalizedOrigin,
    ) ||
    /^exp:\/\//.test(normalizedOrigin);

  return isLocalDevNetwork;
}

/**
 * Returns valid HTTP/HTTPS origins suitable for @nestjs/authentication trustedOrigins.
 * Excludes wildcards and native URL schemes (e.g. notify://) which cannot be parsed by URL.
 */
export function getTrustedOrigins(): string[] {
  return getCorsOrigins().filter((origin) => {
    try {
      const url = new URL(origin);
      return (
        (url.protocol === 'http:' || url.protocol === 'https:') &&
        Boolean(url.host) &&
        !origin.includes('*')
      );
    } catch {
      return false;
    }
  });
}
