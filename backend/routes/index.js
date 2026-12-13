import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { optionalAuth, requireAdmin, requireAuth } from '../middleware/auth.js';
import { uploadItemFiles } from '../middleware/upload.js';
import * as auth from '../controllers/authController.js';
import * as users from '../controllers/userController.js';
import * as items from '../controllers/itemController.js';
import * as favorites from '../controllers/favoriteController.js';
import * as admin from '../controllers/adminController.js';

const router = Router();

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, standardHeaders: true, legacyHeaders: false });

// Auth: one login for everyone; the response includes the user's role.
router.post('/auth/register', authLimiter, auth.register);
router.post('/auth/login', authLimiter, auth.login);
router.post('/auth/google', authLimiter, auth.googleLogin);
router.get('/auth/me', requireAuth, auth.me);

// Current user's account
router.put('/users/me', requireAuth, users.updateProfile);
router.put('/users/me/password', requireAuth, users.changePassword);
router.delete('/users/me', requireAuth, users.deleteAccount);
router.get('/users/me/scores', requireAuth, users.getScores);

// Public stats
router.get('/stats', admin.getPublicStats);

// Content: anyone can read, admins write.
router.get('/items', optionalAuth, items.getItems);
router.get('/items/recent-pdfs', items.getRecentPdfs);
router.get('/items/:id', optionalAuth, items.getItemById);
router.post('/items/:id/submit', requireAuth, items.submitExam);
router.post('/items', requireAuth, requireAdmin, uploadItemFiles, items.createItem);
router.put('/items/:id', requireAuth, requireAdmin, uploadItemFiles, items.updateItem);
router.delete('/items/:id', requireAuth, requireAdmin, items.deleteItem);

// Favorites
router.get('/favorites', requireAuth, favorites.getFavorites);
router.post('/favorites', requireAuth, favorites.addFavorite);
router.delete('/favorites/:paperId', requireAuth, favorites.removeFavorite);

// Admin
router.get('/admin/statistics', requireAuth, requireAdmin, admin.getStatistics);

export default router;
