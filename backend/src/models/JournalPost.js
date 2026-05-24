import mongoose from 'mongoose';

const journalPostSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    title: { type: String, required: true },
    category: { type: String, required: true, index: true },
    excerpt: { type: String, required: true },
    readMinutes: { type: Number, default: 4 },
    coverEmoji: { type: String, default: '📝' },

    author: {
      name: { type: String, required: true },
      credential: { type: String, required: true },
      avatar: { type: String, default: '' },
      color: { type: String, default: '#00796b' },
    },

    tags: [{ type: String }],
    content: [{ type: String }], // paragraphs

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isPublished: { type: Boolean, default: true },
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const JournalPost = mongoose.model('JournalPost', journalPostSchema);
