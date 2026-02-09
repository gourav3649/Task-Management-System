import { PrismaClient, Task } from '@prisma/client';

const prisma = new PrismaClient();

interface CreateTaskInput {
  title: string;
  description?: string;
  userId: string;
}

interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: string;
}

interface GetTasksQuery {
  userId: string;
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}

interface PaginatedTasksResponse {
  tasks: Task[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  stats: {
    totalPending: number;
    totalCompleted: number;
  };
}

/**
 * Create a new task
 */
export const createTask = async (input: CreateTaskInput) => {
  const { title, description, userId } = input;

  const task = await prisma.task.create({
    data: {
      title,
      description,
      userId,
    },
  });

  return task;
};

/**
 * Get all tasks for a user with pagination, filtering, and search
 */
export const getTasks = async (
  query: GetTasksQuery
): Promise<PaginatedTasksResponse> => {
  const { userId, page = 1, limit = 10, status, search } = query;

  // Build where clause
  const where: any = {
    userId,
  };

  if (status) {
    where.status = status;
  }

  if (search) {
    where.title = {
      contains: search,
      mode: 'insensitive',
    };
  }

  // Calculate skip
  const skip = (page - 1) * limit;

  // Get tasks with pagination and stats
  const [tasks, total, totalPending, totalCompleted] = await Promise.all([
    prisma.task.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
    }),
    prisma.task.count({ where }),
    prisma.task.count({ where: { ...where, status: 'PENDING' } }),
    prisma.task.count({ where: { ...where, status: 'COMPLETED' } }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    tasks,
    total,
    page,
    limit,
    totalPages,
    stats: {
      totalPending,
      totalCompleted,
    },
  };
};

/**
 * Get a single task by ID
 */
export const getTaskById = async (taskId: string, userId: string) => {
  const task = await prisma.task.findFirst({
    where: {
      id: taskId,
      userId: userId,
    },
  });

  return task;
};

/**
 * Update a task
 */
export const updateTask = async (
  taskId: string,
  userId: string,
  input: UpdateTaskInput
) => {
  // Check if task exists and belongs to user
  const existingTask = await prisma.task.findFirst({
    where: {
      id: taskId,
      userId: userId,
    },
  });

  if (!existingTask) {
    return null;
  }

  // Update task
  const task = await prisma.task.update({
    where: { id: taskId },
    data: input,
  });

  return task;
};

/**
 * Delete a task
 */
export const deleteTask = async (taskId: string, userId: string) => {
  // Check if task exists and belongs to user
  const existingTask = await prisma.task.findFirst({
    where: {
      id: taskId,
      userId: userId,
    },
  });

  if (!existingTask) {
    return null;
  }

  // Delete task
  await prisma.task.delete({
    where: { id: taskId },
  });

  return true;
};

/**
 * Toggle task status
 */
export const toggleTaskStatus = async (taskId: string, userId: string) => {
  // Check if task exists and belongs to user
  const existingTask = await prisma.task.findFirst({
    where: {
      id: taskId,
      userId: userId,
    },
  });

  if (!existingTask) {
    return null;
  }

  // Toggle status
  const newStatus =
    existingTask.status === 'PENDING'
      ? 'COMPLETED'
      : 'PENDING';

  const task = await prisma.task.update({
    where: { id: taskId },
    data: { status: newStatus },
  });

  return task;
};
