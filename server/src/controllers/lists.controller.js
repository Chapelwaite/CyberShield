import { asyncHandler } from '../utils/asyncHandler.js';
import prisma from '../config/prisma.js';
import { ApiError } from '../middleware/errorHandler.js';

const BLOCK_TYPES = ['IP', 'EMAIL', 'PHONE', 'WORD'];
const ALLOW_TYPES = ['IP', 'EMAIL', 'PHONE'];

// ---------------- Blocklist ----------------

/** GET /api/blocklist?type=&search= */
export const getBlocklist = asyncHandler(async (req, res) => {
  const { type, search } = req.query;
  const where = { userId: req.user.id };
  if (type && BLOCK_TYPES.includes(type)) where.type = type;
  if (search && search.trim()) {
    where.value = { contains: search.trim(), mode: 'insensitive' };
  }
  const items = await prisma.blockItem.findMany({ where, orderBy: { createdAt: 'desc' } });
  res.json(items);
});

/** POST /api/blocklist */
export const addBlockItem = asyncHandler(async (req, res) => {
  const { type, value, reason } = req.body;
  const item = await prisma.blockItem.create({
    data: {
      userId: req.user.id,
      type,
      value: value.trim(),
      reason: reason?.trim() || null,
    },
  });
  res.status(201).json(item);
});

/** DELETE /api/blocklist/:id */
export const deleteBlockItem = asyncHandler(async (req, res) => {
  const item = await prisma.blockItem.findUnique({ where: { id: req.params.id } });
  if (!item || item.userId !== req.user.id) {
    throw new ApiError(404, 'Block item not found');
  }
  await prisma.blockItem.delete({ where: { id: req.params.id } });
  res.json({ message: 'Block item deleted' });
});

// ---------------- Allowlist ----------------

/** GET /api/allowlist?type=&search= */
export const getAllowlist = asyncHandler(async (req, res) => {
  const { type, search } = req.query;
  const where = { userId: req.user.id };
  if (type && ALLOW_TYPES.includes(type)) where.type = type;
  if (search && search.trim()) {
    where.value = { contains: search.trim(), mode: 'insensitive' };
  }
  const items = await prisma.allowItem.findMany({ where, orderBy: { createdAt: 'desc' } });
  res.json(items);
});

/** POST /api/allowlist */
export const addAllowItem = asyncHandler(async (req, res) => {
  const { type, value, reason } = req.body;
  const item = await prisma.allowItem.create({
    data: {
      userId: req.user.id,
      type,
      value: value.trim(),
      reason: reason?.trim() || null,
    },
  });
  res.status(201).json(item);
});

/** DELETE /api/allowlist/:id */
export const deleteAllowItem = asyncHandler(async (req, res) => {
  const item = await prisma.allowItem.findUnique({ where: { id: req.params.id } });
  if (!item || item.userId !== req.user.id) {
    throw new ApiError(404, 'Allow item not found');
  }
  await prisma.allowItem.delete({ where: { id: req.params.id } });
  res.json({ message: 'Allow item deleted' });
});

export default {
  getBlocklist,
  addBlockItem,
  deleteBlockItem,
  getAllowlist,
  addAllowItem,
  deleteAllowItem,
};
