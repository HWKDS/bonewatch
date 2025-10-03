#!/usr/bin/env python3
"""
BoneWatch Launcher
Simple Python script to launch both backend and frontend
"""

import subprocess
import sys
import time
import os
import threading
import webbrowser
from pathlib import Path

class Colors:
    BLUE = '\033[94m'
    GREEN = '\033[92m'
    YELLOW = '\033[93m'
    RED = '\033[91m'
    END = '\033[0m'
    BOLD = '\033[1m'

def print_banner():
    banner = f"""
{Colors.BLUE}{Colors.BOLD}
🦴 BoneWatch - AI X-ray Triage System
====================================={Colors.END}

{Colors.GREEN}Professional offline AI application for musculoskeletal X-ray analysis{Colors.END}
"""
    print(banner)

def check_dependencies():
    """Check if required dependencies are installed"""
    print(f"{Colors.YELLOW}Checking dependencies...{Colors.END}")
    
    # Check Python
    try:
        python_version = sys.version_info
        if python_version.major < 3 or (python_version.major == 3 and python_version.minor < 8):
            print(f"{Colors.RED}❌ Python 3.8+ required, found {python_version.major}.{python_version.minor}{Colors.END}")
            return False
        print(f"{Colors.GREEN}✅ Python {python_version.major}.{python_version.minor}{Colors.END}")
    except Exception as e:
        print(f"{Colors.RED}❌ Python check failed: {e}{Colors.END}")
        return False
    
    # Check Node.js
    try:
        result = subprocess.run(['node', '--version'], capture_output=True, text=True, timeout=5)
        if result.returncode == 0:
            node_version = result.stdout.strip()
            print(f"{Colors.GREEN}✅ Node.js {node_version}{Colors.END}")
        else:
            print(f"{Colors.RED}❌ Node.js not found{Colors.END}")
            return False
    except Exception as e:
        print(f"{Colors.RED}❌ Node.js check failed: {e}{Colors.END}")
        return False
    
    return True

def setup_backend():
    """Setup backend environment"""
    print(f"{Colors.YELLOW}Setting up backend...{Colors.END}")
    
    backend_dir = Path("backend")
    if not backend_dir.exists():
        print(f"{Colors.RED}❌ Backend directory not found{Colors.END}")
        return False
    
    # Check if virtual environment exists
    venv_dir = backend_dir / "venv"
    if not venv_dir.exists():
        print(f"{Colors.YELLOW}Creating Python virtual environment...{Colors.END}")
        try:
            subprocess.run([sys.executable, "-m", "venv", str(venv_dir)], check=True)
        except subprocess.CalledProcessError as e:
            print(f"{Colors.RED}❌ Failed to create virtual environment: {e}{Colors.END}")
            return False
    
    # Install requirements
    venv_python = venv_dir / ("Scripts/python.exe" if os.name == 'nt' else "bin/python")
    if not venv_python.exists():
        print(f"{Colors.RED}❌ Virtual environment Python not found{Colors.END}")
        return False
    
    try:
        subprocess.run([str(venv_python), "-m", "pip", "install", "-r", "requirements.txt"], 
                      check=True, cwd=".")
        print(f"{Colors.GREEN}✅ Backend dependencies installed{Colors.END}")
    except subprocess.CalledProcessError as e:
        print(f"{Colors.RED}❌ Failed to install backend dependencies: {e}{Colors.END}")
        return False
    
    return True

def setup_frontend():
    """Setup frontend environment"""
    print(f"{Colors.YELLOW}Setting up frontend...{Colors.END}")
    
    frontend_dir = Path("frontend")
    if not frontend_dir.exists():
        print(f"{Colors.RED}❌ Frontend directory not found{Colors.END}")
        return False
    
    try:
        subprocess.run(["npm", "install"], check=True, cwd=str(frontend_dir))
        print(f"{Colors.GREEN}✅ Frontend dependencies installed{Colors.END}")
    except subprocess.CalledProcessError as e:
        print(f"{Colors.RED}❌ Failed to install frontend dependencies: {e}{Colors.END}")
        return False
    
    return True

def create_model():
    """Create mock model if it doesn't exist"""
    model_file = Path("backend/model/bonewatch.tflite")
    if not model_file.exists():
        print(f"{Colors.YELLOW}Creating demo AI model...{Colors.END}")
        try:
            subprocess.run([sys.executable, "create_mock_model.py"], check=True)
            print(f"{Colors.GREEN}✅ Demo model created{Colors.END}")
        except subprocess.CalledProcessError as e:
            print(f"{Colors.RED}❌ Failed to create model: {e}{Colors.END}")
            return False
    else:
        print(f"{Colors.GREEN}✅ Model file exists{Colors.END}")
    
    return True

