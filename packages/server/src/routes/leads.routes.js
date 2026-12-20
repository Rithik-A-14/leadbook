import express from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { protect } from '../middleware/auth.js';
import {
  listLeadsCtrl,
  createLeadCtrl,
  getLeadCtrl,
  updateLeadCtrl,
  deleteLeadCtrl,
  bulkDeleteLeadsCtrl,
  exportLeadsCsvCtrl,
} from '../controllers/leads.controller.js';

const router = express.Router();

// Static routes must come before /:id so they are not swallowed by the param route.
router.get('/', protect, asyncHandler(listLeadsCtrl));
router.post('/', protect, asyncHandler(createLeadCtrl));
router.delete('/bulk', protect, asyncHandler(bulkDeleteLeadsCtrl));
router.get('/export/csv', protect, asyncHandler(exportLeadsCsvCtrl));
router.get('/:id', protect, asyncHandler(getLeadCtrl));
router.put('/:id', protect, asyncHandler(updateLeadCtrl));
router.delete('/:id', protect, asyncHandler(deleteLeadCtrl));

export default router;
