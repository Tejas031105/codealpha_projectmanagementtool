# MongoDB Setup Instructions

## You Have 2 Options

### Option 1: MongoDB Atlas (Recommended - Cloud, Free, No Installation)

1. **Create Account**
   - Go to: https://www.mongodb.com/cloud/atlas
   - Click "Try Free"
   - Sign up with email or Google

2. **Create Cluster**
   - Choose "Free Shared" (M0)
   - Select your region (closest to you)
   - Click "Create Cluster"

3. **Setup Security**
   - Create Database User:
     - Username: admin
     - Password: (generate strong password)
   - Add IP Address:
     - Click "Add Current IP Address"
     - Or use 0.0.0.0/0 (allow from anywhere - for development only)

4. **Get Connection String**
   - Click "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - Replace <password> with your password

5. **Update .env File**
   ```env
   MONGODB_URI=mongodb+srv://admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/project-management?retryWrites=true&w=majority
   ```

### Option 2: Install MongoDB Locally

**Windows:**
1. Download: https://www.mongodb.com/try/download/community
2. Run installer (MongoDB Community Server)
3. Choose "Complete" installation
4. Check "Install MongoDB as a Service"
5. Install MongoDB Compass (optional GUI)
6. Start MongoDB:
   ```bash
   net start MongoDB
   ```

**Mac:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu):**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
```

## Verify Installation

After setup, verify connection:

```bash
# In your project root
npm run seed
```

If seed runs successfully, your database is connected!

## Connection Strings

**Local:**
```
mongodb://localhost:27017/project-management
```

**Atlas (Cloud):**
```
mongodb+srv://username:password@cluster.mongodb.net/project-management
```

## Troubleshooting

**Can't connect?**
- Check if MongoDB service is running
- Verify connection string in .env
- Check firewall settings
- Ensure IP is whitelisted (Atlas)

**Atlas Issues?**
- Make sure you replaced <password> in connection string
- Verify database user is created
- Check IP whitelist includes your IP
