import express from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import {
  oauthRedirectCtrl,
  oauthCallbackCtrl,
} from '../controllers/oauth.controller.js';
import {
  requestMagicLinkCtrl,
  verifyMagicLinkCtrl,
} from '../controllers/magiclink.controller.js';

const router = express.Router();

router.get('/oauth/:provider', asyncHandler(oauthRedirectCtrl));
router.get('/oauth/:provider/callback', asyncHandler(oauthCallbackCtrl));
router.post('/magic-link', asyncHandler(requestMagicLinkCtrl));
router.get('/magic-link/verify', asyncHandler(verifyMagicLinkCtrl));

export default router;
