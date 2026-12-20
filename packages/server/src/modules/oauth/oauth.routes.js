import express from 'express';
import { asyncHandler } from '../../middleware/asyncHandler.js';
import { oauthRedirectCtrl, oauthCallbackCtrl } from './oauth.controller.js';

const router = express.Router();

router.get('/oauth/:provider', asyncHandler(oauthRedirectCtrl));
router.get('/oauth/:provider/callback', asyncHandler(oauthCallbackCtrl));

export default router;
