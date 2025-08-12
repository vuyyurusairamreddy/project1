@echo off
echo 🎯 AI-Powered Video Interview Bot
echo ==================================================
echo.

REM Check if backend and frontend directories exist
if not exist "backend" (
    echo ❌ Backend directory not found!
    echo Please run this script from the project root directory
    pause
    exit /b 1
)

if not exist "frontend" (
    echo ❌ Frontend directory not found!
    echo Please run this script from the project root directory
    pause
    exit /b 1
)

echo 📋 Starting both backend and frontend servers...
echo    Press Ctrl+C to stop both servers
echo.

REM Start backend server in a new window
echo 🚀 Starting Flask backend server...
start "Backend Server" cmd /k "cd backend && python app.py"

REM Wait a moment for backend to start
timeout /t 3 /nobreak > nul

REM Start frontend server
echo 🚀 Starting React frontend server...
cd frontend
npm start

echo.
echo ✅ Both servers have been stopped.
pause
