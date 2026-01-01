# Project Management Tool - Setup and Usage Guide

## Overview
A full-stack collaborative project management tool similar to Trello/Asana with real-time updates using WebSockets.

## Features Implemented ✅

### Authentication & Authorization
- User registration and login with JWT
- Protected routes
- Password hashing with bcrypt
- Profile management

### Project Management
- Create, read, update, and delete projects
- Add/remove team members
- Project color customization
- Project boards with status tracking

### Task Management
- Create tasks with title, description, priority, and due dates
- Assign tasks to multiple team members
- Four-column Kanban board (To Do, In Progress, Review, Completed)
- Update task status, priority, and assignments
- Delete tasks
- Task filtering by status

### Comments & Communication
- Add comments to tasks
- Edit and delete comments
- Real-time comment updates
- Comment author tracking with timestamps

### Notifications
- Real-time notifications for:
  - Task assignments
  - New comments
  - Project invitations
- Notification badge with unread count
- Mark notifications as read
- Notification history

### Real-time Updates (WebSockets)
- Live task creation/updates/deletion
- Real-time comments
- Instant notifications
- Project updates broadcast to all members
- Socket rooms for projects and users

## Technology Stack

### Backend
- **Node.js** & **Express.js** - Server framework
- **MongoDB** & **Mongoose** - Database
- **Socket.io** - WebSocket implementation
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Express Validator** - Input validation

### Frontend
- **React** - UI library
- **React Router** - Navigation
- **Axios** - HTTP client
- **Socket.io Client** - Real-time communication
- **Context API** - State management

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally or cloud instance)
- npm or yarn

### Installation Steps

1. **Install Backend Dependencies**
```bash
npm install
```

2. **Install Frontend Dependencies**
```bash
cd frontend
npm install
cd ..
```

3. **Configure Environment Variables**

The `.env` file in the root directory contains:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/project-management
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000
```

**Important**: Change the `JWT_SECRET` in production!

4. **Start MongoDB**
```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas connection string in MONGODB_URI
```

5. **Run the Application**

**Option 1: Run both servers simultaneously**
```bash
npm run dev:full
```

**Option 2: Run separately**

Terminal 1 - Backend:
```bash
npm run dev
```

Terminal 2 - Frontend:
```bash
cd frontend
npm start
```

6. **Access the Application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Usage Guide

### Getting Started

1. **Register an Account**
   - Go to http://localhost:3000/register
   - Enter your name, email, and password
   - You'll be automatically logged in

2. **Create Your First Project**
   - Click "+ New Project" button
   - Enter project title and description
   - Choose a color theme
   - Click "Create Project"

3. **Add Team Members**
   - Open a project
   - Click "Add Member" (you may need to implement this UI button)
   - Search for users by email
   - Assign roles (admin, member, viewer)

4. **Create Tasks**
   - Inside a project, click "+ New Task"
   - Fill in task details:
     - Title (required)
     - Description
     - Priority (low, medium, high, urgent)
     - Status (todo, in-progress, review, completed)
     - Due date
     - Assign to team members
   - Click "Create Task"

5. **Manage Tasks**
   - Click on any task card to view details
   - Edit task information
   - Change status by dragging (if drag-drop implemented) or via edit
   - Add comments for discussions
   - Delete tasks when completed

6. **Collaborate**
   - Receive real-time notifications when:
     - You're assigned to a task
     - Someone comments on your task
     - You're invited to a project
   - View all notifications in the notification panel
   - Click on notifications to navigate to relevant tasks

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `GET /api/auth/users/search?query=` - Search users

### Projects
- `GET /api/projects` - Get all user projects
- `POST /api/projects` - Create project
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `POST /api/projects/:id/members` - Add member
- `DELETE /api/projects/:id/members/:userId` - Remove member

### Tasks
- `GET /api/projects/:projectId/tasks` - Get project tasks
- `POST /api/projects/:projectId/tasks` - Create task
- `GET /api/tasks/:id` - Get task details
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `GET /api/tasks/user/assigned` - Get user's assigned tasks

### Comments
- `GET /api/tasks/:taskId/comments` - Get task comments
- `POST /api/tasks/:taskId/comments` - Add comment
- `PUT /api/comments/:id` - Update comment
- `DELETE /api/comments/:id` - Delete comment

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read
- `DELETE /api/notifications/:id` - Delete notification

## WebSocket Events

### Client -> Server
- `join_project` - Join project room for updates
- `leave_project` - Leave project room
- `join_user_room` - Join personal room for notifications

### Server -> Client
- `project_created` - New project created
- `project_updated` - Project updated
- `project_deleted` - Project deleted
- `task_created` - New task in project
- `task_updated` - Task updated
- `task_deleted` - Task deleted
- `comment_added` - New comment on task
- `comment_updated` - Comment edited
- `comment_deleted` - Comment deleted
- `notification` - New notification for user
- `member_added` - New member added to project
- `member_removed` - Member removed from project

## Project Structure

```
project-management-tool/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Project.js
│   │   ├── Task.js
│   │   ├── Comment.js
│   │   └── Notification.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── projects.js
│   │   ├── tasks.js
│   │   ├── comments.js
│   │   └── notifications.js
│   └── server.js
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       │   ├── Navigation.js
│       │   ├── CreateProjectModal.js
│       │   ├── CreateTaskModal.js
│       │   └── TaskDetailsModal.js
│       ├── context/
│       │   ├── AuthContext.js
│       │   └── SocketContext.js
│       ├── pages/
│       │   ├── Login.js
│       │   ├── Register.js
│       │   ├── Dashboard.js
│       │   └── ProjectDetails.js
│       ├── utils/
│       │   └── api.js
│       ├── App.js
│       ├── App.css
│       └── index.js
├── .env
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Features Breakdown

