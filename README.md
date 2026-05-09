# Realtime Chat App (Flask + Socket.IO)

A simple beginner-friendly realtime web chat app built with **Python Flask** and **Flask-SocketIO**.

## Features

- Realtime messaging for multiple users
- Join/leave notifications
- Online user count
- Timestamps on messages
- Typing indicator
- Dark mode toggle
- Different style for your messages vs others
- Responsive mobile-friendly layout

## Project Structure

```text
chat-app/
│
├── app.py
├── requirements.txt
│
├── templates/
│   └── index.html
│
└── static/
    ├── style.css
    └── script.js
```

## Requirements

- Python 3.9+
- pip

## Installation

Run these commands from the `chat-app` folder:

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

If you do not want a virtual environment, install directly:

```bash
python3 -m pip install -r requirements.txt
```

## Run

```bash
python3 app.py
```

Then open:

- http://127.0.0.1:5000

If port 5000 is already in use, run on another port:

```bash
PORT=5050 python3 app.py
```

Then open:

- http://127.0.0.1:5050

## How to Use

1. Open the app in multiple browser tabs/windows.
2. Enter a username.
3. Type a message and press **Enter** or click **Send**.
4. Chat in realtime.

## Troubleshooting

### ModuleNotFoundError: No module named 'flask'

Install dependencies:

```bash
python3 -m pip install -r requirements.txt
```

### Address already in use (Port 5000)

Use another port:

```bash
PORT=5050 python3 app.py
```

## Notes

- This project is for learning and local development.
- Connected users are stored in memory (no database).
- For production, add authentication, persistent storage, and proper deployment setup.
