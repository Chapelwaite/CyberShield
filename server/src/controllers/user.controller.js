import { asyncHandler } from '../utils/asyncHandler.js';
import prisma from '../config/prisma.js';
import { ApiError } from '../middleware/errorHandler.js';
import { hashPassword, comparePassword } from '../utils/hash.js';

/** PUT /api/user/profile — update full name. */
export const updateProfile = asyncHandler(async (req, res) => {
  const { fullName } = req.body;
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { fullName: fullName.trim() },
    select: { id: true, fullName: true, email: true, createdAt: true },
  });
  res.json({ message: 'Profile updated', user });
});

/** PUT /api/user/password — change password. */
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  const valid = await comparePassword(currentPassword, user.passwordHash);
  if (!valid) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  const passwordHash = await hashPassword(newPassword);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });

  res.json({ message: 'Password updated successfully' });
});

export default { updateProfile, changePassword };
