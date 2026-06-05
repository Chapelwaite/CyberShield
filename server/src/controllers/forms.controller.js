import { asyncHandler } from '../utils/asyncHandler.js';
import prisma from '../config/prisma.js';
import { ApiError } from '../middleware/errorHandler.js';
import { generateUniqueApiKey } from '../services/apiKey.service.js';

/** Fetch a form and assert the current user owns it (404 otherwise). */
async function getOwnedForm(formId, userId) {
  const form = await prisma.protectedForm.findUnique({ where: { id: formId } });
  if (!form || form.userId !== userId) {
    throw new ApiError(404, 'Form not found');
  }
  return form;
}

/** GET /api/forms — list the user's forms (with submission counts). */
export const listForms = asyncHandler(async (req, res) => {
  const forms = await prisma.protectedForm.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { submissions: true } } },
  });
  res.json(forms);
});

/** POST /api/forms — create a form (auto-generates an API key). */
export const createForm = asyncHandler(async (req, res) => {
  const { name, websiteUrl, description, isActive } = req.body;
  const apiKey = await generateUniqueApiKey();

  const form = await prisma.protectedForm.create({
    data: {
      userId: req.user.id,
      name: name.trim(),
      websiteUrl: websiteUrl.trim(),
      description: description?.trim() || null,
      apiKey,
      isActive: isActive === undefined ? true : Boolean(isActive),
    },
  });

  res.status(201).json(form);
});

/** GET /api/forms/:id — single form. */
export const getForm = asyncHandler(async (req, res) => {
  const form = await getOwnedForm(req.params.id, req.user.id);
  res.json(form);
});

/** PUT /api/forms/:id — update a form. */
export const updateForm = asyncHandler(async (req, res) => {
  await getOwnedForm(req.params.id, req.user.id);
  const { name, websiteUrl, description, isActive } = req.body;

  const form = await prisma.protectedForm.update({
    where: { id: req.params.id },
    data: {
      ...(name !== undefined && { name: name.trim() }),
      ...(websiteUrl !== undefined && { websiteUrl: websiteUrl.trim() }),
      ...(description !== undefined && { description: description?.trim() || null }),
      ...(isActive !== undefined && { isActive: Boolean(isActive) }),
    },
  });

  res.json(form);
});

/** DELETE /api/forms/:id — delete a form (and its submissions, via cascade). */
export const deleteForm = asyncHandler(async (req, res) => {
  await getOwnedForm(req.params.id, req.user.id);
  await prisma.protectedForm.delete({ where: { id: req.params.id } });
  res.json({ message: 'Form deleted' });
});

/** POST /api/forms/:id/regenerate-key — issue a fresh API key. */
export const regenerateKey = asyncHandler(async (req, res) => {
  await getOwnedForm(req.params.id, req.user.id);
  const apiKey = await generateUniqueApiKey();
  const form = await prisma.protectedForm.update({
    where: { id: req.params.id },
    data: { apiKey },
  });
  res.json(form);
});

export default {
  listForms,
  createForm,
  getForm,
  updateForm,
  deleteForm,
  regenerateKey,
};
