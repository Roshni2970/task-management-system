// controllers/taskController.js
// Contains the logic for every task endpoint.
// Every function uses async/await and sends errors to the error middleware with next(error).
const Task = require('../models/taskModel');

// ---------- Helper values and functions ----------

const ALLOWED_FIELDS = ['title', 'description', 'status', 'priority', 'dueDate', 'category'];
const STRING_FIELDS = ['title', 'description', 'status', 'priority', 'category'];
const STATUS_VALUES = ['Pending', 'In Progress', 'Completed'];
const PRIORITY_VALUES = ['Low', 'Medium', 'High'];
const SORT_VALUES = ['latest', 'oldest', 'dueDate', 'dueDateDesc'];
const MAX_PAGE_LIMIT = 100;
const SORT_OPTIONS = {
  latest: { createdAt: -1 },
  oldest: { createdAt: 1 },
};

// A MongoDB ObjectId is exactly 24 hexadecimal characters.
const isValidId = (id) => /^[0-9a-fA-F]{24}$/.test(id);

// Create an error with a status code so the error middleware can use it.
const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Ensure query parameters are single strings (blocks array/object injection like ?search[$ne]=a).
const getStringQueryParam = (value, name) => {
  if (value === undefined) return undefined;
  if (typeof value !== 'string') {
    throw createError(`Invalid query parameter "${name}". Expected a string value.`, 400);
  }
  return value;
};

// Parse strict positive integer query params (rejects 0, negatives, floats, and non-numeric strings).
const parsePositiveIntParam = (value, name, defaultValue) => {
  if (value === undefined) return defaultValue;
  const raw = getStringQueryParam(value, name);
  if (!/^\d+$/.test(raw)) {
    throw createError(`${name} must be a positive integer`, 400);
  }
  const parsed = Number(raw);
  if (parsed < 1) {
    throw createError(`${name} must be a positive integer`, 400);
  }
  return parsed;
};

// Reject invalid calendar dates like "2026-02-30" that JS Date silently rolls over.
const validateDueDate = (value) => {
  if (value === null || value === '') return null;
  if (typeof value !== 'string') {
    throw createError('Invalid value for field "dueDate"', 400);
  }

  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw createError('Invalid value for field "dueDate"', 400);
  }

  if (dateOnlyMatch) {
    const [, year, month, day] = dateOnlyMatch;
    if (
      parsed.getUTCFullYear() !== Number(year) ||
      parsed.getUTCMonth() + 1 !== Number(month) ||
      parsed.getUTCDate() !== Number(day)
    ) {
      throw createError('Invalid value for field "dueDate"', 400);
    }
  }

  return value.trim();
};

// Check the request body. Rejects empty bodies, unknown fields, and wrong value types.
// Returns a clean copy containing only allowed fields.
const validateBody = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length === 0) {
    throw createError('Request body cannot be empty', 400);
  }

  const unknownFields = Object.keys(body).filter((key) => !ALLOWED_FIELDS.includes(key));
  if (unknownFields.length > 0) {
    throw createError(
      `Unknown field(s): ${unknownFields.join(', ')}. Allowed fields: ${ALLOWED_FIELDS.join(', ')}`,
      400
    );
  }

  const cleanBody = {};

  for (const key of Object.keys(body)) {
    const value = body[key];

    if (STRING_FIELDS.includes(key)) {
      if (typeof value !== 'string') {
        throw createError(`Field "${key}" must be a string`, 400);
      }
      cleanBody[key] = value;
    } else if (key === 'dueDate') {
      cleanBody.dueDate = validateDueDate(value);
    }
  }

  return cleanBody;
};

// Escape special regex characters so a search like "a+b" does not break the query.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ---------- Controllers ----------

