import Item from '../models/itemModel.js';
import Favorite from '../models/favoriteModel.js';
import { ROLES } from '../models/userModel.js';
import { removeStoredFile, storedFileExists, toStoredPath } from '../middleware/upload.js';
import { badRequest, notFound } from '../utils/httpError.js';

const isAdmin = (req) => req.user?.role === ROLES.ADMIN;

/** Hides MCQ answers from everyone except admins, so answers can't be read before submitting. */
const forViewer = (item, req) => {
  if (isAdmin(req)) {
    // Lets the admin panel flag items whose PDF is gone from uploads/ so they can be re-uploaded.
    const stored = item.file || item.markingSchemeFile;
    return stored ? { ...item, fileMissing: !storedFileExists(stored) } : item;
  }
  if (!item.questions?.length) return item;
  return {
    ...item,
    questions: item.questions.map(({ _id, question, options }) => ({ _id, question, options })),
  };
};

const parseJsonArray = (value, field) => {
  if (value === undefined || value === '') return [];
  try {
    const parsed = typeof value === 'string' ? JSON.parse(value) : value;
    if (!Array.isArray(parsed)) throw new Error();
    return parsed;
  } catch {
    throw badRequest(`${field} must be a JSON array`);
  }
};

const uploadedFiles = (req) => ({
  file: toStoredPath(req.files?.file?.[0]),
  markingSchemeFile: toStoredPath(req.files?.markingSchemeFile?.[0]),
});

// GET /api/items?option=&subject=&year=
export const getItems = async (req, res) => {
  const { option, subject, year } = req.query;
  const filter = {
    ...(option && { option: String(option) }),
    ...(subject && { subject: String(subject) }),
    ...(year && { year: String(year) }),
  };
  const items = await Item.find(filter).sort({ createdAt: -1 }).lean();
  res.json(items.map((item) => forViewer(item, req)));
};

// GET /api/items/recent-pdfs
export const getRecentPdfs = async (_req, res) => {
  const items = await Item.find({ option: 'pdf' })
    .select('-questions -essayQuestions')
    .sort({ createdAt: -1 })
    .limit(5)
    .lean();
  res.json(items);
};

// GET /api/items/:id
export const getItemById = async (req, res) => {
  const item = await Item.findById(req.params.id).lean();
  if (!item) throw notFound('Item not found');
  res.json(forViewer(item, req));
};

// POST /api/items (admin)
export const createItem = async (req, res) => {
  const { name, description, option, subject, year, questions, essayQuestions } = req.body;
  const { file, markingSchemeFile } = uploadedFiles(req);

  if (option === 'pdf' && !file) throw badRequest('Please upload the past paper PDF');
  if (option === 'markingScheme' && !markingSchemeFile) throw badRequest('Please upload the marking scheme PDF');

  try {
    const item = await Item.create({
      name,
      description,
      option,
      subject,
      year,
      file,
      markingSchemeFile,
      questions: option === 'mcq' ? parseJsonArray(questions, 'questions') : [],
      essayQuestions: option === 'essay' ? parseJsonArray(essayQuestions, 'essayQuestions') : [],
    });
    res.status(201).json(item);
  } catch (err) {
    await Promise.all([removeStoredFile(file), removeStoredFile(markingSchemeFile)]);
    throw err;
  }
};

// PUT /api/items/:id (admin)
export const updateItem = async (req, res) => {
  const { name, description, option, subject, year, questions, essayQuestions } = req.body;
  const { file, markingSchemeFile } = uploadedFiles(req);

  const item = await Item.findById(req.params.id);
  if (!item) {
    await Promise.all([removeStoredFile(file), removeStoredFile(markingSchemeFile)]);
    throw notFound('Item not found');
  }

  if (name) item.name = name;
  if (description) item.description = description;
  if (option) item.option = option;
  if (subject) item.subject = subject;
  if (year) item.year = year;

  if (file) {
    await removeStoredFile(item.file);
    item.file = file;
  }
  if (markingSchemeFile) {
    await removeStoredFile(item.markingSchemeFile);
    item.markingSchemeFile = markingSchemeFile;
  }

  if (item.option === 'mcq' && questions !== undefined) item.questions = parseJsonArray(questions, 'questions');
  if (item.option === 'essay' && essayQuestions !== undefined) {
    item.essayQuestions = parseJsonArray(essayQuestions, 'essayQuestions');
  }

  await item.save();
  res.json(item);
};

// DELETE /api/items/:id (admin)
export const deleteItem = async (req, res) => {
  const item = await Item.findByIdAndDelete(req.params.id);
  if (!item) throw notFound('Item not found');

  await Promise.all([
    removeStoredFile(item.file),
    removeStoredFile(item.markingSchemeFile),
    Favorite.deleteMany({ paperId: item._id }),
  ]);
  res.json({ success: true, message: 'Item deleted' });
};

// POST /api/items/:id/submit (signed in). Body: { answers: string[] }, graded on the server.
export const submitExam = async (req, res) => {
  const item = await Item.findById(req.params.id).lean();
  if (!item) throw notFound('Exam not found');
  if (item.option !== 'mcq') throw badRequest('Only MCQ exams can be graded automatically');

  const answers = Array.isArray(req.body?.answers) ? req.body.answers : [];
  const results = item.questions.map((q, i) => {
    const selected = answers[i] ?? null;
    return { question: q.question, options: q.options, selected, answer: q.answer, correct: selected === q.answer };
  });
  const score = results.filter((r) => r.correct).length;
  const total = results.length;

  const user = req.user;
  const existing = user.examScores.find(
    (s) => (s.examId && s.examId.equals(item._id)) || (!s.examId && s.examName === item.name),
  );
  if (existing) {
    Object.assign(existing, { examId: item._id, examName: item.name, score, total, completedAt: new Date() });
  } else {
    user.examScores.push({ examId: item._id, examName: item.name, score, total });
  }
  await user.save();

  res.json({ success: true, score, total, results });
};
