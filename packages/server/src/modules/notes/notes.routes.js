import express from 'express';
import { asyncHandler } from '../../middleware/asyncHandler.js';
import { protect } from '../../middleware/auth.js';
import {
  listNotesCtrl,
  createNoteCtrl,
  getNoteCtrl,
  updateNoteCtrl,
  deleteNoteCtrl,
} from './notes.controller.js';

const router = express.Router();

router.get('/', protect, asyncHandler(listNotesCtrl));
router.post('/', protect, asyncHandler(createNoteCtrl));
router.get('/:id', protect, asyncHandler(getNoteCtrl));
router.put('/:id', protect, asyncHandler(updateNoteCtrl));
router.delete('/:id', protect, asyncHandler(deleteNoteCtrl));

export default router;
