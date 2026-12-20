import express from 'express';
import { asyncHandler } from '../../middleware/asyncHandler.js';
import { healthCheck } from '../../config/db.js';

const router = express.Router();

router.get('/health', asyncHandler(async (_req, res) => {
  await healthCheck();
  res.status(200).json({ status: 'ok' });
}));

export default router;
