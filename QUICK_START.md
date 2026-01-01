# Quick Start Guide - Project Management Tool

## 🚀 Quick Start (3 Steps)

### Step 1: Start MongoDB
```bash
# Windows
mongod

# Mac
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### Step 2: Install Dependencies (First Time Only)
```bash
# In project root directory
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### Step 3: Start the Application

**Option A: Use Quick Start Script (Windows)**
```bash
start.bat
```

**Option B: Use Quick Start Script (Mac/Linux)**
```bash
chmod +x start.sh
./start.sh
```

**Option C: Manual Start**
```bash
# Terminal 1 - Backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm start
```

## 🌟 First Time Setup

### 1. Seed Test Data (Optional but Recommended)
```bash
npm run seed
```

This creates:
- 3 test users
- 2 projects with tasks
- Sample comments

**Test Accounts:**
- john@example.com / password123
- jane@example.com / password123
- mike@example.com / password123

### 2. Access the Application
- Open browser: http://localhost:3000
- Login with test account OR
- Register new account

## ✅ Testing Checklist

### Authentication
- [ ] Register new account
- [ ] Login with credentials
- [ ] View profile
- [ ] Logout

### Projects
- [ ] Create new project
- [ ] View project list
- [ ] Open project details
- [ ] Edit project
- [ ] Delete project

### Tasks
- [ ] Create task in project
- [ ] View task on board
- [ ] Click task to view details
- [ ] Edit task (change status, priority)
- [ ] Assign task to user
- [ ] Delete task

### Comments
- [ ] Open a task
- [ ] Add comment
- [ ] View comments
- [ ] Delete own comment

### Real-time Features
1. Open same project in 2 browser windows/tabs
2. Login as different users in each
3. Create task in one window
4. See it appear in other window instantly
5. Add comment in one window
6. See notification in other window

### Notifications
- [ ] Receive notification when assigned task
- [ ] Receive notification when someone comments
- [ ] Click notification to navigate to task
- [ ] Mark notification as read
- [ ] Mark all notifications as read

## 📱 Features to Test

### Project Board (Kanban)
1. Create tasks in different columns:
   - To Do
   - In Progress
   - Review
   - Completed
2. Verify tasks appear in correct columns
3. Click tasks to edit and change status

### Task Management
1. Create task with:
   - Title ✅
   - Description ✅
   - Priority (low/medium/high/urgent) ✅
   - Status ✅
   - Due date ✅
   - Multiple assignees ✅

2. Edit existing task
3. Delete task

### Collaboration
1. Add team members to project
2. Assign tasks to team members
3. Comment on tasks
4. Receive notifications

## 🐛 Troubleshooting

### MongoDB Not Running
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Start MongoDB
```bash
mongod
```

### Port 5000 Already in Use
**Solution:** Change port in .env file
```
PORT=5001
```

### Port 3000 Already in Use
**Solution:** Frontend will prompt to use different port, accept it

### WebSocket Connection Failed
**Solution:**
1. Make sure backend is running
2. Check .env files have correct URLs
3. Restart both servers

### Can't Login After Registration
**Solution:**
1. Check MongoDB is running
2. Check backend console for errors
3. Verify .env file has JWT_SECRET

## 📊 Test Scenarios

### Scenario 1: Complete Task Workflow
1. Login as john@example.com
2. Create project "Test Project"
3. Create task "Design Homepage"
4. Set priority to "high"
5. Assign to yourself
6. Add comment "Working on this"
7. Change status to "in-progress"
8. Add another comment "Almost done"
9. Change status to "completed"

### Scenario 2: Real-time Collaboration
1. Open 2 browser windows
2. Login as different users
3. Window 1: Create task
4. Window 2: Verify task appears
5. Window 2: Add comment
6. Window 1: See notification

### Scenario 3: Project Management
1. Create project
2. Add description and color
3. Open project
4. Create multiple tasks with different:
   - Priorities
   - Statuses
   - Assignees
5. View organized board

## 🔍 What to Look For

### UI/UX
- ✅ Smooth transitions
- ✅ Responsive design
- ✅ Clear visual hierarchy
- ✅ Intuitive navigation
- ✅ Loading states
- ✅ Error messages

### Functionality
- ✅ All CRUD operations work
- ✅ Real-time updates
- ✅ Notifications appear
- ✅ Authentication persists
- ✅ Data validation
- ✅ Error handling

### Performance
- ✅ Fast page loads
- ✅ Smooth scrolling
- ✅ Quick API responses
- ✅ Instant WebSocket updates

## 📝 Additional Testing

### Edge Cases
1. Create task with very long title
2. Create project with no description
3. Try to delete task with comments
4. Assign task to multiple users
5. Create many tasks (20+) in one project

### Mobile Testing
1. Open on mobile device
2. Test responsive layout
3. Verify touch interactions
4. Check navigation menu

## 🎯 Success Criteria

Your application is working correctly if:

1. ✅ You can register and login
2. ✅ You can create projects
3. ✅ You can create and manage tasks
4. ✅ You can add comments
5. ✅ Real-time updates work across browsers
6. ✅ Notifications appear and work
7. ✅ No console errors
8. ✅ Data persists after refresh
9. ✅ All CRUD operations work
10. ✅ WebSocket connection is stable

## 🆘 Getting Help

If you encounter issues:

1. Check backend console for errors
2. Check browser console for errors
3. Verify MongoDB is running
4. Check .env configuration
5. Try restarting both servers
6. Clear browser cache
7. Use seed data for testing

## 🎉 Next Steps

After successful testing:

1. Customize the design
2. Add more features
3. Improve error handling
4. Add loading animations
5. Implement drag-and-drop
6. Add file attachments
7. Create user profiles
8. Add project templates

---

**Happy Testing! 🚀**
