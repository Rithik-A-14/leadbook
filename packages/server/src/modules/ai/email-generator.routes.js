import express from 'express';
import { asyncHandler } from '../../middleware/asyncHandler.js';
import { protect } from '../../middleware/auth.js';
import { emailGeneratorCtrl } from './email-generator.controller.js';

const router = express.Router();

router.post('/email-generator', protect, asyncHandler(emailGeneratorCtrl));

export default router;
