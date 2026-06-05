import { asyncHandler } from '../utils/asyncHandler.js';
import { getStats, getCharts } from '../services/analytics.service.js';

/** GET /api/dashboard/stats */
export const stats = asyncHandler(async (req, res) => {
  res.json(await getStats(req.user.id));
});

/** GET /api/dashboard/charts */
export const charts = asyncHandler(async (req, res) => {
  res.json(await getCharts(req.user.id));
});

export default { stats, charts };
