// TCP Chat Server
//
// This server routes messages between clients
import net from "node:net";

const clients: net.Socket[] = [];
const server = net.createServer();

server.on("connection", (socket) => {
  console.log("New client connected");
  clients.push(socket);

  socket.on("data", (message) => {
    console.log(
      `relaying new message to ${clients.length} clients: ${message}`,
    );

    clients.forEach((client) => {
      client.write(message);
    });
  });
});

server.listen(8080, "localhost");

console.log("TCP Chat Server is running");
