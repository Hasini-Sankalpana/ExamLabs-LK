import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import validator from 'validator';
import User from '../models/userModel.js';
import { signToken } from '../utils/token.js';
import { verifyFirebaseIdToken } from '../utils/firebase.js';
import { badRequest, conflict, unauthorized } from '../utils/httpError.js';

const DEFAULT_AVATAR = 'https://freesvg.org/img/abstract-user-flat-4.png';
const MIN_PASSWORD = 8;

/** Case-insensitive email lookup (older accounts may have mixed-case emails). */
export const findByEmail = (email, withPassword = false) => {
  const query = User.findOne({ email: String(email).trim() }).collation({ locale: 'en', strength: 2 });
  return withPassword ? query.select('+password') : query;
};

export const hashPassword = (password) => bcrypt.hash(password, 10);

const sendSession = (res, user, status = 200) =>
  res.status(status).json({ success: true, token: signToken(user), user: user.toPublic() });

// POST /api/auth/register: always creates a normal user. Admins are created via scripts.
export const register = async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (!name?.trim() || !email || !password) throw badRequest('Name, email and password are required');
  if (!validator.isEmail(email)) throw badRequest('Please enter a valid email');
  if (password.length < MIN_PASSWORD) throw badRequest(`Password must be at least ${MIN_PASSWORD} characters`);
  if (await findByEmail(email)) throw conflict('An account with this email already exists');

  const user = await User.create({
    name: name.trim(),
    email,
    password: await hashPassword(password),
    profilePicture: DEFAULT_AVATAR,
  });
  sendSession(res, user, 201);
};

// POST /api/auth/login: same endpoint for users and admins; the role decides where the client goes.
export const login = async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) throw badRequest('Email and password are required');

  const user = await findByEmail(email, true);
  const ok = user && (await bcrypt.compare(password, user.password));
  if (!ok) throw unauthorized('Invalid email or password');

  sendSession(res, user);
};

// POST /api/auth/google: body { idToken } from Firebase signInWithPopup.
export const googleLogin = async (req, res) => {
  const { idToken } = req.body ?? {};
  if (!idToken) throw badRequest('Missing Google ID token');

  let payload;
  try {
    payload = await verifyFirebaseIdToken(idToken);
  } catch {
    throw unauthorized('Google sign-in could not be verified');
  }
  if (!payload.email || payload.email_verified === false) {
    throw unauthorized('Your Google account email is not verified');
  }

  let user = await findByEmail(payload.email);
  if (!user) {
    user = await User.create({
      name: payload.name || payload.email.split('@')[0],
      email: payload.email,
      password: await hashPassword(crypto.randomBytes(32).toString('hex')),
      profilePicture: payload.picture || DEFAULT_AVATAR,
    });
  }
  sendSession(res, user);
};

// GET /api/auth/me
export const me = (req, res) => {
  res.json({ success: true, user: req.user.toPublic() });
};
