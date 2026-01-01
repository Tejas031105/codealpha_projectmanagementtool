# Project Management Tool - Architecture Overview

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                           CLIENT LAYER                               │
│                      (React Frontend - Port 3000)                    │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐              │
│  │   Login/     │  │  Dashboard   │  │   Project    │              │
│  │   Register   │  │   (Projects  │  │   Details    │              │
│  │   Pages      │  │    Grid)     │  │  (Kanban)    │              │
│  └──────────────┘  └──────────────┘  └──────────────┘              │
│                                                                       │
│  ┌────────────────────────────────────────────────────┐             │
│  │           Component Layer                          │             │
│  │  - Navigation (with Notifications)                 │             │
│  │  - CreateProjectModal                              │             │
│  │  - CreateTaskModal                                 │             │
│  │  - TaskDetailsModal (with Comments)                │             │
│  └────────────────────────────────────────────────────┘             │
│                                                                       │
│  ┌────────────────────────────────────────────────────┐             │
│  │           Context Layer (State Management)         │             │
│  │  - AuthContext (User state, login/logout)          │             │
│  │  - SocketContext (WebSocket connection)            │             │
│  └────────────────────────────────────────────────────┘             │
│                                                                       │
└───────────────────┬─────────────────────────┬───────────────────────┘
                    │                         │
                    │ HTTP/REST               │ WebSocket
                    │ (Axios)                 │ (Socket.io)
                    │                         │
┌───────────────────▼─────────────────────────▼───────────────────────┐
│                          SERVER LAYER                                │
│                   (Node.js + Express - Port 5000)                    │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌────────────────────────────────────────────────────┐             │
│  │              WebSocket Server (Socket.io)          │             │
│  │  Events: task_created, task_updated, comment_added │             │
│  │  Rooms: project_*, user_*                          │             │
│  └────────────────────────────────────────────────────┘             │
│                                                                       │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐             │
│  │   Auth      │    │  Projects   │    │   Tasks     │             │
│  │   Routes    │    │   Routes    │    │   Routes    │             │
│  │             │    │             │    │             │             │
│  │ /register   │    │ /projects   │    │ /tasks      │             │
│  │ /login      │    │ /:id        │    │ /:id        │             │
│  │ /me         │    │ /:id/members│    │ /assign     │             │
│  └─────────────┘    └─────────────┘    └─────────────┘             │
│                                                                       │
│  ┌─────────────┐    ┌──────────────────────────────┐                │
│  │  Comments   │    │      Notifications           │                │
│  │  Routes     │    │       Routes                 │                │
│  │             │    │                              │                │
│  │ /comments   │    │ /notifications               │                │
│  │ /:id        │    │ /:id/read                    │                │
│  └─────────────┘    └──────────────────────────────┘                │
│                                                                       │
│  ┌────────────────────────────────────────────────────┐             │
│  │              Middleware Layer                      │             │
│  │  - JWT Authentication (protect)                    │             │
│  │  - CORS                                            │             │
│  │  - Express JSON parser                             │             │
│  │  - Express Validator                               │             │
│  └────────────────────────────────────────────────────┘             │
│                                                                       │
└───────────────────────────────┬─────────────────────────────────────┘
                                │
                                │ Mongoose ODM
                                │
┌───────────────────────────────▼─────────────────────────────────────┐
│                        DATABASE LAYER                                │
│                    (MongoDB - Port 27017)                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐             │
│  │   Users     │    │  Projects   │    │   Tasks     │             │
│  │ Collection  │    │ Collection  │    │ Collection  │             │
│  │             │    │             │    │             │             │
│  │ - _id       │    │ - _id       │    │ - _id       │             │
│  │ - name      │    │ - title     │    │ - title     │             │
│  │ - email     │    │ - desc      │    │ - desc      │             │
│  │ - password  │    │ - owner     │    │ - project   │             │
│  │ - avatar    │    │ - members[] │    │ - assignedTo│             │
│  │ - projects[]│    │ - tasks[]   │    │ - status    │             │
│  └─────────────┘    └─────────────┘    │ - priority  │             │
│                                         │ - dueDate   │             │
│  ┌─────────────┐    ┌─────────────┐    │ - comments[]│             │
│  │  Comments   │    │Notifications│    └─────────────┘             │
│  │ Collection  │    │ Collection  │                                 │
│  │             │    │             │                                 │
│  │ - _id       │    │ - _id       │                                 │
│  │ - content   │    │ - recipient │                                 │
│  │ - task      │    │ - sender    │                                 │
│  │ - author    │    │ - type      │                                 │
│  │ - createdAt │    │ - message   │                                 │
│  └─────────────┘    │ - read      │                                 │
│                     │ - link      │                                 │
│                     └─────────────┘                                 │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagrams

