import { asyncHandler } from '../utils/asyncHandler.js';
import { Lab } from '../models/index.js';

export const listLabs = asyncHandler(async (_req, res) => {
  const items = await Lab.find({ isActive: true }).populate('user', 'name');
  res.json({
    items: items.map((l) => ({
      id: l._id,
      name: l.name,
      city: l.city,
      services: l.services,
      accreditationNumber: l.accreditationNumber,
    })),
  });
});
