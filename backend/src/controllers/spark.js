import { asyncHandler } from '../utils/asyncHandler.js';
import { Quiz } from '../models/index.js';

/**
 * Daily Spark — exposes today's quiz, the previous days as history, and a
 * couple of locked future days for the "peek ahead" rail.
 */
export const getDailySpark = asyncHandler(async (_req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todays = await Quiz.findOne({
    publishDate: { $lte: today },
    isPublished: true,
  }).sort({ publishDate: -1 });

  const history = await Quiz.find({
    isPublished: true,
    publishDate: { $lt: todays?.publishDate || today },
  })
    .sort({ publishDate: -1 })
    .limit(4);

  const upcoming = await Quiz.find({
    publishDate: { $gt: today },
  })
    .sort({ publishDate: 1 })
    .limit(2);

  res.json({
    today: todays,
    history: history.map((q) => ({ ...q.toObject(), completed: true })),
    upcoming: upcoming.map((q) => ({
      id: q._id,
      date: q.publishDate.toISOString().slice(0, 10),
      title: q.title,
      coverEmoji: q.coverEmoji,
      locked: true,
    })),
  });
});
