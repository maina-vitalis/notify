import { minutes, Throttle } from '@nestjs/throttler';

/**
 * Every route: a generous per-IP cap against floods. Generous because a whole
 * campus can share one NAT address.
 */
export const DEFAULT_THROTTLE = { limit: 300, ttl: minutes(1) };

/**
 * Keys a request by IP plus the email it targets, so one student retrying
 * their own account can't lock out everyone else behind the same campus IP.
 * The guard runs before validation pipes, so the body is still raw here.
 */
function ipAndEmail(req: Record<string, any>): string {
  const email: unknown = req.body?.email;
  const normalized =
    typeof email === 'string' ? email.toLowerCase().trim() : '';
  return `${req.ip}:${normalized}`;
}

/** Password and code guesses: sign-in, token, sign-up, verify-otp, reset-password. */
export const ThrottleAuthAttempt = () =>
  Throttle({ default: { limit: 5, ttl: minutes(1), getTracker: ipAndEmail } });

/** Routes that send an email (OTP, reset code): cost money and spam inboxes. */
export const ThrottleEmailSend = () =>
  Throttle({ default: { limit: 3, ttl: minutes(10), getTracker: ipAndEmail } });