### 1. User Registration/Login Flow
```
User Input → Frontend Form → Validation → API Request
                                              ↓
                                         Backend Route
                                              ↓
                                    Password Hashing (bcrypt)
                                              ↓
                                      Save to MongoDB
                                              ↓
                                    Generate JWT Token
                                              ↓
                                    Response with Token
                                              ↓
                                  Store in localStorage
                                              ↓
                                    Redirect to Dashboard
```

### 2. Create Task Flow (with Real-time Update)
```
User Action → Fill Form → Submit
                             ↓
                    POST /api/tasks
                             ↓
                    Backend Validates
                             ↓
                    Save to MongoDB
                             ↓
            ┌────────────────┴────────────────┐
            ↓                                  ↓
    HTTP Response                    WebSocket Broadcast
    (to creator)                     (to all project members)
            ↓                                  ↓
    Update Local State              Update Remote States
            ↓                                  ↓
    Show New Task                    Show New Task
```

### 3. Comment with Notification Flow
```
User Adds Comment → POST /api/comments → Save Comment
                                              ↓
                                    Get Task Assignees
                                              ↓
                              Create Notification Records
                                              ↓
                    ┌───────────────────────────────────────┐
                    ↓                                       ↓
            HTTP Response                          WebSocket Emit
            (comment data)                      (to each assignee)
                    ↓                                       ↓
            Update Task View                    Show Notification Badge
                                                            ↓
                                                   Play Sound/Alert
```

### 4. WebSocket Connection Flow
```
User Logs In → AuthContext Updates → SocketContext Initializes
                                              ↓
                                    Connect to Socket.io Server
                                              ↓
                                    Emit 'join_user_room'
                                              ↓
                              Server adds socket to user room
                                              ↓
                    User Opens Project → Emit 'join_project'
                                              ↓
                              Server adds socket to project room
                                              ↓
                              Listen for project/task events
                                              ↓
                          Update UI in real-time as events arrive
```

## Component Hierarchy

```
App
├── AuthProvider
│   └── SocketProvider
│       └── Router
│           ├── Login (public)
│           ├── Register (public)
│           └── PrivateRoute
│               ├── Navigation
│               │   └── NotificationPanel
│               ├── Dashboard
│               │   ├── ProjectCard (multiple)
│               │   └── CreateProjectModal
│               └── ProjectDetails
│                   ├── TaskBoard
│                   │   └── TaskColumn (4 columns)
│                   │       └── TaskCard (multiple)
│                   ├── CreateTaskModal
│                   └── TaskDetailsModal
│                       └── CommentSection
│                           └── Comment (multiple)
```

## Authentication Flow

```
┌──────────┐         ┌──────────┐         ┌──────────┐
│  Client  │         │  Backend │         │ Database │
└─────┬────┘         └────┬─────┘         └────┬─────┘
      │                   │                    │
      │ POST /register    │                    │
      │ {name, email, pw} │                    │
      ├──────────────────>│                    │
      │                   │ Hash Password      │
      │                   ├──────┐             │
      │                   │<─────┘             │
      │                   │ Save User          │
      │                   ├───────────────────>│
      │                   │                    │
      │                   │<───────────────────┤
      │                   │ User Created       │
      │                   │                    │
      │                   │ Generate JWT       │
      │                   ├──────┐             │
      │                   │<─────┘             │
      │ {token, user}     │                    │
      │<──────────────────┤                    │
      │ Store in          │                    │
      │ localStorage      │                    │
      ├──────┐            │                    │
      │<─────┘            │                    │
      │                   │                    │
      │ Subsequent        │                    │
      │ Requests with     │                    │
      │ Authorization:    │                    │
      │ Bearer <token>    │                    │
      ├──────────────────>│                    │
      │                   │ Verify JWT         │
      │                   ├──────┐             │
      │                   │<─────┘             │
      │                   │ Get User from DB   │
      │                   ├───────────────────>│
      │                   │<───────────────────┤
      │ Protected         │                    │
      │ Resource          │                    │
      │<──────────────────┤                    │
```

