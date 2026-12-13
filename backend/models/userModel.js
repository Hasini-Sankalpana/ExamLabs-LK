import mongoose from 'mongoose';

export const ROLES = Object.freeze({ USER: 'user', ADMIN: 'admin' });

const examScoreSchema = new mongoose.Schema(
  {
    examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
    examName: String,
    score: Number,
    total: Number,
    completedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: Object.values(ROLES), default: ROLES.USER, index: true },
    profilePicture: { type: String },
    examScores: [examScoreSchema],
  },
  { minimize: false, timestamps: true },
);

userSchema.methods.toPublic = function toPublic() {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    role: this.role,
    profilePicture: this.profilePicture,
  };
};

const User = mongoose.models.user || mongoose.model('user', userSchema);

export default User;
