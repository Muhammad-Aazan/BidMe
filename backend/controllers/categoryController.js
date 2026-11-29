import { CategoryService } from '../services/categoryService.js';
import { catchAsync } from '../utils/catchAsync.js';
import { sendSuccess, sendCreated } from '../utils/apiResponse.js';

export const getAllCategories = catchAsync(async (req, res) => {
  const onlyActive = req.query.all !== 'true';
  const categories = await CategoryService.getAll(onlyActive);
  return sendSuccess(res, 'Categories retrieved successfully', categories);
});

export const getCategory = catchAsync(async (req, res) => {
  const category = await CategoryService.getByIdOrSlug(req.params.idOrSlug);
  return sendSuccess(res, 'Category retrieved', category);
});

export const createCategory = catchAsync(async (req, res) => {
  const category = await CategoryService.create(req.body, req.file);
  return sendCreated(res, 'Category created successfully', category);
});

export const updateCategory = catchAsync(async (req, res) => {
  const category = await CategoryService.update(req.params.id, req.body, req.file);
  return sendSuccess(res, 'Category updated successfully', category);
});

export const deleteCategory = catchAsync(async (req, res) => {
  const result = await CategoryService.delete(req.params.id);
  return sendSuccess(res, result.message);
});
