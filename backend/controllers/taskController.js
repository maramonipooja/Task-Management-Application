const Task = require('../models/Task');

// @desc    Get all user tasks (with search, filter, and dashboard statistics)
// @route   GET /api/tasks
// @access  Protected
const getTasks = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // 1. Build Query Filters based on req.query
    const queryObj = { createdBy: userId };

    // Filter by status (completed, pending)
    if (req.query.status) {
      queryObj.status = req.query.status;
    }

    // Filter by priority (low, medium, high)
    if (req.query.priority) {
      queryObj.priority = req.query.priority;
    }

    // Search query on title or description
    if (req.query.search) {
      queryObj.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    // 2. Fetch Tasks
    // Sorting (default to newest first)
    const sortBy = req.query.sortBy === 'deadline' ? { deadline: 1 } : { createdAt: -1 };
    const tasks = await Task.find(queryObj).sort(sortBy);

    // 3. Compute Real-time Dashboard Statistics
    const allUserTasks = await Task.find({ createdBy: userId });
    
    const statistics = {
      total: allUserTasks.length,
      pending: allUserTasks.filter(t => t.status === 'pending').length,
      completed: allUserTasks.filter(t => t.status === 'completed').length,
      priorityHigh: allUserTasks.filter(t => t.priority === 'high').length,
      priorityMedium: allUserTasks.filter(t => t.priority === 'medium').length,
      priorityLow: allUserTasks.filter(t => t.priority === 'low').length,
    };

    res.status(200).json({
      success: true,
      count: tasks.length,
      statistics,
      data: tasks
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Protected
const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, deadline } = req.body;

    if (!title) {
      res.status(400);
      throw new Error('Please provide a task title');
    }

    const task = await Task.create({
      title,
      description,
      priority: priority || 'medium',
      deadline,
      createdBy: req.user._id
    });

    // Real-time Update: Emit via Socket.IO if configured
    const io = req.app.get('io');
    if (io) {
      io.to(req.user._id.toString()).emit('task_created', task);
    }

    res.status(201).json({
      success: true,
      data: task
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Protected
const updateTask = async (req, res, next) => {
  try {
    const taskId = req.params.id;
    const userId = req.user._id;

    // Find the task and verify ownership
    let task = await Task.findOne({ _id: taskId, createdBy: userId });

    if (!task) {
      res.status(404);
      throw new Error('Task not found or unauthorized');
    }

    // Update fields
    const allowedFields = ['title', 'description', 'status', 'priority', 'deadline'];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    });

    const updatedTask = await task.save();

    // Real-time Update: Emit via Socket.IO if configured
    const io = req.app.get('io');
    if (io) {
      io.to(req.user._id.toString()).emit('task_updated', updatedTask);
    }

    res.status(200).json({
      success: true,
      data: updatedTask
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Protected
const deleteTask = async (req, res, next) => {
  try {
    const taskId = req.params.id;
    const userId = req.user._id;

    // Find and delete the task, ensuring user owns it
    const task = await Task.findOneAndDelete({ _id: taskId, createdBy: userId });

    if (!task) {
      res.status(404);
      throw new Error('Task not found or unauthorized');
    }

    // Real-time Update: Emit via Socket.IO if configured
    const io = req.app.get('io');
    if (io) {
      io.to(req.user._id.toString()).emit('task_deleted', taskId);
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: { id: taskId }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask
};
