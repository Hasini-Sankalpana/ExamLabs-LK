import mongoose from 'mongoose';

export const ITEM_TYPES = Object.freeze(['pdf', 'markingScheme', 'mcq', 'essay']);

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: [String],
  answer: { type: String, required: true },
});

const itemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  option: { type: String, required: true, enum: ITEM_TYPES },
  file: { type: String },
  markingSchemeFile: { type: String },
  questions: [questionSchema],
  essayQuestions: [String],
  subject: { type: String, required: true },
  year: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

itemSchema.index({ option: 1, subject: 1, year: 1, createdAt: -1 });

const Item = mongoose.models.Item || mongoose.model('Item', itemSchema);

export default Item;