## Real-time Architecture

```
Browser 1                Socket.io Server              Browser 2
(User A)                 (Backend)                     (User B)
    │                         │                            │
    │ Connect                 │                            │
    ├────────────────────────>│                            │
    │ join_project(123)       │                            │
    ├────────────────────────>│                            │
    │                         │ Add to room: project_123   │
    │                         │<────┐                      │
    │                         │     │                      │
    │                         │<────┘                      │
    │                         │                            │
    │                         │ Connect                    │
    │                         │<───────────────────────────┤
    │                         │ join_project(123)          │
    │                         │<───────────────────────────┤
    │                         │ Add to room: project_123   │
    │                         │<────┐                      │
    │                         │     │                      │
    │                         │<────┘                      │
    │                         │                            │
    │ Create Task             │                            │
    ├────────────────────────>│                            │
    │                         │ Save to DB                 │
    │                         │<────┐                      │
    │                         │     │                      │
    │                         │<────┘                      │
    │ task_created (response) │                            │
    │<────────────────────────┤                            │
    │                         │ Broadcast to project_123   │
    │                         │───────────────────────────>│
    │                         │                task_created│
    │ Update UI               │                   Update UI│
    │<────┐                   │                   ┌───────>│
    │     │                   │                   │        │
    │<────┘                   │                   └───────>│
```

## Security Layers

```
┌────────────────────────────────────────────────────┐
│                  Request                           │
└────────────────┬───────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────┐
│         CORS Middleware                            │
│  - Check origin                                    │
│  - Verify headers                                  │
└────────────────┬───────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────┐
│         JWT Verification                           │
│  - Extract token from header                       │
│  - Verify signature                                │
│  - Check expiration                                │
│  - Attach user to request                          │
└────────────────┬───────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────┐
│         Input Validation                           │
│  - Express Validator                               │
│  - Sanitize inputs                                 │
│  - Type checking                                   │
└────────────────┬───────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────┐
│         Authorization Check                        │
│  - Verify user permissions                         │
│  - Check resource ownership                        │
│  - Validate project membership                     │
└────────────────┬───────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────┐
│         Route Handler                              │
│  - Process request                                 │
│  - Return response                                 │
└────────────────────────────────────────────────────┘
```

## Technology Stack Visual

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND                             │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐   │
│  │  React  │  │ Router  │  │  Axios  │  │Socket.io│   │
│  │         │  │         │  │         │  │  Client │   │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘   │
│  ┌─────────┐  ┌─────────┐                               │
│  │Context  │  │  CSS3   │                               │
│  │   API   │  │         │                               │
│  └─────────┘  └─────────┘                               │
└─────────────────────────────────────────────────────────┘
                          │
                          │ HTTP/WebSocket
                          │
┌─────────────────────────────────────────────────────────┐
│                     BACKEND                             │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐   │
│  │ Node.js │  │ Express │  │  JWT    │  │Socket.io│   │
│  │         │  │         │  │         │  │  Server │   │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘   │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐                 │
│  │Mongoose │  │ bcrypt  │  │  CORS   │                 │
│  │         │  │         │  │         │                 │
│  └─────────┘  └─────────┘  └─────────┘                 │
└─────────────────────────────────────────────────────────┘
                          │
                          │ MongoDB Protocol
                          │
┌─────────────────────────────────────────────────────────┐
│                    DATABASE                             │
│  ┌─────────────────────────────────────────────────┐   │
│  │                   MongoDB                        │   │
│  │  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐        │   │
│  │  │Users │  │Proj. │  │Tasks │  │Comm. │        │   │
│  │  └──────┘  └──────┘  └──────┘  └──────┘        │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

This architecture provides:
- ✅ Scalable structure
- ✅ Clear separation of concerns
- ✅ Real-time capabilities
- ✅ Secure authentication
- ✅ RESTful API design
- ✅ Efficient data flow
