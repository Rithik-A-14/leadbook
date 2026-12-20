import express from 'express';
import { asyncHandler } from '../../middleware/asyncHandler.js';
import { protect } from '../../middleware/auth.js';
import {
  registerCtrl,
  loginCtrl,
  meCtrl,
  updateProfileCtrl,
  changePasswordCtrl,
  deleteAccountCtrl,
} from './auth.controller.js';

const router = express.Router();

router.post('/register', asyncHandler(registerCtrl));
router.post('/login', asyncHandler(loginCtrl));
router.get('/me', protect, asyncHandler(meCtrl));
router.patch('/profile', protect, asyncHandler(updateProfileCtrl));
router.post('/change-password', protect, asyncHandler(changePasswordCtrl));
router.delete('/account', protect, asyncHandler(deleteAccountCtrl));

export default router;
