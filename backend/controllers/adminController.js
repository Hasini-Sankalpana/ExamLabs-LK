import mongoose from 'mongoose';
import User, { ROLES } from '../models/userModel.js';
import Item from '../models/itemModel.js';

const NOT_ADMIN = { role: { $ne: ROLES.ADMIN } };

const countBy = async (field) => {
  const rows = await Item.aggregate([{ $group: { _id: `$${field}`, count: { $sum: 1 } } }]);
  return Object.fromEntries(rows.map((r) => [r._id, r.count]));
};

// GET /api/stats: public numbers for the home and subjects pages.
export const getPublicStats = async (_req, res) => {
  const [byType, bySubject, students] = await Promise.all([
    countBy('option'),
    countBy('subject'),
    User.countDocuments(NOT_ADMIN),
  ]);
  res.json({ success: true, byType, bySubject, students });
};

// GET /api/admin/statistics
export const getStatistics = async (_req, res) => {
  const since = mongoose.Types.ObjectId.createFromTime(Math.floor(Date.now() / 1000) - 30 * 24 * 3600);
  const [byType, bySubject, totalUsers, newUsers30d, recentItems] = await Promise.all([
    countBy('option'),
    countBy('subject'),
    User.countDocuments(NOT_ADMIN),
    User.countDocuments({ ...NOT_ADMIN, _id: { $gte: since } }),
    Item.find().select('name option subject year createdAt').sort({ createdAt: -1 }).limit(6).lean(),
  ]);

  res.json({
    success: true,
    data: {
      totalUsers,
      newUsers30d,
      totalMCQs: byType.mcq ?? 0,
      totalEssayExams: byType.essay ?? 0,
      totalPDFs: byType.pdf ?? 0,
      totalMarkingSchemes: byType.markingScheme ?? 0,
      bySubject,
      recentItems,
    },
  });
};
