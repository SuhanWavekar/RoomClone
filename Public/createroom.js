// CREATE ROOM FUNCTIONALITY
document.getElementById('createBtn').addEventListener('click', () => {
  // Send a POST request to backend to create a room
  fetch('/createroom', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({}) // We're not sending any data yet
  })
    .then(res => res.json()) // Convert the response to JS object
    .then(data => {
      // Redirect user to the new room page
      window.location.href = `/room/${data.roomId}`;
    });
});

// JOIN ROOM FUNCTIONALITY
document.getElementById('joinBtn').addEventListener('click', () => {
  const roomId = document.getElementById('roomInput').value.trim();

  if (roomId) {
    // Navigate to the room the user typed
    window.location.href = `/room/${roomId}`;
  } else {
    alert('Please enter a Room ID to join.');
  }
});
