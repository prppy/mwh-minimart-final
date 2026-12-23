// routes/exportRoutes.js
import express from 'express';
import * as ExportController from '../controllers/exportController.js';
import { staffOnly } from '../middlewares/jwtMiddleware.js';

const exportRouter = express.Router();

// Export individual resident records
exportRouter.get('/resident/:userId', staffOnly, ExportController.exportResidentRecords);

// Export category records
exportRouter.get('/category/:categoryId', staffOnly, ExportController.exportCategoryRecords);

// Export all voucher records
exportRouter.get('/all', staffOnly, ExportController.exportAllRecords);

export default exportRouter;
