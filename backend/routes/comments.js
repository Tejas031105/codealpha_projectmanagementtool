const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Comment = require('../models/Comment');
const Task = require('../models/Task');
const Project = require('../models/Project');
const Notification = require('../models/Notification');

// @route   GET /api/tasks/:taskId/comments
// @desc    Get all comments for a task
// @access  Private
router.get('/tasks/:taskId/comments', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId).populate('project');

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

    const comments = await Comment.find({ task: req.params.taskId })
      .populate('author', 'name email avatar')
      .sort('createdAt');

    res.json({
      success: true,
      count: comments.length,
      comments
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/tasks/:taskId/comments
// @desc    Add comment to task
// @access  Private
router.post('/tasks/:taskId/comments', protect, async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Comment content is required' });
    }

    const task = await Task.findById(req.params.taskId).populate('project');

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

    const comment = await Comment.create({
      content,
      task: req.params.taskId,
      author: req.user.id
    });

    // Add comment to task
    await Task.findByIdAndUpdate(req.params.taskId, {
      $push: { comments: comment._id }
    });

    const populatedComment = await Comment.findById(comment._id)
      .populate('author', 'name email avatar');

    // Create notifications for task assignees
    const assignedUsers = task.assignedTo.filter(userId => userId.toString() !== req.user.id);
    
    if (assignedUsers.length > 0) {
      const notifications = assignedUsers.map(userId => ({
        recipient: userId,
        sender: req.user.id,
        type: 'comment_added',
        message: `${req.user.name} commented on task "${task.title}"`,
        link: `/projects/${task.project._id}/tasks/${task._id}`,
        project: task.project._id,
        task: task._id
      }));

      await Notification.insertMany(notifications);

      // Emit notifications
      const io = req.app.get('io');
      assignedUsers.forEach(userId => {
        io.to(`user_${userId}`).emit('notification', {
          type: 'comment_added',
          message: `${req.user.name} commented on task "${task.title}"`,
          link: `/projects/${task.project._id}/tasks/${task._id}`
        });
      });
    }

    // Emit socket event
    const io = req.app.get('io');
    io.to(`project_${task.project._id}`).emit('comment_added', {
      taskId: task._id,
      comment: populatedComment
    });

    res.status(201).json({
      success: true,
      comment: populatedComment
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/comments/:id
// @desc    Update comment
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const { content } = req.body;

    let comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Only author can update
    if (comment.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this comment' });
    }

    comment.content = content;
    await comment.save();

    comment = await Comment.findById(comment._id)
      .populate('author', 'name email avatar');

    // Emit socket event
    const task = await Task.findById(comment.task).populate('project');
    const io = req.app.get('io');
    io.to(`project_${task.project._id}`).emit('comment_updated', comment);

    res.json({
      success: true,
      comment
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/comments/:id
// @desc    Delete comment
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Check if user is comment author or project owner
    const task = await Task.findById(comment.task).populate('project');
    const project = await Project.findById(task.project._id);
    
    const isAuthor = comment.author.toString() === req.user.id;
    const isProjectOwner = project.owner.toString() === req.user.id;

    if (!isAuthor && !isProjectOwner) {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }

    // Remove comment from task
    await Task.findByIdAndUpdate(comment.task, {
      $pull: { comments: comment._id }
    });

    await comment.deleteOne();

    // Emit socket event
    const io = req.app.get('io');
    io.to(`project_${task.project._id}`).emit('comment_deleted', {
      taskId: task._id,
      commentId: comment._id
    });

    res.json({
      success: true,
      message: 'Comment deleted'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
