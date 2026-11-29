import { Category } from '../models/Category.js';
import { ApiError } from '../utils/apiError.js';
import { uploadBufferToCloudinary, deleteFromCloudinary } from './cloudinaryService.js';
import { FALLBACK_CATEGORIES } from '../utils/mockFallback.js';
import mongoose from 'mongoose';

export class CategoryService {
  static async getAll(onlyActive = true) {
    if (mongoose.connection.readyState !== 1) {
      return FALLBACK_CATEGORIES;
    }
    try {
      const filter = onlyActive ? { isActive: true } : {};
      const categories = await Category.find(filter).sort({ displayOrder: 1, name: 1 });
      return categories && categories.length > 0 ? categories : FALLBACK_CATEGORIES;
    } catch {
      return FALLBACK_CATEGORIES;
    }
  }

  static async getByIdOrSlug(identifier) {
    const isObjectId = identifier.match(/^[0-9a-fA-F]{24}$/);
    const query = isObjectId ? { _id: identifier } : { slug: identifier.toLowerCase() };
    const category = await Category.findOne(query);
    if (!category) {
      throw ApiError.notFound('Category not found');
    }
    return category;
  }

  static async create(data, file = null) {
    const existing = await Category.findOne({ name: data.name.trim() });
    if (existing) {
      throw ApiError.conflict(`Category "${data.name}" already exists`);
    }

    let image = { url: '', publicId: null };
    if (file) {
      const upload = await uploadBufferToCloudinary(file.buffer, 'bidme/categories');
      image = { url: upload.url, publicId: upload.publicId };
    }

    return await Category.create({
      ...data,
      image
    });
  }

  static async update(id, data, file = null) {
    const category = await Category.findById(id);
    if (!category) {
      throw ApiError.notFound('Category not found');
    }

    if (data.name && data.name !== category.name) {
      const existing = await Category.findOne({ name: data.name.trim(), _id: { $ne: id } });
      if (existing) {
        throw ApiError.conflict(`Category "${data.name}" already exists`);
      }
      category.name = data.name;
    }

    if (data.description !== undefined) category.description = data.description;
    if (data.isActive !== undefined) category.isActive = data.isActive;
    if (data.displayOrder !== undefined) category.displayOrder = data.displayOrder;

    if (file) {
      if (category.image?.publicId) {
        await deleteFromCloudinary(category.image.publicId);
      }
      const upload = await uploadBufferToCloudinary(file.buffer, 'bidme/categories');
      category.image = { url: upload.url, publicId: upload.publicId };
    }

    return await category.save();
  }

  static async delete(id) {
    const category = await Category.findById(id);
    if (!category) {
      throw ApiError.notFound('Category not found');
    }

    if (category.image?.publicId) {
      await deleteFromCloudinary(category.image.publicId);
    }

    await category.deleteOne();
    return { message: 'Category deleted successfully' };
  }
}
