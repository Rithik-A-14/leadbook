import { pool } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';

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
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-flash-lite-latest';
  const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

  if (!GEMINI_API_KEY) {
    throw new AppError('GEMINI_API_KEY not configured', 500);
  }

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

  const response = await fetch(GEMINI_URL + '?key=' + GEMINI_API_KEY, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: EMAIL_SCHEMA,
        temperature: 0.5,
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new AppError(`Gemini API error: ${errorText}`, 502);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new AppError('Empty response from Gemini', 502);
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    throw new AppError('Gemini returned invalid JSON', 502);
  }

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
