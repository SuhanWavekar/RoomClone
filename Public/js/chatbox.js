const chatInput = document.getElementById("chat-input");
const sendBtn = document.getElementById("send-btn");
const chatBox = document.getElementById("chat-box");

function sendMessage() {
  const message = chatInput.value.trim();
  if (!message) return;

  const roomId = window.location.pathname.split("/").pop(); // Get room from URL
  window.socket.emit("chat-message", { roomId, message });

  chatInput.value = ""; // Clear input
}

sendBtn.addEventListener("click", sendMessage);

chatInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    sendMessage();
  }
});

window.socket.on("chat-message", ({ sender, message }) => {
  const msgEl = document.createElement("div");
  msgEl.textContent = `${sender}: ${message}`;
  chatBox.appendChild(msgEl);
  chatBox.scrollTop = chatBox.scrollHeight;
});

document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement !== chatInput) {
    e.preventDefault();
    chatInput.focus();
  }
});
