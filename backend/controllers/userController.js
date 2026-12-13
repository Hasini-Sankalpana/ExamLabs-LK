import bcrypt from 'bcryptjs';
import validator from 'validator';
import User, { ROLES } from '../models/userModel.js';
import Favorite from '../models/favoriteModel.js';
import { findByEmail, hashPassword } from './authController.js';
import { badRequest, conflict } from '../utils/httpError.js';

// PUT /api/users/me
export const updateProfile = async (req, res) => {
  const { name, email } = req.body ?? {};
  const user = req.user;

  if (name !== undefined) {
    if (!name.trim()) throw badRequest('Name cannot be empty');
    user.name = name.trim();
  }
  if (email !== undefined && email.toLowerCase() !== user.email) {
    if (!validator.isEmail(email)) throw badRequest('Please enter a valid email');
    const taken = await findByEmail(email);
    if (taken && !taken._id.equals(user._id)) throw conflict('That email is already in use');
    user.email = email;
  }

  await user.save();
  res.json({ success: true, message: 'Profile updated', user: user.toPublic() });
};

// PUT /api/users/me/password
export const changePassword = async (req, res) => {
  const { existingPassword, newPassword } = req.body ?? {};
  if (!existingPassword || !newPassword) throw badRequest('Both passwords are required');
  if (newPassword.length < 8) throw badRequest('New password must be at least 8 characters');

  const user = await User.findById(req.user._id).select('+password');
  if (!(await bcrypt.compare(existingPassword, user.password))) {
    throw badRequest('Existing password is incorrect');
  }
  user.password = await hashPassword(newPassword);
  await user.save();
  res.json({ success: true, message: 'Password changed' });
};

// DELETE /api/users/me
export const deleteAccount = async (req, res) => {
  if (req.user.role === ROLES.ADMIN && (await User.countDocuments({ role: ROLES.ADMIN })) <= 1) {
    throw badRequest('You are the only admin. Create another admin before deleting this account.');
  }
  await Favorite.deleteMany({ userId: req.user._id });
  await User.findByIdAndDelete(req.user._id);
  res.json({ success: true, message: 'Account deleted' });
};

// GET /api/users/me/scores
export const getScores = (req, res) => {
  res.json({ success: true, examScores: req.user.examScores });
};
