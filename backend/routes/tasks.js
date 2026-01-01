const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Task = require('../models/Task');
const Project = require('../models/Project');
const Notification = require('../models/Notification');

// @route   GET /api/projects/:projectId/tasks
// @desc    Get all tasks for a project
// @access  Private
router.get('/projects/:projectId/tasks', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check access
    const isMember = project.members.some(m => m.user.toString() === req.user.id);
    const isOwner = project.owner.toString() === req.user.id;

    if (!isMember && !isOwner) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .sort('position');

    res.json({
      success: true,
      count: tasks.length,
      tasks
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/projects/:projectId/tasks
// @desc    Create a task
// @access  Private
router.post('/projects/:projectId/tasks', protect, async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, assignedTo, tags } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Please provide a title' });
    }

    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check access
    const isMember = project.members.some(m => m.user.toString() === req.user.id);
    const isOwner = project.owner.toString() === req.user.id;

    if (!isMember && !isOwner) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const task = await Task.create({
      title,
      description: description || '',
      project: req.params.projectId,
      createdBy: req.user.id,
      status: status || 'todo',
      priority: priority || 'medium',
      dueDate,
      assignedTo: assignedTo || [],
      tags: tags || []
    });

    // Add task to project
    await Project.findByIdAndUpdate(req.params.projectId, {
      $push: { tasks: task._id }
    });

    const populatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar');

    // Create notifications for assigned users
    if (assignedTo && assignedTo.length > 0) {
      const notifications = assignedTo.map(userId => ({
        recipient: userId,
        sender: req.user.id,
        type: 'task_assigned',
        message: `${req.user.name} assigned you to task "${title}"`,
        link: `/projects/${req.params.projectId}/tasks/${task._id}`,
        project: req.params.projectId,
        task: task._id
      }));

      await Notification.insertMany(notifications);

      // Emit notifications
      const io = req.app.get('io');
      assignedTo.forEach(userId => {
        io.to(`user_${userId}`).emit('notification', {
          type: 'task_assigned',
          message: `${req.user.name} assigned you to task "${title}"`,
          link: `/projects/${req.params.projectId}/tasks/${task._id}`
        });
      });
    }

    // Emit socket event
    const io = req.app.get('io');
    io.to(`project_${req.params.projectId}`).emit('task_created', populatedTask);

    res.status(201).json({
      success: true,
      task: populatedTask
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/tasks/:id
// @desc    Get task by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('project')
      .populate({
        path: 'comments',
        populate: { path: 'author', select: 'name email avatar' }
      });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check access through project
    const project = await Project.findById(task.project._id);
    const isMember = project.members.some(m => m.user.toString() === req.user.id);
    const isOwner = project.owner.toString() === req.user.id;

    if (!isMember && !isOwner) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({
      success: true,
      task
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/tasks/:id
// @desc    Update task
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check access through project
    const project = await Project.findById(task.project);
    const isMember = project.members.some(m => m.user.toString() === req.user.id);
    const isOwner = project.owner.toString() === req.user.id;

    if (!isMember && !isOwner) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { title, description, status, priority, dueDate, assignedTo, tags, position } = req.body;

    // Track if assignedTo changed
    const oldAssignedTo = task.assignedTo.map(id => id.toString());
    const newAssignedTo = assignedTo || oldAssignedTo;
    const newlyAssigned = newAssignedTo.filter(id => !oldAssignedTo.includes(id));

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status) task.status = status;
    if (priority) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (assignedTo !== undefined) task.assignedTo = assignedTo;
    if (tags !== undefined) task.tags = tags;
    if (position !== undefined) task.position = position;

    await task.save();

    task = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar');

    // Create notifications for newly assigned users
    if (newlyAssigned.length > 0) {
      const notifications = newlyAssigned.map(userId => ({
        recipient: userId,
        sender: req.user.id,
        type: 'task_assigned',
        message: `${req.user.name} assigned you to task "${task.title}"`,
        link: `/projects/${task.project}/tasks/${task._id}`,
        project: task.project,
        task: task._id
      }));

      await Notification.insertMany(notifications);

      // Emit notifications
      const io = req.app.get('io');
      newlyAssigned.forEach(userId => {
        io.to(`user_${userId}`).emit('notification', {
          type: 'task_assigned',
          message: `${req.user.name} assigned you to task "${task.title}"`,
          link: `/projects/${task.project}/tasks/${task._id}`
        });
      });
    }

    // Emit socket event
    const io = req.app.get('io');
    io.to(`project_${task.project}`).emit('task_updated', task);

    res.json({
      success: true,
      task
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/tasks/:id
// @desc    Delete task
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check access through project
    const project = await Project.findById(task.project);
    const isOwner = project.owner.toString() === req.user.id;
    const isTaskCreator = task.createdBy.toString() === req.user.id;
    const isAdmin = project.members.some(m => 
      m.user.toString() === req.user.id && m.role === 'admin'
    );

    if (!isOwner && !isTaskCreator && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this task' });
    }

    // Remove task from project
    await Project.findByIdAndUpdate(task.project, {
      $pull: { tasks: task._id }
    });

    await task.deleteOne();

    // Emit socket event
    const io = req.app.get('io');
    io.to(`project_${task.project}`).emit('task_deleted', task._id);

    res.json({
      success: true,
      message: 'Task deleted'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/tasks/user/assigned
// @desc    Get all tasks assigned to user
// @access  Private
router.get('/user/assigned', protect, async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user.id })
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('project', 'title color')
      .sort('-createdAt');

    res.json({
      success: true,
      count: tasks.length,
      tasks
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
