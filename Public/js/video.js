const videoGrid = document.getElementById('video-grid');
const myVideo = document.createElement('video');
myVideo.muted = true;

navigator.mediaDevices.getUserMedia({
  video: true,
  audio: true
}).then(stream => {
  addVideoStream(myVideo, stream);

  const peer = new Peer(undefined, {
    host: '/',
    port: '3000',
    path: '/peerjs'
  });

  peer.on('open', id => {
    const roomId = window.location.pathname.split('/').pop();
    socket.emit('join-room', roomId, id);
  });

  socket.on('user-connected', userId => {
    const call = peer.call(userId, stream);
    const video = document.createElement('video');
    call.on('stream', userVideoStream => {
      addVideoStream(video, userVideoStream);
    });
  });

  peer.on('call', call => {
    call.answer(stream);
    const video = document.createElement('video');
    call.on('stream', userVideoStream => {
      addVideoStream(video, userVideoStream);
    });
  });

  socket.on('user-disconnected', userId => {
    // Optional: Remove user's video
  });
});

function addVideoStream(video, stream) {
  video.srcObject = stream;
  video.addEventListener('loadedmetadata', () => {
    video.play();
  });
  video.classList.add('video-box');
  videoGrid.appendChild(video);
}
