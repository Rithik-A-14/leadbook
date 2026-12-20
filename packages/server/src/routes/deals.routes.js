import express from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { protect } from '../middleware/auth.js';
import {
  listDealsCtrl,
  createDealCtrl,
  updateDealCtrl,
  getPipelineCtrl,
  reorderDealsCtrl,
} from '../controllers/deals.controller.js';

const router = express.Router();

// GET /deals/pipeline and PUT /deals/reorder are registered before
// PUT /deals/:id so the static segments are not swallowed by :id.
router.get('/', protect, asyncHandler(listDealsCtrl));
router.post('/', protect, asyncHandler(createDealCtrl));
router.get('/pipeline', protect, asyncHandler(getPipelineCtrl));
router.put('/reorder', protect, asyncHandler(reorderDealsCtrl));
router.put('/:id', protect, asyncHandler(updateDealCtrl));

export default router;
