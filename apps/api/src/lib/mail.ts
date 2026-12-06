import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;
export async function sendOtpEmail(to: string, otp: string) {
  if (!resend) {
    console.log(`[DEV] OTP for ${to}: ${otp}`); // no key set: print the code
    return;
  }

  await resend.emails.send({
    from: process.env.EMAIL_FROM!, // e.g. "Notify <no-reply@yourdomain.com>"
    to,
    subject: 'Your verification code',
    text: `Your code is ${otp}. It expires in 5 minutes.`,
  });
}

export async function sendPasswordResetEmail(to: string, code: string) {
  if (!resend) {
    console.log(`[DEV] Password reset code for ${to}: ${code}`);
    return;
  }

  await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to,
    subject: 'Reset your Notify password',
    text:
      `Your password reset code is ${code}. It expires in 10 minutes.\n\n` +
      `If you didn't request this, you can ignore this email. Your password won't change.`,
  });
}
