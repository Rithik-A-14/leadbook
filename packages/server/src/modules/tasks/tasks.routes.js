import express from 'express';
import { asyncHandler } from '../../middleware/asyncHandler.js';
import { protect } from '../../middleware/auth.js';
import {
  getTasksCtrl,
  createTaskCtrl,
  updateTaskCtrl,
  deleteTaskCtrl,
  getStatsCtrl,
} from './tasks.controller.js';

const router = express.Router();

router.get('/', protect, asyncHandler(getTasksCtrl));
router.post('/', protect, asyncHandler(createTaskCtrl));
router.get('/stats', protect, asyncHandler(getStatsCtrl));
router.put('/:id', protect, asyncHandler(updateTaskCtrl));
router.delete('/:id', protect, asyncHandler(deleteTaskCtrl));

export default router;
