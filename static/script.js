const socket = io();

const messagesEl = document.getElementById("messages");
const usernameInput = document.getElementById("username-input");
const messageInput = document.getElementById("message-input");
const sendBtn = document.getElementById("send-btn");
const onlineStatusEl = document.getElementById("online-status");
const typingIndicatorEl = document.getElementById("typing-indicator");
const themeToggleBtn = document.getElementById("theme-toggle");

let mySid = null;
let joined = false;
let typingTimer = null;
const userColors = {};

// ---------------------------
// Helper functions
// ---------------------------
function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function scrollToBottom() {
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function randomColorFromName(name) {
  // Same user -> same color, using deterministic hash.
  if (userColors[name]) return userColors[name];
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  const color = `hsl(${hue} 65% 55%)`;
  userColors[name] = color;
  return color;
}

function addSystemMessage(text, timestamp) {
  const row = document.createElement("div");
  row.className = "message-row system";

  row.innerHTML = `
    <div class="bubble">
      <p class="message-text">${escapeHtml(text)} • ${escapeHtml(timestamp)}</p>
    </div>
  `;
  messagesEl.appendChild(row);
  scrollToBottom();
}

function addChatMessage({ username, message, timestamp, sid }) {
  const isSelf = mySid && sid === mySid;
  const row = document.createElement("div");
  row.className = `message-row ${isSelf ? "self" : "other"}`;

  const color = randomColorFromName(username);

  row.innerHTML = `
    <div class="bubble">
      <div class="message-meta">
        <span class="username">
          <span class="avatar-dot" style="background:${color}"></span>
          ${escapeHtml(username)}
        </span>
        <span class="timestamp">${escapeHtml(timestamp)}</span>
      </div>
      <p class="message-text">${escapeHtml(message)}</p>
    </div>
  `;

  messagesEl.appendChild(row);
  scrollToBottom();
}

function sendMessage() {
  const username = usernameInput.value.trim();
  const message = messageInput.value.trim();

  if (!username) {
    alert("Please enter your username first.");
    usernameInput.focus();
    return;
  }

  // User joins the chat only once (on first message attempt).
  if (!joined) {
    socket.emit("join", { username });
    joined = true;
    usernameInput.disabled = true;
  }

  if (!message) {
    return;
  }

  socket.emit("send_message", { message });
  messageInput.value = "";
}

function emitTyping() {
  if (!joined) return;
  socket.emit("typing");
}

function applySavedTheme() {
  const savedTheme = localStorage.getItem("chat-theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    themeToggleBtn.textContent = "Light Mode";
  } else {
    document.body.classList.remove("dark");
    themeToggleBtn.textContent = "Dark Mode";
  }
}

// ---------------------------
// Socket events
// ---------------------------
socket.on("connect", () => {
  mySid = socket.id;
});

socket.on("receive_message", (data) => {
  addChatMessage(data);
});

socket.on("system_message", (data) => {
  addSystemMessage(data.text, data.timestamp);
});

socket.on("online_count", (data) => {
  onlineStatusEl.textContent = `Online: ${data.count}`;
});

socket.on("error_message", (data) => {
  alert(data.message);
});

socket.on("user_typing", (data) => {
  typingIndicatorEl.textContent = `${data.username} is typing...`;

  clearTimeout(typingTimer);
  typingTimer = setTimeout(() => {
    typingIndicatorEl.textContent = "";
  }, 1200);
});

// ---------------------------
// UI events
// ---------------------------
sendBtn.addEventListener("click", sendMessage);

messageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    sendMessage();
    return;
  }
  emitTyping();
});

messageInput.addEventListener("input", emitTyping);

usernameInput.addEventListener("keydown", (event) => {
  // If username field has focus, Enter moves focus to message input.
  if (event.key === "Enter") {
    event.preventDefault();
    messageInput.focus();
  }
});

themeToggleBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const darkEnabled = document.body.classList.contains("dark");
  localStorage.setItem("chat-theme", darkEnabled ? "dark" : "light");
  themeToggleBtn.textContent = darkEnabled ? "Light Mode" : "Dark Mode";
});

applySavedTheme();
