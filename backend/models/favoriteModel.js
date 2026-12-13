import mongoose from 'mongoose';

const favoriteSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
  paperId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  paperName: { type: String, required: true },
  file: { type: String, required: true },
});

favoriteSchema.index({ userId: 1, paperId: 1 }, { unique: true });

const Favorite = mongoose.models.Favorite || mongoose.model('Favorite', favoriteSchema);

export default Favorite;
