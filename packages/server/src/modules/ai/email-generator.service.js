import { pool } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { callGeminiJson } from './gemini.client.js';

const EMAIL_SCHEMA = {
  type: 'object',
  properties: {
    subject: { type: 'string' },
    body: { type: 'string' },
  },
  required: ['subject', 'body'],
};

const PURPOSES = {
  follow_up: 'Follow-up',
  introduction: 'Introduction',
  check_in: 'Check-in',
  proposal: 'Proposal',
  reconnect: 'Reconnect',
};

const TONES = {
  professional: 'Professional',
  friendly: 'Friendly',
  urgent: 'Urgent',
  casual: 'Casual',
};

export async function generateEmail({ userId, leadId, purpose, tone }) {

  // Fetch the lead (user_id-scoped)
  const leadResult = await pool.query(
    `SELECT id, name, email, phone, stage, priority, source, value,
            expected_close_date AS expectedCloseDate, notes, created_at
     FROM leads
     WHERE id = $1 AND user_id = $2`,
    [leadId, userId]
  );
  if (leadResult.rowCount === 0) {
    throw new AppError('Lead not found', 404);
  }
  const lead = leadResult.rows[0];

  const purposeLabel = PURPOSES[purpose] || purpose;
  const toneLabel = TONES[tone] || tone;

  const prompt = `
Write a professional sales email for this lead.

Lead details:
- Name: ${lead.name}
- Email: ${lead.email || 'Not provided'}
- Phone: ${lead.phone || 'Not provided'}
- Stage: ${lead.stage}
- Priority: ${lead.priority}
- Source: ${lead.source || 'Not provided'}
- Value: $${lead.value || 0}
- Notes: ${lead.notes || 'None'}

Purpose: ${purposeLabel}
Tone: ${toneLabel}

Return ONLY a JSON object with:
- subject: email subject line (max 60 chars)
- body: email body text (max 300 words, professional, includes a clear call to action)
`;

  const parsed = await callGeminiJson({
    prompt,
    responseSchema: EMAIL_SCHEMA,
    temperature: 0.5,
  });

  return {
    leadId,
    purpose,
    tone,
    subject: parsed.subject,
    body: parsed.body,
    generatedAt: new Date().toISOString(),
  };
}

export default { generateEmail };
