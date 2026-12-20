import { register, login } from './auth.service.js';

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

export default { registerCtrl, loginCtrl };
