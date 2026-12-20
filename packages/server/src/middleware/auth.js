import jwt from 'jsonwebtoken';
import { asyncHandler } from './asyncHandler.js';
import { AppError } from '../utils/AppError.js';

export const protect = asyncHandler(async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7);
  }

  if (!token) {
    return next(new AppError('Not authorized, no token', 401));
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  req.user = { id: decoded.userId, email: decoded.email };
  next();
});

export default { protect };
