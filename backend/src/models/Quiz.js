import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    prompt: { type: String, required: true },
    options: [{ type: String, required: true }],
    correctIndex: { type: Number, required: true },
    explainer: { type: String, default: '' },
  },
  { _id: false }
);

const quizSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true }, // 'q-2026-05-20'
    publishDate: { type: Date, required: true, index: true },
    title: { type: String, required: true },
    category: { type: String, default: 'General' },
    minutes: { type: Number, default: 2 },
    xp: { type: Number, default: 50 },
    coverEmoji: { type: String, default: '🩺' },
    questions: [questionSchema],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Quiz = mongoose.model('Quiz', quizSchema);
