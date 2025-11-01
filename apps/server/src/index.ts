import { WebSocketServer } from "ws";
import { setupWSConnection } from "y-websocket/bin/utils";

const PORT = 1234;
const wss = new WebSocketServer({ port: PORT });

console.log(
  `🚀 ResilientDocs WebSocket server running on ws://localhost:${PORT}`
);

wss.on("connection", (ws, req) => {
  const url = new URL(req.url || "", `http://localhost:${PORT}`);
  const documentId = url.pathname.slice(1); // Remove leading '/'

  console.log(`📡 New connection for document: ${documentId}`);

  setupWSConnection(ws, req, {
    docName: documentId || "demo-document",
    gc: true, // Enable garbage collection
  });

  ws.on("close", () => {
    console.log(`🔌 Connection closed for document: ${documentId}`);
  });

  ws.on("error", (error) => {
    console.error(`❌ WebSocket error for document ${documentId}:`, error);
  });
});

wss.on("error", (error) => {
  console.error("❌ WebSocket server error:", error);
});

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("\n🛑 Shutting down WebSocket server...");
  wss.close(() => {
    console.log("✅ WebSocket server closed");
    process.exit(0);
  });
});
