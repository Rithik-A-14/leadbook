import { generateEmail } from './email-generator.service.js';

export async function emailGeneratorCtrl(req, res) {
  const { userId } = req.user;
  const { leadId, purpose, tone } = req.body;

  if (!leadId) {
    throw new AppError('leadId is required', 400);
  }
  if (!purpose) {
    throw new AppError('purpose is required', 400);
  }
  if (!tone) {
    throw new AppError('tone is required', 400);
  }

  const result = await generateEmail({ userId, leadId, purpose, tone });
  res.status(200).json(result);
}

export default { emailGeneratorCtrl };
