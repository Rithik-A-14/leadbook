import { requestMagicLink, verifyMagicLink } from './magiclink.service.js';

export async function requestMagicLinkCtrl(req, res) {
  const { email } = req.body;
  const result = await requestMagicLink({ email });
  res.status(200).json(result);
}

export async function verifyMagicLinkCtrl(req, res) {
  const { token } = req.query;
  const tokens = await verifyMagicLink({ token });

  const frontendUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/login`;
  const url = new URL(frontendUrl);
  url.searchParams.set('accessToken', tokens.accessToken);
  url.searchParams.set('refreshToken', tokens.refreshToken);
  url.searchParams.set('magicLink', 'true');
  res.redirect(url.toString());
}

export default { requestMagicLinkCtrl, verifyMagicLinkCtrl };
