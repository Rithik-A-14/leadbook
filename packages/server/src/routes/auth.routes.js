import express from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { registerCtrl, loginCtrl } from '../controllers/auth.controller.js';

const router = express.Router();

router.post('/register', asyncHandler(registerCtrl));
router.post('/login', asyncHandler(loginCtrl));

export default router;
