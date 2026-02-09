import { Response } from 'express';
import { validationResult } from 'express-validator';
import { AuthRequest } from '../middleware/auth.middleware';
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  toggleTaskStatus,
} from '../services/tasks.service';

/**
 * Create a new task
 * POST /tasks
 */
export const create = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { title, description } = req.body;
    const userId = req.user!.userId;

    const task = await createTask({ title, description, userId });

    res.status(201).json({
      message: 'Task created successfully',
      task,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create task' });
  }
};

/**
 * Get all tasks with pagination, filtering, and search
 * GET /tasks
 */
export const getAll = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string | undefined;
    const search = req.query.search as string | undefined;

    // Validate status if provided
    if (status && !['PENDING', 'COMPLETED'].includes(status)) {
      res.status(400).json({ error: 'Invalid status value' });
      return;
    }

    const result = await getTasks({
      userId,
      page,
      limit,
      status,
      search,
    });

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
};

/**
 * Get a single task by ID
 * GET /tasks/:id
 */
export const getOne = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const task = await getTaskById(id, userId);

    if (!task) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    res.status(200).json({ task });
  } catch (error) {
    if (error instanceof Error && error.message === 'Forbidden') {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    res.status(500).json({ error: 'Failed to fetch task' });
  }
};

/**
 * Update a task
 * PATCH /tasks/:id
 */
export const update = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { id } = req.params;
    const userId = req.user!.userId;
    const { title, description, status } = req.body;

    const task = await updateTask(id, userId, { title, description, status });

    if (!task) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    res.status(200).json({
      message: 'Task updated successfully',
      task,
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'Forbidden') {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    res.status(500).json({ error: 'Failed to update task' });
  }
};

/**
 * Delete a task
 * DELETE /tasks/:id
 */
export const remove = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const result = await deleteTask(id, userId);

    if (!result) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    res.status(200).json({
      message: 'Task deleted successfully',
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'Forbidden') {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    res.status(500).json({ error: 'Failed to delete task' });
  }
};

/**
 * Toggle task status
 * PATCH /tasks/:id/toggle
 */
export const toggle = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const task = await toggleTaskStatus(id, userId);

    if (!task) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    res.status(200).json({
      message: 'Task status toggled successfully',
      task,
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'Forbidden') {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    res.status(500).json({ error: 'Failed to toggle task status' });
  }
};
