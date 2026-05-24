import { z } from 'zod';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { JournalPost } from '../models/index.js';
import { audit } from '../services/auditService.js';

export const journalCreateSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(4).max(180),
  category: z.string().min(2).max(40),
  excerpt: z.string().min(10).max(400),
  readMinutes: z.number().int().min(1).max(60).optional(),
  coverEmoji: z.string().max(8).optional(),
  author: z.object({
    name: z.string().min(2).max(80),
    credential: z.string().min(2).max(160),
    avatar: z.string().max(8).optional(),
    color: z.string().max(20).optional(),
  }),
  tags: z.array(z.string().max(30)).max(10).optional(),
  content: z.array(z.string().min(1).max(4000)).min(1).max(40),
  isPublished: z.boolean().optional(),
});

export const journalUpdateSchema = journalCreateSchema.partial();

export const listPosts = asyncHandler(async (_req, res) => {
  const items = await JournalPost.find({ isPublished: true }).sort({ publishedAt: -1 });
  res.json({ items });
});

export const getPost = asyncHandler(async (req, res) => {
  const slug = req.params.slug;
  const post = await JournalPost.findOne({ slug });
  if (!post) throw ApiError.notFound();
  const related = await JournalPost.find({
    _id: { $ne: post._id },
    category: post.category,
    isPublished: true,
  })
    .sort({ publishedAt: -1 })
    .limit(2);
  res.json({ ...post.toObject(), related });
});

export const createPost = asyncHandler(async (req, res) => {
  const post = await JournalPost.create({ ...req.body, createdBy: req.user._id });
  await audit({ req, action: 'journal.create', resource: 'JournalPost', resourceId: post._id });
  res.status(201).json(post);
});

export const updatePost = asyncHandler(async (req, res) => {
  const post = await JournalPost.findOne({ slug: req.params.slug });
  if (!post) throw ApiError.notFound();
  Object.assign(post, req.body);
  await post.save();
  await audit({ req, action: 'journal.update', resource: 'JournalPost', resourceId: post._id, meta: req.body });
  res.json(post);
});

export const deletePost = asyncHandler(async (req, res) => {
  const post = await JournalPost.findOneAndDelete({ slug: req.params.slug });
  if (!post) throw ApiError.notFound();
  await audit({ req, action: 'journal.delete', resource: 'JournalPost', resourceId: post._id });
  res.status(204).end();
});
