#!/bin/bash

echo "========================================"
echo "Project Management Tool - Quick Start"
echo "========================================"
echo

echo "Checking if MongoDB is running..."
if pgrep -x "mongod" > /dev/null
then
    echo "[OK] MongoDB is running"
else
    echo "[WARNING] MongoDB is not running. Please start MongoDB first."
    echo "Run: mongod"
    exit 1
fi

echo
echo "Starting backend server..."
cd "$(dirname "$0")"
npm run dev &
BACKEND_PID=$!

echo "Waiting for backend to start..."
sleep 5

echo
echo "Starting frontend server..."
cd frontend
npm start &
FRONTEND_PID=$!

echo
echo "========================================"
echo "Both servers are running..."
echo "Backend: http://localhost:5000"
echo "Frontend: http://localhost:3000"
echo "========================================"
echo
echo "Press Ctrl+C to stop both servers"

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID
