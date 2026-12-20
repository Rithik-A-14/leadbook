import { getDashboardStats } from './dashboard.service.js';

export async function getStatsCtrl(req, res) {
  const stats = await getDashboardStats({ userId: req.user.id });
  res.status(200).json(stats);
}

export default { getStatsCtrl };
