import { asyncHandler } from '../utils/asyncHandler.js';
import { Doctor } from '../models/index.js';

export const listDoctors = asyncHandler(async (_req, res) => {
  const items = await Doctor.find({ isActive: true }).populate('user', 'name email city');
  res.json({
    items: items.map((d) => ({
      id: d._id,
      name: d.user?.name,
      specialty: d.specialty,
      hospital: d.hospital,
      experienceYears: d.experienceYears,
      rating: d.rating,
      consultFee: d.consultFee,
      languages: d.languages,
    })),
  });
});
