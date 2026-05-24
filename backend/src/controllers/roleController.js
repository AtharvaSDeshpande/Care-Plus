import { asyncHandler } from '../utils/asyncHandler.js';
import { Role, Permission } from '../models/index.js';

export const listRoles = asyncHandler(async (_req, res) => {
  const roles = await Role.find().populate('permissions', 'code description domain').sort({ name: 1 });
  res.json({
    items: roles.map((r) => ({
      id: r._id,
      name: r.name,
      description: r.description,
      isSystem: r.isSystem,
      permissions: r.permissions.map((p) => ({ code: p.code, domain: p.domain, description: p.description })),
    })),
  });
});

export const listPermissions = asyncHandler(async (_req, res) => {
  const perms = await Permission.find().sort({ domain: 1, code: 1 });
  res.json({ items: perms });
});