// POST /api/tasks
const createTask = async (req, res, next) => {
  try {
    const body = validateBody(req.body);
    const task = await Task.create(body);

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks  (supports filter, search, sort and optional pagination)
const getTasks = async (req, res, next) => {
  try {
    const status = getStringQueryParam(req.query.status, 'status');
    const priority = getStringQueryParam(req.query.priority, 'priority');
    const category = getStringQueryParam(req.query.category, 'category');
    const search = getStringQueryParam(req.query.search, 'search');
    const sort = getStringQueryParam(req.query.sort, 'sort');
    const { page, limit } = req.query;
    const filter = {};

    if (status) {
      if (!STATUS_VALUES.includes(status)) {
        throw createError(`Invalid status filter. Use: ${STATUS_VALUES.join(', ')}`, 400);
      }
      filter.status = status;
    }

    if (priority) {
      if (!PRIORITY_VALUES.includes(priority)) {
        throw createError(`Invalid priority filter. Use: ${PRIORITY_VALUES.join(', ')}`, 400);
      }
      filter.priority = priority;
    }

    if (category && category.trim()) {
      // Exact case-insensitive category match
      filter.category = { $regex: `^${escapeRegex(category.trim())}$`, $options: 'i' };
    }

    if (search && search.trim()) {
      // "i" makes the search case-insensitive
      filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    if (sort && !SORT_VALUES.includes(sort)) {
      throw createError(`Invalid sort option. Use: ${SORT_VALUES.join(', ')}`, 400);
    }

    // Pagination is optional. It is used only if page or limit is sent.
    let skip = 0;
    let pageSize = 0;
    let pageNumber = 1;
    const usePagination = page !== undefined || limit !== undefined;

    if (usePagination) {
      pageNumber = parsePositiveIntParam(page, 'page', 1);
      pageSize = parsePositiveIntParam(limit, 'limit', 10);
      if (pageSize > MAX_PAGE_LIMIT) {
        throw createError(`limit cannot be greater than ${MAX_PAGE_LIMIT}`, 400);
      }
      skip = (pageNumber - 1) * pageSize;
    }

    let tasks;

    if (sort === 'dueDate' || sort === 'dueDateDesc') {
      // Tasks with NO due date are always placed at the end.
      const dueDateDirection = sort === 'dueDate' ? 1 : -1;
      const pipeline = [
        { $match: filter },
        { $addFields: { noDueDate: { $cond: [{ $ifNull: ['$dueDate', false] }, 0, 1] } } },
        { $sort: { noDueDate: 1, dueDate: dueDateDirection } },
      ];
      if (usePagination) pipeline.push({ $skip: skip }, { $limit: pageSize });
      pipeline.push({ $project: { noDueDate: 0 } });
      tasks = await Task.aggregate(pipeline);
    } else {
      const sortOrder = SORT_OPTIONS[sort] || SORT_OPTIONS.latest;
      let query = Task.find(filter).sort(sortOrder);
      if (usePagination) query = query.skip(skip).limit(pageSize);
      tasks = await query;
    }

    const response = {
      success: true,
      message: 'Tasks retrieved successfully',
      count: tasks.length,
      data: tasks,
    };

    if (usePagination) {
      const totalTasks = await Task.countDocuments(filter);
      response.pagination = {
        currentPage: pageNumber,
        limit: pageSize,
        totalTasks,
        totalPages: Math.ceil(totalTasks / pageSize),
      };
    }

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks/stats
const getTaskStats = async (req, res, next) => {
  try {
    // Group tasks by status and count each group.
    const grouped = await Task.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);

    const stats = { total: 0, pending: 0, inProgress: 0, completed: 0 };

    grouped.forEach((item) => {
      stats.total += item.count;
      if (item._id === 'Pending') stats.pending = item.count;
      if (item._id === 'In Progress') stats.inProgress = item.count;
      if (item._id === 'Completed') stats.completed = item.count;
    });

    res.status(200).json({
      success: true,
      message: 'Task statistics retrieved successfully',
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks/overdue  (bonus)
const getOverdueTasks = async (req, res, next) => {
  try {
    // Overdue = due date is set, is in the past, AND the task is not completed.
    const tasks = await Task.find({
      dueDate: { $ne: null, $lt: new Date() },
      status: { $ne: 'Completed' },
    }).sort({ dueDate: 1 });

    res.status(200).json({
      success: true,
      message: 'Overdue tasks retrieved successfully',
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks/:id
const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) throw createError('Invalid task ID', 400);

    const task = await Task.findById(id);
    if (!task) throw createError('Task not found', 404);

    res.status(200).json({
      success: true,
      message: 'Task retrieved successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) throw createError('Invalid task ID', 400);

    const updates = validateBody(req.body);

    // new: true -> return the updated task; runValidators: true -> apply schema rules on update
    const task = await Task.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!task) throw createError('Task not found', 404);

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) throw createError('Invalid task ID', 400);

    const task = await Task.findByIdAndDelete(id);
    if (!task) throw createError('Task not found', 404);

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskStats,
  getOverdueTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
