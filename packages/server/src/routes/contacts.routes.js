import express from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { protect } from '../middleware/auth.js';
import {
  listContactsCtrl,
  createContactCtrl,
  getContactCtrl,
  updateContactCtrl,
  deleteContactCtrl,
} from '../controllers/contacts.controller.js';

const router = express.Router();

router.get('/', protect, asyncHandler(listContactsCtrl));
router.post('/', protect, asyncHandler(createContactCtrl));
router.get('/:id', protect, asyncHandler(getContactCtrl));
router.put('/:id', protect, asyncHandler(updateContactCtrl));
router.delete('/:id', protect, asyncHandler(deleteContactCtrl));

export default router;
