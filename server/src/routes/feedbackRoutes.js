import express from 'express';
import * as feedbackController from '../controllers/feedbackController.js';
import * as productRequestController from '../controllers/productRequestController.js';
import { staffOnly } from '../middlewares/jwtMiddleware.js';

const router = express.Router();

// ── Feedback ───────────────────────────────────────────────────────────────
router.get("/", staffOnly,             feedbackController.listFeedback);
router.get("/stats", staffOnly,        feedbackController.feedbackStats);
router.get("/export", staffOnly,       feedbackController.exportFeedback);
router.patch("/:id/status", staffOnly, feedbackController.patchFeedbackStatus);

// ── Public submit ──────────────────────────────────────────────────────────
router.post("/rate-us",         feedbackController.submitRating);

// ── Product requests ───────────────────────────────────────────────────────
router.get("/product-requests", staffOnly,             productRequestController.listProductRequests);
router.patch("/product-requests/:id/status", staffOnly, productRequestController.patchRequestStatus);
router.post("/product-request",              feedbackController.submitProductRequest);

export default router;