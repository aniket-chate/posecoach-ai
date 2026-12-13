@echo off
setlocal
cd /d "%~dp0"

set "PYTHON=%CD%\.venv\Scripts\python.exe"

if not exist "%PYTHON%" (
    where py >nul 2>nul
    if errorlevel 1 (
        echo Python Launcher was not found. Install Python 3.11 and try again.
        goto failed
    )
    echo Creating Python 3.11 virtual environment...
    py -3.11 -m venv .venv
    if errorlevel 1 (
        echo Could not create the environment. Confirm Python 3.11 is installed.
        goto failed
    )
)

"%PYTHON%" -c "import streamlit, pyarrow, streamlit_webrtc, mediapipe, cv2, av, pandas, groq, gtts, dotenv" >nul 2>nul
if errorlevel 1 (
    echo Installing application dependencies...
    "%PYTHON%" -m pip install --upgrade pip
    if errorlevel 1 goto failed
    "%PYTHON%" -m pip install -r requirements.txt
    if errorlevel 1 goto failed
)

if not exist ".env" (
    if exist ".env.example" (
        copy ".env.example" ".env" >nul
        echo Created .env. Add your Groq API key to enable AI coaching.
    )
)

echo Starting AI Gym Coach...
"%PYTHON%" -m streamlit run main.py
if errorlevel 1 goto failed
exit /b 0

:failed
echo.
echo Startup failed. Read the error above, then try again.
pause
exit /b 1
