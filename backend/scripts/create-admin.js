/**
 * Create a new admin account, or reset the password of an existing account
 * and make it an admin. The password is typed in the terminal (hidden).
 *
 *   npm run create-admin -- newadmin@example.com "Admin Name"
 */
import mongoose from 'mongoose';
import validator from 'validator';
import { connectDB } from '../config/db.js';
import User, { ROLES } from '../models/userModel.js';
import { hashPassword } from '../controllers/authController.js';
import { ask, askHidden, closePrompt } from './lib/prompt.js';

const [email, ...nameParts] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const DEFAULT_AVATAR = 'https://freesvg.org/img/abstract-user-flat-4.png';

if (!email || !validator.isEmail(email)) {
  console.error('Usage: npm run create-admin -- <email> ["Full Name"]');
  process.exit(1);
}

async function main() {
  const existing = await User.findOne({ email }).collation({ locale: 'en', strength: 2 });
  if (existing) {
    console.log(`An account for ${existing.email} already exists (role: ${existing.role}).`);
    const answer = await ask('Reset its password and make it an admin? (yes/no) ');
    if (answer.toLowerCase() !== 'yes') {
      console.log('Cancelled. Nothing was changed.');
      return;
    }
  }

  const name = nameParts.join(' ').trim() || existing?.name || (await ask('Name: ')) || email.split('@')[0];

  const password = await askHidden('New password (min 8 characters): ');
  if (password.length < 8) throw new Error('Password must be at least 8 characters.');
  const confirm = await askHidden('Confirm password: ');
  if (password !== confirm) throw new Error('Passwords do not match.');

  if (existing) {
    existing.name = name;
    existing.password = await hashPassword(password);
    existing.role = ROLES.ADMIN;
    await existing.save();
    console.log(`\n✔ ${existing.email} is an admin with the new password.`);
  } else {
    await User.create({
      name,
      email,
      password: await hashPassword(password),
      role: ROLES.ADMIN,
      profilePicture: DEFAULT_AVATAR,
    });
    console.log(`\n✔ Admin account created for ${email}.`);
  }
  console.log('Sign in at the site with this email and password; you will land on /admin.');
}

await connectDB();
try {
  await main();
} catch (err) {
  console.error(`\n✖ ${err.message}`);
  process.exitCode = 1;
} finally {
  closePrompt();
  await mongoose.disconnect();
}
