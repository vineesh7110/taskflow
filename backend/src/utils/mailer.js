import { env } from '../config/env.js';

/**
 * Sends the reset link through Brevo's HTTPS API. HTTPS is used instead of SMTP
 * because free hosting plans commonly block outgoing SMTP ports.
 */
export async function sendPasswordResetEmail(user, link) {
  if (!env.mailEnabled) {
    if (env.NODE_ENV === 'development') console.log(`[dev] Password reset link: ${link}`);
    return;
  }

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({
      sender: { name: 'TaskFlow', email: env.MAIL_FROM },
      to: [{ email: user.email }],
      subject: 'Reset your TaskFlow password',
      textContent: `Hello,\n\nUse this link within 30 minutes to choose a new password:\n${link}\n\nIf you did not ask for this, you can ignore this email.`,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Mail provider answered ${response.status}`);
}
