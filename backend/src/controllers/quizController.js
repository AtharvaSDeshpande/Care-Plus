import { z } from 'zod';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { Quiz } from '../models/index.js';
import { audit } from '../services/auditService.js';

const questionSchema = z.object({
  prompt: z.string().min(2).max(280),
  options: z.array(z.string().min(1).max(120)).min(2).max(6),
  correctIndex: z.number().int().min(0),
  explainer: z.string().max(600).optional(),
});

export const quizCreateSchema = z.object({
  code: z.string().min(3).max(40),
  publishDate: z.string().datetime(),
  title: z.string().min(2).max(160),
  category: z.string().max(40).default('General'),
  minutes: z.number().int().min(1).max(15).default(2),
  xp: z.number().int().min(10).max(500).default(50),
  coverEmoji: z.string().max(8).optional(),
  questions: z.array(questionSchema).min(1).max(10),
  isPublished: z.boolean().optional(),
});

export const quizUpdateSchema = quizCreateSchema.partial();

export const listQuizzes = asyncHandler(async (_req, res) => {
  const items = await Quiz.find({ isPublished: true }).sort({ publishDate: -1 }).limit(30);
  res.json({ items });
});

export const getQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) throw ApiError.notFound();
  res.json(quiz);
});

export const createQuiz = asyncHandler(async (req, res) => {
  const data = { ...req.body, createdBy: req.user._id, publishDate: new Date(req.body.publishDate) };
  const quiz = await Quiz.create(data);
  await audit({ req, action: 'quizzes.create', resource: 'Quiz', resourceId: quiz._id });
  res.status(201).json(quiz);
});

export const updateQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) throw ApiError.notFound();
  Object.assign(quiz, req.body);
  if (req.body.publishDate) quiz.publishDate = new Date(req.body.publishDate);
  await quiz.save();
  await audit({ req, action: 'quizzes.update', resource: 'Quiz', resourceId: quiz._id, meta: req.body });
  res.json(quiz);
});

export const deleteQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findByIdAndDelete(req.params.id);
  if (!quiz) throw ApiError.notFound();
  await audit({ req, action: 'quizzes.delete', resource: 'Quiz', resourceId: req.params.id });
  res.status(204).end();
});
