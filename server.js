const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);

app.use(express.static("public"));

io.on("connection", socket => {
  socket.on("join-room", roomId => {
    socket.join(roomId);

    socket.on("offer", data => {
      socket.to(roomId).emit("offer", data);
    });

    socket.on("answer", data => {
      socket.to(roomId).emit("answer", data);
    });

    socket.on("ice-candidate", data => {
      socket.to(roomId).emit("ice-candidate", data);
    });
  });
});

http.listen(5000, () => {
  console.log("Server running on http://localhost:3000");
});