import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { verifyToken } from '../utils/token.js';

/** Requires `Authorization: Bearer <jwt>` and puts the matching user on `req.user`. */
export async function requireAuth(req, _res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new ApiError(401, 'Authentication required');

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw new ApiError(401, 'Your session is invalid or has expired. Please log in again.');
  }

  const user = await User.findById(payload.sub);
  // Changing the password ends every session that started before the change.
  const changedAt = Math.floor((user?.password_changed_at?.getTime() ?? 0) / 1000);
  if (!user || payload.iat < changedAt) {
    throw new ApiError(401, 'Your session is invalid or has expired. Please log in again.');
  }

  req.user = user;
  next();
}
