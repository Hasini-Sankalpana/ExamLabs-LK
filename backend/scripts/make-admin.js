/**
 * Promote (or demote) an existing account.
 *
 *   npm run make-admin -- someone@example.com
 *   npm run make-admin -- someone@example.com --revoke
 *
 * The person must have signed up on the site first.
 */
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User, { ROLES } from '../models/userModel.js';

const email = process.argv.slice(2).find((a) => !a.startsWith('--'));
const revoke = process.argv.includes('--revoke');

if (!email) {
  console.error('Usage: npm run make-admin -- <email> [--revoke]');
  process.exit(1);
}

await connectDB();
const user = await User.findOne({ email }).collation({ locale: 'en', strength: 2 });
if (!user) {
  console.error(`No account found for ${email}. Ask them to sign up first.`);
  process.exitCode = 1;
} else {
  user.role = revoke ? ROLES.USER : ROLES.ADMIN;
  await user.save();
  console.log(`${user.email} is now ${user.role === ROLES.ADMIN ? 'an admin' : 'a regular user'}.`);
}
await mongoose.disconnect();
