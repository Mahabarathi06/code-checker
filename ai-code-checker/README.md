# CodeAI Scholar - AI Code Analyzer & Debugger

This project is a fully functional web-based AI Code Analyzer and Debugger designed for students to understand, analyze, and fix the errors in their code.

## Tech Stack
- Frontend: HTML5, CSS3 (Vanilla Glassmorphism UI), JavaScript (Vanilla) + CodeMirror + Marked.js
- Backend: Python Flask
- AI Model: **Groq API (Llama 3.3 70B)** 

## Purpose
This application was specifically developed for an AIML mini project. It provides:
1. **Error Analysis**: Details exactly what is wrong with the student's code.
2. **Corrected Code**: Flawlessly rewrites the script addressing all edge cases and bugs.
3. **Execution Explanation**: Explains why the changes were implemented to educate the student.

## Running Locally

1. Ensure you have Python installed.
2. Navigate to the project directory.
3. Install the required dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the application:
   ```bash
   python app.py
   ```
5. Open your web browser and go to `http://127.0.0.1:5000`

## Deployment Compatibility

This system has been built out-of-the-box for highly compatible deployment.
You can easily deploy it on cloud architectures such as **Render**, **Heroku**, **PythonAnywhere**, or **Vercel** because it includes:
- A `requirements.txt` list of dependencies.
- A `Procfile` configured for `gunicorn` deployment (the industry standard for Python cloud deployments).
- Independent routing decoupled from static dependency, allowing easy WSGI mounting.

### Example: Deploying to Render (Free Tier)
1. Push this directory to a GitHub Repository.
2. Go to Render.com -> New -> Web Service.
3. Connect your GitHub repository.
4. Render will automatically detect the Python environment.
5. Make sure the Start Command is set to `gunicorn app:app`.
6. Deploy!

### Note on API Key
The application is pre-configured with a Groq API key in the backend for immediate use and deployment.
