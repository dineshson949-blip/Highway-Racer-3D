const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const PORT = process.env.PORT || 3000;

app.use(express.static("public"));
app.get("/health", (_req, res) => res.json({ ok: true }));

const players = new Map();

io.on("connection", (socket) => {
  const player = {
    id: socket.id,
    name: "Racer",
    x: 0,
    z: 0,
    lane: 1,
    color: ["#ff3b30", "#ffd60a", "#30d158", "#0a84ff", "#bf5af2"][Math.floor(Math.random() * 5)]
  };
  players.set(socket.id, player);
  socket.emit("welcome", { id: socket.id, players: [...players.values()] });
  socket.broadcast.emit("playerJoined", player);

  socket.on("setName", (name) => {
    const p = players.get(socket.id);
    if (!p) return;
    p.name = String(name || "Racer").replace(/[<>]/g, "").slice(0, 16) || "Racer";
    io.emit("playerMoved", p);
  });

  socket.on("move", (data) => {
    const p = players.get(socket.id);
    if (!p || !data) return;
    p.x = Math.max(-4, Math.min(4, Number(data.x) || 0));
    p.z = Math.max(-100000, Math.min(100000, Number(data.z) || 0));
    p.lane = Math.max(0, Math.min(2, Number(data.lane) || 0));
    io.emit("playerMoved", p);
  });

  socket.on("disconnect", () => {
    players.delete(socket.id);
    io.emit("playerLeft", socket.id);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Highway Racer running on port ${PORT}`);
});
