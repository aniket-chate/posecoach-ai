# ai-gym-coach

## Setup

Use Python 3.11 because the pinned MediaPipe packages provide Windows wheels for Python 3.11. The app has an automatic Windows setup and launch script: double-click `Main App\Run App.bat`. It creates the virtual environment if needed, installs missing dependencies, and starts the app with Streamlit.

To set up or run it manually:

```powershell
cd "D:\Downloads\ai-gym-coach-main\ai-gym-coach-main\Main App"
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

Copy `.env.example` to `.env`, then add your Groq API key:

```env
GROQ_API_KEY=your_groq_api_key_here
```

## Run

```powershell
cd "D:\Downloads\ai-gym-coach-main\ai-gym-coach-main\Main App"
.\.venv\Scripts\python.exe -m streamlit run main.py
```

Do not run `python main.py` directly. Streamlit apps must be launched with `python -m streamlit run main.py`.