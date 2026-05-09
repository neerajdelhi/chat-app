import os
from datetime import datetime

from flask import Flask, render_template, request
from flask_socketio import SocketIO, emit


app = Flask(__name__)
# Secret key is used by Flask for sessions and security features.
app.config["SECRET_KEY"] = "replace-this-with-a-strong-secret-in-production"

# async_mode="threading" keeps setup simple for beginners.
# cors_allowed_origins="*" allows local testing from any origin.
socketio = SocketIO(app, cors_allowed_origins="*", async_mode="threading")

# In-memory dictionary to track connected users.
# Key: Socket ID, Value: username
connected_users = {}


def now_time():
    """Return current time in 12-hour format, e.g. 05:40 PM."""
    return datetime.now().strftime("%I:%M %p")


@app.route("/")
def index():
    """Serve the main chat page."""
    return render_template("index.html")


@socketio.on("join")
def handle_join(data):
    """
    Runs when a client sends a 'join' event.
    Saves username and notifies everyone in chat.
    """
    username = (data.get("username") or "").strip()
    if not username:
        # Send a private error only to this user.
        emit("error_message", {"message": "Username is required."})
        return

    connected_users[request.sid] = username

    # Send updated online count to all users.
    emit("online_count", {"count": len(connected_users)}, broadcast=True)

    # Broadcast a system notification that this user joined.
    emit(
        "system_message",
        {
            "text": f"{username} joined the chat",
            "timestamp": now_time(),
            "type": "join",
        },
        broadcast=True,
    )


@socketio.on("send_message")
def handle_send_message(data):
    """
    Runs when a user sends a chat message.
    Broadcasts message to all connected clients.
    """
    message = (data.get("message") or "").strip()
    username = connected_users.get(request.sid, "Anonymous")

    # Prevent empty messages from being broadcast.
    if not message:
        emit("error_message", {"message": "Message cannot be empty."})
        return

    emit(
        "receive_message",
        {
            "username": username,
            "message": message,
            "timestamp": now_time(),
            "sid": request.sid,  # Allows frontend to style self vs others.
        },
        broadcast=True,
    )


@socketio.on("typing")
def handle_typing():
    """
    Runs when a user is typing.
    Broadcast typing status to everyone except sender.
    """
    username = connected_users.get(request.sid, "")
    if not username:
        return

    emit(
        "user_typing",
        {"username": username},
        broadcast=True,
        include_self=False,
    )


@socketio.on("disconnect")
def handle_disconnect():
    """
    Runs automatically when a user disconnects.
    Removes user and broadcasts leave notification.
    """
    username = connected_users.pop(request.sid, None)
    if not username:
        return

    emit("online_count", {"count": len(connected_users)}, broadcast=True)
    emit(
        "system_message",
        {
            "text": f"{username} left the chat",
            "timestamp": now_time(),
            "type": "leave",
        },
        broadcast=True,
    )


if __name__ == "__main__":
    # debug=True is helpful for local learning/development.
    # Use debug=False in production.
    port = int(os.getenv("PORT", "5001"))

    # Newer Flask-SocketIO versions require this flag for Werkzeug in local dev.
    socketio.run(
        app,
        host="0.0.0.0",
        port=port,
        debug=True,
        allow_unsafe_werkzeug=True,
    )
