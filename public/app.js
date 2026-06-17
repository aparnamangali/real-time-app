const socket = io();
const myVideo = document.getElementById("myVideo");
const userVideo = document.getElementById("userVideo");

let peer;
let myStream;

navigator.mediaDevices.getUserMedia({
  video: true,
  audio: true
}).then(stream => {
  myStream = stream;
  myVideo.srcObject = stream;

  socket.emit("join-room", "room1");

  createPeer();

  socket.on("offer", async (offer) => {
    await peer.setRemoteDescription(offer);

    const answer = await peer.createAnswer();
    await peer.setLocalDescription(answer);

    socket.emit("answer", answer);
  });

  socket.on("answer", async (answer) => {
    await peer.setRemoteDescription(answer);
  });

  socket.on("ice-candidate", async (candidate) => {
    await peer.addIceCandidate(candidate);
  });
});

function createPeer() {
  peer = new RTCPeerConnection({
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
  });

  myStream.getTracks().forEach(track => {
    peer.addTrack(track, myStream);
  });

  peer.ontrack = e => {
    userVideo.srcObject = e.streams[0];
  };

  peer.onicecandidate = e => {
    if (e.candidate) {
      socket.emit("ice-candidate", e.candidate);
    }
  };

  createOffer();
}

async function createOffer() {
  const offer = await peer.createOffer();
  await peer.setLocalDescription(offer);
  socket.emit("offer", offer);
}