/**
 * Take admin rights away from an account, or delete the account entirely.
 *
 *   npm run remove-admin -- old@example.com            # becomes a normal user
 *   npm run remove-admin -- old@example.com --delete   # account is deleted
 *
 * Refuses to remove the last remaining admin.
 */
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User, { ROLES } from '../models/userModel.js';
import Favorite from '../models/favoriteModel.js';
import { ask, closePrompt } from './lib/prompt.js';

const email = process.argv.slice(2).find((a) => !a.startsWith('--'));
const del = process.argv.includes('--delete');

if (!email) {
  console.error('Usage: npm run remove-admin -- <email> [--delete]');
  process.exit(1);
}

async function main() {
  const user = await User.findOne({ email }).collation({ locale: 'en', strength: 2 });
  if (!user) throw new Error(`No account found for ${email}.`);

  if (user.role === ROLES.ADMIN) {
    const admins = await User.countDocuments({ role: ROLES.ADMIN });
    if (admins <= 1) {
      throw new Error('This is the only admin. Create another admin first (npm run create-admin), then remove this one.');
    }
  } else if (!del) {
    console.log(`${user.email} is not an admin. Nothing to do.`);
    return;
  }

  const action = del ? 'PERMANENTLY DELETE the account' : 'remove admin rights from';
  const answer = await ask(`About to ${action} ${user.email} (${user.name}). Type "yes" to continue: `);
  if (answer.toLowerCase() !== 'yes') {
    console.log('Cancelled. Nothing was changed.');
    return;
  }

  if (del) {
    await Favorite.deleteMany({ userId: user._id });
    await user.deleteOne();
    console.log(`✔ Deleted ${user.email}.`);
  } else {
    user.role = ROLES.USER;
    await user.save();
    console.log(`✔ ${user.email} is now a normal user.`);
  }
}

await connectDB();
try {
  await main();
} catch (err) {
  console.error(`✖ ${err.message}`);
  process.exitCode = 1;
} finally {
  closePrompt();
  await mongoose.disconnect();
}
