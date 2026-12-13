import Favorite from '../models/favoriteModel.js';
import Item from '../models/itemModel.js';
import { badRequest, conflict, notFound } from '../utils/httpError.js';

// POST /api/favorites. Body: { paperId }
export const addFavorite = async (req, res) => {
  const { paperId } = req.body ?? {};
  if (!paperId) throw badRequest('paperId is required');

  const item = await Item.findById(paperId).lean();
  if (!item) throw notFound('Paper not found');
  const file = item.file || item.markingSchemeFile;
  if (!file) throw badRequest('Only papers with a PDF can be added to favorites');

  if (await Favorite.exists({ userId: req.user._id, paperId })) {
    throw conflict('Paper already in favorites');
  }
  await Favorite.create({ userId: req.user._id, paperId, paperName: item.name, file });
  res.status(201).json({ success: true, message: 'Added to favorites' });
};

// GET /api/favorites
export const getFavorites = async (req, res) => {
  const favorites = await Favorite.find({ userId: req.user._id }).sort({ _id: -1 }).lean();
  res.json({ success: true, favorites });
};

// DELETE /api/favorites/:paperId
export const removeFavorite = async (req, res) => {
  const deleted = await Favorite.findOneAndDelete({ userId: req.user._id, paperId: req.params.paperId });
  if (!deleted) throw notFound('Favorite not found');
  res.json({ success: true, message: 'Removed from favorites' });
};
