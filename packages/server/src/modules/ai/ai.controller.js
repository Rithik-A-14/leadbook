import { getLeadSummary } from './ai.service.js';
import { AppError } from '../../utils/AppError.js';

export async function leadSummaryCtrl(req, res) {
  const userId = req.user.id;
  const { leadId } = req.body;

  if (!leadId) {
    throw new AppError('leadId is required', 400);
  }

  const summary = await getLeadSummary({ userId, leadId });
  res.status(200).json(summary);
}

export async function aiStatusCtrl(_req, res) {
  const connected = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());
  const model = process.env.GEMINI_MODEL || 'gemini-flash-lite-latest';
  res.status(200).json({ connected, model });
}

export default { leadSummaryCtrl, aiStatusCtrl };
