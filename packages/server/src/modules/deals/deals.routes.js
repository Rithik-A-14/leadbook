import express from 'express';
import { asyncHandler } from '../../middleware/asyncHandler.js';
import { protect } from '../../middleware/auth.js';
import {
  listDealsCtrl,
  createDealCtrl,
  updateDealCtrl,
  getPipelineCtrl,
  reorderDealsCtrl,
} from './deals.controller.js';

const router = express.Router();

router.get('/', protect, asyncHandler(listDealsCtrl));
router.post('/', protect, asyncHandler(createDealCtrl));
router.get('/pipeline', protect, asyncHandler(getPipelineCtrl));
router.put('/reorder', protect, asyncHandler(reorderDealsCtrl));
router.put('/:id', protect, asyncHandler(updateDealCtrl));

export default router;
