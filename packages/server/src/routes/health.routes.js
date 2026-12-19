import express from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { health } from '../controllers/health.controller.js';

const router = express.Router();

router.get('/health', asyncHandler(health));

export default router;
