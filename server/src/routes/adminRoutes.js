import { Router } from "express";
import * as adminController from "../controllers/adminController.js";
import { staffOnly } from "../middlewares/jwtMiddleware.js";

const adminRouter = Router();

// Retrieve dashboard statistics (staff only)
adminRouter.get("/metrics", staffOnly, adminController.getAdminDashboardMetrics);

export default adminRouter;
