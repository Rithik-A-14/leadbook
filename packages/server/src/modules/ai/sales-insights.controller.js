import { getSalesInsights } from './sales-insights.service.js';

export async function salesInsightsCtrl(req, res) {
  const { userId } = req.user;
  const insights = await getSalesInsights({ userId });
  res.status(200).json(insights);
}

export default { salesInsightsCtrl };
