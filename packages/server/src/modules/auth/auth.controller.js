import { register, login, getProfile, updateProfile, changePassword, deleteAccount } from './auth.service.js';

export async function registerCtrl(req, res) {
  const { email, password } = req.body;
  const result = await register({ email, password });
  res.status(201).json(result);
}

export async function loginCtrl(req, res) {
  const { email, password } = req.body;
  const result = await login({ email, password });
  res.status(200).json(result);
}

export async function meCtrl(req, res) {
  const user = await getProfile(req.user.id);
  res.status(200).json({ user });
}

export async function updateProfileCtrl(req, res) {
  const { displayName, company, avatarUrl } = req.body;
  const user = await updateProfile(req.user.id, { displayName, company, avatarUrl });
  res.status(200).json({ user });
}

export async function changePasswordCtrl(req, res) {
  const { currentPassword, newPassword } = req.body;
  const result = await changePassword(req.user.id, { currentPassword, newPassword });
  res.status(200).json(result);
}

export async function deleteAccountCtrl(req, res) {
  const result = await deleteAccount(req.user.id);
  res.status(200).json(result);
}

export default { registerCtrl, loginCtrl, meCtrl, updateProfileCtrl, changePasswordCtrl, deleteAccountCtrl };
