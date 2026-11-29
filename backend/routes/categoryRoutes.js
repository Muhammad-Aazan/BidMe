import express from 'express';
import {
  getAllCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory
} from '../controllers/categoryController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import { uploadMedia } from '../middleware/upload.js';
import { categorySchema } from '../validators/auctionValidator.js';

const router = express.Router();

router.get('/', getAllCategories);
router.get('/:idOrSlug', getCategory);

// Admin-only management
router.use(protect, authorizeRoles('admin'));
router.post('/', uploadMedia.single('image'), validateRequest(categorySchema), createCategory);
router.put('/:id', uploadMedia.single('image'), validateRequest(categorySchema), updateCategory);
router.delete('/:id', deleteCategory);

export default router;
