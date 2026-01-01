# Project Management Tool

A collaborative project management tool similar to Trello/Asana with real-time updates.

## Features

- 🔐 User Authentication (JWT)
- 📁 Create and manage projects
- ✅ Create, assign, and track tasks
- 💬 Comment and communicate within tasks
- 🔔 Real-time notifications
- 🚀 WebSocket for live updates
- 📊 Project boards with drag-and-drop

## Tech Stack

### Backend
- Node.js & Express
- MongoDB & Mongoose
- JWT Authentication
- Socket.io for WebSockets

### Frontend
- React
- React Router
- Axios for API calls
- Socket.io Client
- CSS3 for styling

## Installation

### Prerequisites
- Node.js (v14+)
- MongoDB

### Setup

1. Clone the repository
```bash
git clone <repository-url>
cd project-management-tool
```

2. Install backend dependencies
```bash
npm install
```

3. Install frontend dependencies
```bash
cd frontend
npm install
cd ..
```

4. Configure environment variables
```bash
cp .env.example .env
# Edit .env with your configuration
```

5. Start MongoDB
```bash
mongod
```

6. Run the application

Development mode (both frontend and backend):
```bash
npm run dev:full
```

Or run separately:
```bash
# Backend
npm run dev

# Frontend (in another terminal)
npm run client
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Projects
- `GET /api/projects` - Get all user projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `POST /api/projects/:id/members` - Add member to project

### Tasks
- `GET /api/projects/:projectId/tasks` - Get all tasks
- `POST /api/projects/:projectId/tasks` - Create new task
- `GET /api/tasks/:id` - Get task details
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `POST /api/tasks/:id/assign` - Assign task to user

### Comments
- `GET /api/tasks/:taskId/comments` - Get all comments
- `POST /api/tasks/:taskId/comments` - Add comment
- `DELETE /api/comments/:id` - Delete comment

## WebSocket Events

- `connection` - User connects
- `join_project` - Join project room
- `task_created` - New task created
- `task_updated` - Task updated
- `task_deleted` - Task deleted
- `comment_added` - New comment added
- `notification` - Send notification

## Default Credentials

After registration, you can create your own account or use test credentials if seeded.

## License

MIT
