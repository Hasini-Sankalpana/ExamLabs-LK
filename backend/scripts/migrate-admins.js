/**
 * One-time migration: copies accounts from the old "admins" collection into
 * "users" with role "admin", so admins sign in through the shared login.
 *
 *   npm run migrate:admins            # dry run, shows what would change
 *   npm run migrate:admins -- --apply # writes the changes
 *
 * Safe to run more than once. The old "admins" collection is left untouched.
 */
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User, { ROLES } from '../models/userModel.js';

const apply = process.argv.includes('--apply');

await connectDB();
const admins = await mongoose.connection.db.collection('admins').find().toArray();
console.log(`Found ${admins.length} account(s) in the old admins collection.${apply ? '' : ' (dry run)'}`);

for (const admin of admins) {
  const existing = await User.findOne({ email: admin.email })
    .collation({ locale: 'en', strength: 2 })
    .select('+password');

  if (existing?.role === ROLES.ADMIN) {
    console.log(`  = ${admin.email} is already an admin`);
  } else if (existing) {
    console.log(`  ↑ ${admin.email}: existing user account ${apply ? 'promoted' : 'will be promoted'} to admin (keeps the user's password)`);
    if (apply) {
      existing.role = ROLES.ADMIN;
      await existing.save();
    }
  } else {
    console.log(`  + ${admin.email}: ${apply ? 'created' : 'will create'} admin account (keeps the admin password)`);
    if (apply) {
      await User.create({
        name: admin.name,
        email: admin.email,
        password: admin.password,
        profilePicture: admin.profilePicture,
        role: ROLES.ADMIN,
      });
    }
  }
}

console.log(apply ? '\nDone.' : '\nNothing was written. Re-run with --apply to make these changes.');
await mongoose.disconnect();
