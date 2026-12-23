// routes/leaderboardRoutes.js
import { Router } from 'express';
import { param, query } from 'express-validator';
import * as leaderboardController from '../controllers/leaderboardController.js';
import { selfOrStaff, staffOnly } from '../middlewares/jwtMiddleware.js';

const leaderboardRouter = Router();

// Validation middleware
const batchNumberValidation = [
  param('batchNumber')
    .isInt({ min: 1 })
    .withMessage('Batch number must be a positive integer')
];

const userIdValidation = [
  param('userId')
    .isInt({ min: 1 })
    .withMessage('User ID must be a positive integer')
];

const leaderboardQueryValidation = [
  query('batchNumber')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Batch number must be a positive integer'),
  query('type')
    .optional()
    .isIn(['current', 'total', 'month', 'year'])
    .withMessage('Type must be current, total, month, or year'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('offset')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Offset must be non-negative')
];

const batchQueryValidation = [
  query('type')
    .optional()
    .isIn(['current', 'total', 'month', 'year'])
    .withMessage('Type must be current, total, month, or year'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('offset')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Offset must be non-negative')
];

const periodValidation = [
  query('period')
    .optional()
    .isIn(['month', 'year', 'all'])
    .withMessage('Period must be month, year, or all'),
  query('batchNumber')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Batch number must be a positive integer')
];

const recentChangesValidation = [
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
  query('hours')
    .optional()
    .isInt({ min: 1, max: 168 })
    .withMessage('Hours must be between 1 and 168 (1 week)'),
  query('batchNumber')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Batch number must be a positive integer')
];

const compareResidentsValidation = [
  query('userIds')
    .notEmpty()
    .withMessage('User IDs are required')
    .custom((value) => {
      const ids = value.split(',').map(id => parseInt(id));
      if (ids.length < 2 || ids.length > 5) {
        throw new Error('Please provide between 2 and 5 user IDs for comparison');
      }
      if (ids.some(id => isNaN(id) || id < 1)) {
        throw new Error('All user IDs must be positive integers');
      }
      return true;
    })
];

// Routes
leaderboardRouter.get('/', staffOnly, leaderboardQueryValidation, leaderboardController.getLeaderboard);
leaderboardRouter.get('/stats', staffOnly, leaderboardController.getLeaderboardStats);

// Dedicated period-based leaderboards for current month/year points
leaderboardRouter.get('/current-month-points', staffOnly, leaderboardQueryValidation, leaderboardController.getLeaderboardByMonth);
leaderboardRouter.get('/current-year-points', staffOnly, leaderboardQueryValidation, leaderboardController.getLeaderboardByYear);

// Public: the leaderboard page. Returns only what the page shows.
leaderboardRouter.get('/month', leaderboardQueryValidation, leaderboardController.getPublicMonthlyLeaderboard);
leaderboardRouter.get('/year', staffOnly, leaderboardQueryValidation, leaderboardController.getLeaderboardByYear);

// Batch-specific routes
leaderboardRouter.get('/batch/:batchNumber', staffOnly, batchNumberValidation.concat(batchQueryValidation), leaderboardController.getLeaderboardByBatch);
leaderboardRouter.get('/batch/:batchNumber/stats', staffOnly, batchNumberValidation.concat(periodValidation), leaderboardController.getBatchStatistics);

// Dedicated batch + period combinations
leaderboardRouter.get('/batch/:batchNumber/current-month-points', staffOnly, batchNumberValidation.concat(leaderboardQueryValidation), leaderboardController.getLeaderboardByMonth);
leaderboardRouter.get('/batch/:batchNumber/current-year-points', staffOnly, batchNumberValidation.concat(leaderboardQueryValidation), leaderboardController.getLeaderboardByYear);

// A resident's own standing, or any resident's for staff
leaderboardRouter.get('/user/:userId/position', selfOrStaff('userId'), userIdValidation, leaderboardController.getUserPosition);
leaderboardRouter.get('/user/:userId/profile', selfOrStaff('userId'), userIdValidation, leaderboardController.getResidentProfile);

// Additional enhanced routes
leaderboardRouter.get('/compare', staffOnly, compareResidentsValidation, leaderboardController.compareResidents);
leaderboardRouter.get('/recent-changes', staffOnly, recentChangesValidation, leaderboardController.getRecentChanges);

leaderboardRouter.get('/top-performers', staffOnly, leaderboardController.getTopPerformers);

export default leaderboardRouter;