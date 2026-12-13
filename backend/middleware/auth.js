import User, { ROLES } from '../models/userModel.js';
import { verifyToken } from '../utils/token.js';
import { forbidden, unauthorized } from '../utils/httpError.js';

const readBearer = (req) => {
  const header = req.get('authorization') || '';
  const [scheme, token] = header.split(' ');
  return scheme === 'Bearer' && token ? token : null;
};

const loadUser = async (token) => {
  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw unauthorized('Your session has expired. Please sign in again.');
  }
  // Role is read from the database, not the token, so a demoted admin loses access immediately.
  const user = await User.findById(payload.id);
  if (!user) throw unauthorized('Account not found');
  return user;
};

/** Requires a signed-in user; sets req.user. */
export const requireAuth = async (req, _res, next) => {
  const token = readBearer(req);
  if (!token) throw unauthorized();
  req.user = await loadUser(token);
  next();
};

/** Sets req.user when a valid token is present, otherwise continues anonymously. */
export const optionalAuth = async (req, _res, next) => {
  const token = readBearer(req);
  if (token) {
    try {
      req.user = await loadUser(token);
    } catch {
      req.user = undefined;
    }
  }
  next();
};

/** Must be used after requireAuth. */
export const requireAdmin = (req, _res, next) => {
  if (req.user?.role !== ROLES.ADMIN) throw forbidden();
  next();
};