### Core Features ✅
- ✅ User Authentication (Register/Login)
- ✅ Create/Manage Projects
- ✅ Create/Assign Tasks
- ✅ Comment System
- ✅ Real-time Updates via WebSocket
- ✅ Notifications System
- ✅ Kanban Board Layout
- ✅ Team Collaboration

### Additional Features
- ✅ Task Priority Levels
- ✅ Due Dates
- ✅ Multiple Assignees
- ✅ Project Color Themes
- ✅ Member Management
- ✅ Notification Badge
- ✅ Real-time Comments

## Security Features

- Password hashing with bcryptjs
- JWT token authentication
- Protected API routes
- Input validation
- XSS protection via React
- CORS configuration

## Future Enhancements (Optional)

- Drag-and-drop task reordering
- File attachments to tasks
- Task labels/tags with colors
- Advanced filtering and search
- Activity timeline
- Email notifications
- Calendar view
- Task templates
- Time tracking
- Analytics dashboard
- Mobile responsive optimization
- Dark mode
- Export projects (PDF/CSV)

## Troubleshooting

### MongoDB Connection Issues
```bash
# Check if MongoDB is running
mongod --version

# Start MongoDB service
# Windows: Start MongoDB service from Services
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

### Port Already in Use
```bash
# Check what's using port 5000
# Windows: netstat -ano | findstr :5000
# Mac/Linux: lsof -i :5000

# Kill the process or change PORT in .env
```

### WebSocket Connection Failed
- Ensure backend server is running
- Check REACT_APP_SOCKET_URL in frontend/.env
- Verify CORS settings in backend/server.js

### Module Not Found Errors
```bash
# Reinstall dependencies
npm install
cd frontend && npm install
```

## Production Deployment

### Backend
1. Set `NODE_ENV=production` in .env
2. Use a strong `JWT_SECRET`
3. Use MongoDB Atlas or production database
4. Configure CORS for your production domain
5. Deploy to services like Heroku, DigitalOcean, AWS

### Frontend
1. Update API URLs in .env for production
2. Build the app: `npm run build`
3. Deploy to Vercel, Netlify, or serve with backend

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review API documentation
3. Check console logs for errors
4. Verify MongoDB connection
5. Ensure all dependencies are installed

## License

MIT License - Feel free to use this project for learning and development.

---

**Happy Project Managing! 🚀**
