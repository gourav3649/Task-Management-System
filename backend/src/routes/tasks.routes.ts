import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate } from '../middleware/auth.middleware';
import {
  create,
  getAll,
  getOne,
  update,
  remove,
  toggle,
} from '../controllers/tasks.controller';

const router = Router();

// All task routes require authentication
router.use(authenticate);

/**
 * POST /tasks
 * Create a new task
 */
router.post(
  '/',
  [
    body('title')
      .notEmpty()
      .withMessage('Title is required')
      .isLength({ max: 255 })
      .withMessage('Title must not exceed 255 characters'),
    body('description')
      .optional()
      .isLength({ max: 1000 })
      .withMessage('Description must not exceed 1000 characters'),
  ],
  create
);

/**
 * GET /tasks
 * Get all tasks with pagination, filtering, and search
 */
router.get('/', getAll);

/**
 * GET /tasks/:id
 * Get a single task by ID
 */
router.get('/:id', getOne);

/**
 * PATCH /tasks/:id
 * Update a task
 */
router.patch(
  '/:id',
  [
    body('title')
      .optional()
      .notEmpty()
      .withMessage('Title cannot be empty')
      .isLength({ max: 255 })
      .withMessage('Title must not exceed 255 characters'),
    body('description')
      .optional()
      .isLength({ max: 1000 })
      .withMessage('Description must not exceed 1000 characters'),
    body('status')
      .optional()
      .isIn(['PENDING', 'COMPLETED'])
      .withMessage('Status must be either PENDING or COMPLETED'),
  ],
  update
);

/**
 * DELETE /tasks/:id
 * Delete a task
 */
router.delete('/:id', remove);

/**
 * PATCH /tasks/:id/toggle
 * Toggle task status
 */
router.patch('/:id/toggle', toggle);

export default router;
