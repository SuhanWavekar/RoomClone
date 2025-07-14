// timer.js (client-side)


const roomId = window.location.pathname.split('/').pop();
socket.emit('join-room', roomId);

window.openTimerPopup = openTimerPopup;
window.closeTimerPopup = closeTimerPopup;
window.startTimerSequence = startTimerSequence;

function openTimerPopup() {
  document.getElementById("timer-popup").classList.remove("hidden");
}

function closeTimerPopup() {
  document.getElementById("timer-popup").classList.add("hidden");
}

function startTimerSequence() {
  const study = parseInt(document.getElementById("study-time").value) * 60;
  const breakTime = parseInt(document.getElementById("break-time").value) * 60;
  const loop = document.getElementById("loop-toggle").checked;
  closeTimerPopup();

  socket.emit('start-timer', {
    roomId,
    studyDuration: study,
    breakDuration: breakTime,
    loop
  });
}

function updateDisplay(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
  const secs = (seconds % 60).toString().padStart(2, '0');
  document.getElementById("countdown-display").textContent = `${minutes}:${secs}`;
}

const alarmSound = document.getElementById("alarm-sound");

socket.on('timer-update', ({ mode, time }) => {
  updateDisplay(time);
  document.getElementById("timer").style.backgroundColor = mode === 'study' ? '#1f8a70' : '#ff9f1c';
});

socket.on('timer-end', (mode) => {
  alarmSound.play();
  if (mode === 'study') {
    alert("⏱️ Study time is over! Break begins.");
  } else {
    alert("☕ Break is over! Back to study.");
  }
});

socket.on('timer-reset', () => {
  updateDisplay(0);
});
