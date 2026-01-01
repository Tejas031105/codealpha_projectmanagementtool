const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

// Models
const User = require('./backend/models/User');
const Project = require('./backend/models/Project');
const Task = require('./backend/models/Task');
const Comment = require('./backend/models/Comment');

// Connect to database
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

// Sample data
const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany();
    await Project.deleteMany();
    await Task.deleteMany();
    await Comment.deleteMany();

    console.log('Cleared existing data');

    // Create users
    const users = await User.create([
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        avatar: '',
        bio: 'Project Manager'
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'password123',
        avatar: '',
        bio: 'Full Stack Developer'
      },
      {
        name: 'Mike Johnson',
        email: 'mike@example.com',
        password: 'password123',
        avatar: '',
        bio: 'UI/UX Designer'
      }
    ]);

    console.log('Created users:', users.map(u => u.email).join(', '));

    // Create projects
    const project1 = await Project.create({
      title: 'Website Redesign',
      description: 'Complete redesign of company website with modern UI/UX',
      owner: users[0]._id,
      color: '#3498db',
      members: [
        { user: users[0]._id, role: 'admin' },
        { user: users[1]._id, role: 'member' },
        { user: users[2]._id, role: 'member' }
      ],
      status: 'active'
    });

    const project2 = await Project.create({
      title: 'Mobile App Development',
      description: 'Build cross-platform mobile app using React Native',
      owner: users[1]._id,
      color: '#2ecc71',
      members: [
        { user: users[1]._id, role: 'admin' },
        { user: users[0]._id, role: 'member' }
      ],
      status: 'active'
    });

    console.log('Created projects:', project1.title, project2.title);

    // Update users with projects
    await User.findByIdAndUpdate(users[0]._id, {
      $push: { projects: { $each: [project1._id, project2._id] } }
    });
    await User.findByIdAndUpdate(users[1]._id, {
      $push: { projects: { $each: [project1._id, project2._id] } }
    });
    await User.findByIdAndUpdate(users[2]._id, {
      $push: { projects: project1._id }
    });

    // Create tasks for project 1
    const task1 = await Task.create({
      title: 'Design homepage mockup',
      description: 'Create high-fidelity mockup for new homepage design',
      project: project1._id,
      createdBy: users[0]._id,
      assignedTo: [users[2]._id],
      status: 'in-progress',
      priority: 'high',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      tags: ['design', 'ui']
    });

    const task2 = await Task.create({
      title: 'Setup project structure',
      description: 'Initialize React project with necessary dependencies',
      project: project1._id,
      createdBy: users[0]._id,
      assignedTo: [users[1]._id],
      status: 'completed',
      priority: 'medium',
      tags: ['development', 'setup']
    });

    const task3 = await Task.create({
      title: 'Implement navigation component',
      description: 'Build responsive navigation with mobile menu',
      project: project1._id,
      createdBy: users[1]._id,
      assignedTo: [users[1]._id],
      status: 'todo',
      priority: 'medium',
      tags: ['development', 'component']
    });

    // Create tasks for project 2
    const task4 = await Task.create({
      title: 'Setup React Native project',
      description: 'Initialize React Native app with navigation',
      project: project2._id,
      createdBy: users[1]._id,
      assignedTo: [users[1]._id],
      status: 'completed',
      priority: 'high',
      tags: ['mobile', 'setup']
    });

    const task5 = await Task.create({
      title: 'Design app screens',
      description: 'Create designs for main app screens',
      project: project2._id,
      createdBy: users[1]._id,
      assignedTo: [users[0]._id],
      status: 'review',
      priority: 'high',
      tags: ['design', 'mobile']
    });

    console.log('Created 5 tasks');

    // Update projects with tasks
    await Project.findByIdAndUpdate(project1._id, {
      tasks: [task1._id, task2._id, task3._id]
    });
    await Project.findByIdAndUpdate(project2._id, {
      tasks: [task4._id, task5._id]
    });

    // Create comments
    const comment1 = await Comment.create({
      content: 'Looking great so far! Can we add some animations?',
      task: task1._id,
      author: users[0]._id
    });

    const comment2 = await Comment.create({
      content: 'Sure, I will add some smooth transitions.',
      task: task1._id,
      author: users[2]._id
    });

    const comment3 = await Comment.create({
      content: 'Done! Ready for review.',
      task: task2._id,
      author: users[1]._id
    });

    console.log('Created 3 comments');

    // Update tasks with comments
    await Task.findByIdAndUpdate(task1._id, {
      comments: [comment1._id, comment2._id]
    });
    await Task.findByIdAndUpdate(task2._id, {
      comments: [comment3._id]
    });

    console.log('\n========================================');
    console.log('Seed data created successfully!');
    console.log('========================================');
    console.log('\nTest Accounts:');
    console.log('1. john@example.com / password123');
    console.log('2. jane@example.com / password123');
    console.log('3. mike@example.com / password123');
    console.log('\nProjects:');
    console.log('1. Website Redesign (3 tasks)');
    console.log('2. Mobile App Development (2 tasks)');
    console.log('========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

// Run
connectDB().then(seedData);
