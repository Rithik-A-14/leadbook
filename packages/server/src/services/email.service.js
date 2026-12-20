/**
 * Mock email service for magic links.
 * In production, replace with a real email provider (Resend, SendGrid, SES, etc.).
 */
export async function sendMagicLinkEmail(email, magicLink) {
  console.log(`[MOCK EMAIL] Magic link for ${email}: ${magicLink}`);
  return { messageId: `mock-${Date.now()}`, to: email };
}

export default { sendMagicLinkEmail };
