import express from 'express';
import { asyncHandler } from '../../middleware/asyncHandler.js';
import { protect } from '../../middleware/auth.js';
import { salesInsightsCtrl } from './sales-insights.controller.js';

const router = express.Router();

router.post('/sales-insights', protect, asyncHandler(salesInsightsCtrl));

export default router;
