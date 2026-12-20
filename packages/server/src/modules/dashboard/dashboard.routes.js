import express from 'express';
import { asyncHandler } from '../../middleware/asyncHandler.js';
import { protect } from '../../middleware/auth.js';
import { getStatsCtrl } from './dashboard.controller.js';

const router = express.Router();

router.get('/stats', protect, asyncHandler(getStatsCtrl));

export default router;
