// routes/leaderboard.js// routes/productRoutes.js
import { Router } from 'express';
import { body, param, query } from 'express-validator';
import * as ProductController from '../controllers/productController.js';
import { staffOnly } from '../middlewares/jwtMiddleware.js';

const productRouter = Router();

// Tier / purchase-limit / pre-order / type fields (shared by create and update).
// Nullable so the admin form can clear them.
const tierFieldValidation = [
  body('productGroup')
    .optional({ values: 'null' })
    .isString()
    .isLength({ max: 60 })
    .withMessage('Product group must be at most 60 characters'),
  body('tierLabel')
    .optional({ values: 'null' })
    .isString()
    .isLength({ max: 30 })
    .withMessage('Tier label must be at most 30 characters'),
  body('maxPerOrder')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 10 })
    .withMessage('Max per order must be between 1 and 10'),
  body('isPreorder')
    .optional({ values: 'null' })
    .isBoolean()
    .withMessage('Pre-order must be a boolean'),
  body('typeId')
    .optional({ values: 'null' })
    .isInt({ min: 1 })
    .withMessage('Type ID must be a positive integer'),
];

// Validation middleware
const productValidation = [
  body('productName')
    .isLength({ min: 1, max: 100 })
    .withMessage('Product name must be between 1 and 100 characters'),
  body('productDescription')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Product description must be less than 500 characters'),
  body('points')
    .isInt({ min: 0 })
    .withMessage('Points must be a non-negative integer'),
  body('categoryId')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer'),
  body('available')
    .optional()
    .isBoolean()
    .withMessage('Available must be a boolean'),
  body('imageUrl')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Image URL must be a string'),
  ...tierFieldValidation
];

const productUpdateValidation = [
  body('productName')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Product name must be between 1 and 100 characters'),
  body('productDescription')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Product description must be less than 500 characters'),
  body('points')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Points must be a non-negative integer'),
  body('categoryId')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer'),
  body('available')
    .optional()
    .isBoolean()
    .withMessage('Available must be a boolean'),
  body('imageUrl')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Image URL must be a string'),
  ...tierFieldValidation
];

const productIdValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Product ID must be a positive integer')
];

const productQueryValidation = [
  query('category')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Category must be a positive integer'),
  query('minPoints')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Minimum points must be non-negative'),
  query('maxPoints')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Maximum points must be non-negative'),
  query('available')
    .optional()
    .isBoolean()
    .withMessage('Available must be a boolean'),
  query('search')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Search term must be less than 100 characters'),
  query('sortBy')
    .optional()
    .isIn(['productName', 'points', 'createdAt', 'popularity'])
    .withMessage('Sort by must be productName, points, createdAt, or popularity'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('offset')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Offset must be non-negative')
];

const popularProductsValidation = [
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50')
];

// Public routes (authenticated users)
productRouter.get('/', productQueryValidation, ProductController.getAllProducts);
productRouter.get('/category/:categoryId', productIdValidation, ProductController.getProductsByCategory);
productRouter.get('/:id', productIdValidation, ProductController.getProductById);

// Officer/Admin only routes
productRouter.post('/', staffOnly, productValidation, ProductController.createProduct);
productRouter.put('/:id', staffOnly, productIdValidation, productUpdateValidation, ProductController.updateProduct);
productRouter.delete('/:id', staffOnly, productIdValidation, ProductController.deleteProduct);

export default productRouter;