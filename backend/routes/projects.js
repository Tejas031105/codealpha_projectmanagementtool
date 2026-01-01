const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @route   GET /api/projects
// @desc    Get all projects for logged in user
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { owner: req.user.id },
        { 'members.user': req.user.id }
      ]
    })
    .populate('owner', 'name email avatar')
    .populate('members.user', 'name email avatar')
    .sort('-createdAt');

    res.json({
      success: true,
      count: projects.length,
      projects
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/projects
// @desc    Create a project
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, color } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: 'Please provide title and description' });
    }

    const project = await Project.create({
      title,
      description,
      color: color || '#3498db',
      owner: req.user.id,
      members: [{
        user: req.user.id,
        role: 'admin'
      }]
    });

    // Add project to user's projects
    await User.findByIdAndUpdate(req.user.id, {
      $push: { projects: project._id }
    });

    const populatedProject = await Project.findById(project._id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    // Emit socket event
    const io = req.app.get('io');
    io.emit('project_created', populatedProject);

    res.status(201).json({
      success: true,
      project: populatedProject
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/projects/:id
// @desc    Get project by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar')
      .populate({
        path: 'tasks',
        populate: [
          { path: 'assignedTo', select: 'name email avatar' },
          { path: 'createdBy', select: 'name email avatar' }
        ]
      });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user has access
    const isMember = project.members.some(m => m.user._id.toString() === req.user.id);
    const isOwner = project.owner._id.toString() === req.user.id;

    if (!isMember && !isOwner) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({
      success: true,
      project
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/projects/:id
// @desc    Update project
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    let project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is owner or admin
    const isOwner = project.owner.toString() === req.user.id;
    const isAdmin = project.members.some(m => 
      m.user.toString() === req.user.id && m.role === 'admin'
    );

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to update this project' });
    }

    const { title, description, color, status } = req.body;

    if (title) project.title = title;
    if (description) project.description = description;
    if (color) project.color = color;
    if (status) project.status = status;

    await project.save();

    project = await Project.findById(project._id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    // Emit socket event
    const io = req.app.get('io');
    io.to(`project_${project._id}`).emit('project_updated', project);

    res.json({
      success: true,
      project
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/projects/:id
// @desc    Delete project
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Only owner can delete
    if (project.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this project' });
    }

    // Delete all tasks associated with project
    await Task.deleteMany({ project: project._id });

    await project.deleteOne();

    // Remove project from users
    await User.updateMany(
      { projects: project._id },
      { $pull: { projects: project._id } }
    );

    // Emit socket event
    const io = req.app.get('io');
    io.to(`project_${project._id}`).emit('project_deleted', project._id);

    res.json({
      success: true,
      message: 'Project deleted'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/projects/:id/members
// @desc    Add member to project
// @access  Private
router.post('/:id/members', protect, async (req, res) => {
  try {
    const { userId, role } = req.body;

    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is owner or admin
    const isOwner = project.owner.toString() === req.user.id;
    const isAdmin = project.members.some(m => 
      m.user.toString() === req.user.id && m.role === 'admin'
    );

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to add members' });
    }

    // Check if user already a member
    const isMember = project.members.some(m => m.user.toString() === userId);
    if (isMember) {
      return res.status(400).json({ message: 'User is already a member' });
    }

    // Add member
    project.members.push({
      user: userId,
      role: role || 'member'
    });

    await project.save();

    // Add project to user's projects
    await User.findByIdAndUpdate(userId, {
      $push: { projects: project._id }
    });

    // Create notification
    await Notification.create({
      recipient: userId,
      sender: req.user.id,
      type: 'project_invite',
      message: `${req.user.name} added you to project "${project.title}"`,
      link: `/projects/${project._id}`,
      project: project._id
    });

    const updatedProject = await Project.findById(project._id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    // Emit socket event
    const io = req.app.get('io');
    io.to(`project_${project._id}`).emit('member_added', updatedProject);
    io.to(`user_${userId}`).emit('notification', {
      type: 'project_invite',
      message: `${req.user.name} added you to project "${project.title}"`,
      link: `/projects/${project._id}`
    });

    res.json({
      success: true,
      project: updatedProject
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/projects/:id/members/:userId
// @desc    Remove member from project
// @access  Private
router.delete('/:id/members/:userId', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is owner or admin
    const isOwner = project.owner.toString() === req.user.id;
    const isAdmin = project.members.some(m => 
      m.user.toString() === req.user.id && m.role === 'admin'
    );

    if (!isOwner && !isAdmin && req.user.id !== req.params.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Cannot remove owner
    if (project.owner.toString() === req.params.userId) {
      return res.status(400).json({ message: 'Cannot remove project owner' });
    }

    // Remove member
    project.members = project.members.filter(m => m.user.toString() !== req.params.userId);
    await project.save();

    // Remove project from user's projects
    await User.findByIdAndUpdate(req.params.userId, {
      $pull: { projects: project._id }
    });

    const updatedProject = await Project.findById(project._id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    // Emit socket event
    const io = req.app.get('io');
    io.to(`project_${project._id}`).emit('member_removed', updatedProject);

    res.json({
      success: true,
      project: updatedProject
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
