import Incident from '../models/Incident.js';
import Deployment from '../models/Deployment.js';

export const getDashboardSummary = async (_req, res) => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [open, investigating, resolved, critical, deploymentsToday, latestDeployments, severityCounts] =
    await Promise.all([
      Incident.countDocuments({ status: 'open' }),
      Incident.countDocuments({ status: 'investigating' }),
      Incident.countDocuments({ status: 'resolved' }),
      Incident.countDocuments({ status: { $ne: 'resolved' }, severity: { $in: ['P0', 'P1'] } }),
      Deployment.countDocuments({ createdAt: { $gte: startOfDay } }),
      Deployment.find().sort({ createdAt: -1 }).limit(5).lean(),
      Incident.aggregate([
        { $match: { status: { $ne: 'resolved' } } },
        { $group: { _id: '$severity', count: { $sum: 1 } } },
      ]),
    ]);

  const bySeverity = { P0: 0, P1: 0, P2: 0, P3: 0 };
  severityCounts.forEach(({ _id, count }) => { bySeverity[_id] = count; });

  res.json({
    success: true,
    data: { open, investigating, resolved, critical, deploymentsToday, bySeverity, latestDeployments },
  });
};
