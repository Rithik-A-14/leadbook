import express from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import {
  requestMagicLinkCtrl,
  verifyMagicLinkCtrl,
} from '../controllers/magiclink.controller.js';

const router = express.Router();

router.post('/', asyncHandler(requestMagicLinkCtrl));
router.get('/verify', asyncHandler(verifyMagicLinkCtrl));

export default router;
