@echo off
REM BoneWatch Setup Script for Windows
REM Automatically sets up the complete BoneWatch application

echo 🦴 BoneWatch - Professional AI X-ray Triage System
echo ==================================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is not installed. Please install Python 3.8+ and try again.
    pause
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js 16+ and try again.
    pause
    exit /b 1
)

echo ✅ Prerequisites check passed
echo.

REM Setup Backend
echo 🔧 Setting up Backend (AI Server)...
cd backend

REM Create virtual environment if it doesn't exist
if not exist "venv" (
    echo    Creating Python virtual environment...
    python -m venv venv
)

REM Activate virtual environment
echo    Activating virtual environment...
call venv\Scripts\activate

REM Install Python dependencies
echo    Installing Python dependencies...
python -m pip install --upgrade pip
pip install -r ..\requirements.txt

echo ✅ Backend setup complete
echo.

REM Setup Frontend
echo 🎨 Setting up Frontend (React App)...
cd ..\frontend

REM Install Node.js dependencies
echo    Installing Node.js dependencies...
npm install

echo ✅ Frontend setup complete
echo.

REM Create mock model
echo 🧠 Creating mock AI model for demo...
cd ..
python create_mock_model.py

echo.
echo 🎉 BoneWatch setup complete!
echo.
echo 📋 Next steps:
echo    1. Start the backend server:
echo       cd backend ^&^& venv\Scripts\activate ^&^& python app.py
echo.
echo    2. In a new terminal, start the frontend:
echo       cd frontend ^&^& npm run dev
echo.
echo    3. Open http://localhost:3000 in your browser
echo.
echo 💡 For production deployment, see README.md
echo ⚠️  Remember: This is for research/educational use only
echo.
pause
