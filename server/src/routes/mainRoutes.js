// Import routes
import express from 'express';
const router = express.Router();
import userRoutes from './userRoutes.js';
import authenticationRoute from './authenticationRoute.js';
import productRoutes from './productRoutes.js';
import categoryRoutes from './categoryRoutes.js';
import taskCategoryRoutes from './taskCategoryRoutes.js';
import taskRoutes from './taskRoutes.js';
import transactionRoutes from './transactionRoutes.js';
import leaderboardRoutes from './leaderboardRoutes.js';
import feedbackRoutes from './feedbackRoutes.js';
import archiveRoutes from './archiveRoutes.js';
import imageRoutes from './imageRoutes.js';
import screensaverRoutes from './screensaverRoutes.js';
import exportRoutes from './exportRoutes.js';
import adminRoutes from './adminRoutes.js';
import orderRoutes from './orderRoutes.js';
import settingsRoutes from './settingsRoutes.js';

router.use('/users', userRoutes);
router.use('/authentication', authenticationRoute);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/taskCategories', taskCategoryRoutes);
router.use('/tasks', taskRoutes);
router.use('/transactions', transactionRoutes);
router.use('/leaderboard', leaderboardRoutes);
router.use('/feedback', feedbackRoutes);
router.use('/archive', archiveRoutes);
router.use('/images', imageRoutes);
router.use('/screensaver-images', screensaverRoutes);
router.use('/export', exportRoutes);
router.use('/admin', adminRoutes);
router.use('/orders', orderRoutes);
router.use('/settings', settingsRoutes);

export default router;
