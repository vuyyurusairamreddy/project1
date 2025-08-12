#!/usr/bin/env python3
"""
Startup script for AI-Powered Video Interview Bot
This script will start both the backend and frontend servers
"""

import subprocess
import sys
import os
import time
import threading
from pathlib import Path

def run_backend():
    """Start the Flask backend server"""
    print(" Starting Flask backend server...")
    backend_dir = Path("backend")
    if not backend_dir.exists():
        print(" Backend directory not found!")
        return False
    
    try:
        # Check if .env file exists
        env_file = backend_dir / ".env"
        if not env_file.exists():
            print(" Warning: .env file not found in backend directory")
            print("   Please make sure you have set up your GEMINI_API_KEY")
        
        # Start the Flask server
        process = subprocess.Popen(
            [sys.executable, "app.py"],
            cwd=backend_dir,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )
        
        print("Backend server started successfully!")
        print("   Backend URL: http://localhost:5000")
        
        # Wait for the process to complete
        process.wait()
        return True
        
    except Exception as e:
        print(f" Failed to start backend server: {e}")
        return False

def run_frontend():
    """Start the React frontend server"""
    print("Starting React frontend server...")
    frontend_dir = Path("frontend")
    if not frontend_dir.exists():
        print(" Frontend directory not found!")
        return False
    
    try:
        # Check if node_modules exists
        node_modules = frontend_dir / "node_modules"
        if not node_modules.exists():
            print(" Installing frontend dependencies...")
            subprocess.run(["npm.cmd", "install"], cwd=frontend_dir, check=True)
        
        # Start the React development server
        process = subprocess.Popen(
            ["npm.cmd", "start"],
            cwd=frontend_dir,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )
        
        print("Frontend server started successfully!")
        print("   Frontend URL: http://localhost:3000")
        
        # Wait for the process to complete
        process.wait()
        return True
        
    except Exception as e:
        print(f" Failed to start frontend server: {e}")
        return False

def main():
    """Main function to start both servers"""
    print(" AI-Powered Video Interview Bot")
    print("=" * 50)
    
    # Check if we're in the right directory
    if not Path("backend").exists() or not Path("frontend").exists():
        print("Please run this script from the project root directory")
        print("   Make sure both 'backend' and 'frontend' directories exist")
        return
    
    print("Starting both backend and frontend servers...")
    print("   Press Ctrl+C to stop both servers")
    print()
    
    # Start backend in a separate thread
    backend_thread = threading.Thread(target=run_backend, daemon=True)
    backend_thread.start()
    
    # Give backend a moment to start
    time.sleep(2)
    
    # Start frontend
    run_frontend()

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n Shutting down servers...")
        print(" Goodbye!")
    except Exception as e:
        print(f" Unexpected error: {e}")
