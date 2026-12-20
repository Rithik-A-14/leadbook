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

export default { leadSummaryCtrl };
