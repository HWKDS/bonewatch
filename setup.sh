#!/bin/bash

# BoneWatch Setup Script
# Automatically sets up the complete BoneWatch application

echo "🦴 BoneWatch - Professional AI X-ray Triage System"
echo "=================================================="
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.8+ and try again."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ and try again."
    exit 1
fi

echo "✅ Prerequisites check passed"
echo ""

# Setup Backend
echo "🔧 Setting up Backend (AI Server)..."
cd backend

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "   Creating Python virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
echo "   Activating virtual environment..."
source venv/bin/activate

# Install Python dependencies
echo "   Installing Python dependencies..."
pip install --upgrade pip
pip install -r ../requirements.txt

echo "✅ Backend setup complete"
echo ""

# Setup Frontend
echo "🎨 Setting up Frontend (React App)..."
cd ../frontend

# Install Node.js dependencies
echo "   Installing Node.js dependencies..."
npm install

echo "✅ Frontend setup complete"
echo ""

# Create mock model
echo "🧠 Creating mock AI model for demo..."
cd ..
python3 create_mock_model.py

echo ""
echo "🎉 BoneWatch setup complete!"
echo ""
echo "📋 Next steps:"
echo "   1. Start the backend server:"
echo "      cd backend && source venv/bin/activate && python app.py"
echo ""  
echo "   2. In a new terminal, start the frontend:"
echo "      cd frontend && npm run dev"
echo ""
echo "   3. Open http://localhost:3000 in your browser"
echo ""
echo "💡 For production deployment, see README.md"
echo "⚠️  Remember: This is for research/educational use only"
