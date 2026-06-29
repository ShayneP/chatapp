// TCP Chat Client
//
// Connects to your server and sends messages typed through stdin. Received messages are displayed in real-time.
import net from "node:net";
import readline from "node:readline";

const socket = new net.Socket();

socket.connect(8080, "localhost");

console.log("Connected to TCP Chat Server");

socket.on("data", (data) => {
  console.log(`New Message! ${data}`);
});

readline
  .createInterface({
    input: process.stdin,
    output: process.stdout,
  })
  .on("line", (input) => {
    socket.write(input);
  });
