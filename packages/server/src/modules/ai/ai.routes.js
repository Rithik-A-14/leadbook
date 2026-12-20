import express from 'express';
import { asyncHandler } from '../../middleware/asyncHandler.js';
import { protect } from '../../middleware/auth.js';
import { leadSummaryCtrl, aiStatusCtrl } from './ai.controller.js';

const router = express.Router();

router.get('/status', protect, asyncHandler(aiStatusCtrl));
router.post('/lead-summary', protect, asyncHandler(leadSummaryCtrl));

export default router;