def start_backend():
    """Start the backend server"""
    print(f"{Colors.YELLOW}Starting backend server...{Colors.END}")
    
    venv_python = Path("backend/venv") / ("Scripts/python.exe" if os.name == 'nt' else "bin/python")
    
    try:
        # Start backend in a separate process
        backend_process = subprocess.Popen(
            [str(venv_python), "app.py"],
            cwd="backend"
        )
        
        # Wait for backend to start
        time.sleep(3)
        
        if backend_process.poll() is None:
            print(f"{Colors.GREEN}✅ Backend server started (PID: {backend_process.pid}){Colors.END}")
            return backend_process
        else:
            print(f"{Colors.RED}❌ Backend server failed to start{Colors.END}")
            return None
            
    except Exception as e:
        print(f"{Colors.RED}❌ Failed to start backend: {e}{Colors.END}")
        return None

def start_frontend():
    """Start the frontend server"""
    print(f"{Colors.YELLOW}Starting frontend server...{Colors.END}")
    
    try:
        # Start frontend in a separate process
        frontend_process = subprocess.Popen(
            ["npm", "run", "dev"],
            cwd="frontend"
        )
        
        # Wait for frontend to start
        time.sleep(5)
        
        if frontend_process.poll() is None:
            print(f"{Colors.GREEN}✅ Frontend server started (PID: {frontend_process.pid}){Colors.END}")
            return frontend_process
        else:
            print(f"{Colors.RED}❌ Frontend server failed to start{Colors.END}")
            return None
            
    except Exception as e:
        print(f"{Colors.RED}❌ Failed to start frontend: {e}{Colors.END}")
        return None

def open_browser():
    """Open browser after a delay"""
    time.sleep(8)  # Wait for servers to fully start
    try:
        webbrowser.open('http://localhost:3000')
        print(f"{Colors.GREEN}🌐 Opening BoneWatch in your browser...{Colors.END}")
    except Exception as e:
        print(f"{Colors.YELLOW}⚠️  Could not auto-open browser: {e}{Colors.END}")
        print(f"{Colors.BLUE}   Please manually open: http://localhost:3000{Colors.END}")

def main():
    print_banner()
    
    # Check dependencies
    if not check_dependencies():
        print(f"{Colors.RED}❌ Dependency check failed. Please install missing dependencies.{Colors.END}")
        sys.exit(1)
    
    # Setup backend
    if not setup_backend():
        print(f"{Colors.RED}❌ Backend setup failed{Colors.END}")
        sys.exit(1)
    
    # Setup frontend  
    if not setup_frontend():
        print(f"{Colors.RED}❌ Frontend setup failed{Colors.END}")
        sys.exit(1)
    
    # Create model
    if not create_model():
        print(f"{Colors.RED}❌ Model creation failed{Colors.END}")
        sys.exit(1)
    
    print(f"\n{Colors.GREEN}{Colors.BOLD}🚀 Launching BoneWatch...{Colors.END}\n")
    
    # Start backend
    backend_process = start_backend()
    if not backend_process:
        sys.exit(1)
    
    # Start frontend
    frontend_process = start_frontend()
    if not frontend_process:
        backend_process.terminate()
        sys.exit(1)
    
    # Open browser in a separate thread
    browser_thread = threading.Thread(target=open_browser, daemon=True)
    browser_thread.start()
    
    print(f"""
{Colors.GREEN}{Colors.BOLD}🎉 BoneWatch is now running!{Colors.END}

{Colors.BLUE}📍 Frontend: http://localhost:3000{Colors.END}
{Colors.BLUE}📍 Backend API: http://localhost:5000{Colors.END}

{Colors.YELLOW}Press Ctrl+C to stop all servers{Colors.END}
""")
    
    try:
        # Wait for user to stop
        while True:
            time.sleep(1)
            
            # Check if processes are still running
            if backend_process.poll() is not None:
                print(f"{Colors.RED}❌ Backend process died{Colors.END}")
                break
            if frontend_process.poll() is not None:
                print(f"{Colors.RED}❌ Frontend process died{Colors.END}")
                break
                
    except KeyboardInterrupt:
        print(f"\n{Colors.YELLOW}🛑 Shutting down BoneWatch...{Colors.END}")
        
    finally:
        # Clean up processes
        if backend_process and backend_process.poll() is None:
            backend_process.terminate()
            print(f"{Colors.GREEN}✅ Backend stopped{Colors.END}")
        
        if frontend_process and frontend_process.poll() is None:
            frontend_process.terminate()
            print(f"{Colors.GREEN}✅ Frontend stopped{Colors.END}")
        
        print(f"{Colors.GREEN}👋 BoneWatch shut down successfully!{Colors.END}")

if __name__ == "__main__":
    main()
