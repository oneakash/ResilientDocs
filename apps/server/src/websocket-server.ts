// apps/server/src/websocket-server.ts
import { WebSocket } from "ws";
import * as Y from "yjs";

export class ResilientSyncServer {
  private documents = new Map<string, Y.Doc>();
  private connections = new Map<string, Set<WebSocket>>();

  handleClientConnection(ws: WebSocket, documentId: string) {
    console.log(`📡 Client connected to document: ${documentId}`);

    // Get or create document
    if (!this.documents.has(documentId)) {
      this.documents.set(documentId, new Y.Doc());
    }

    // Track connections per document
    if (!this.connections.has(documentId)) {
      this.connections.set(documentId, new Set());
    }

    const docConnections = this.connections.get(documentId)!;
    docConnections.add(ws);

    // Fair usage enforcement (5 devices per account)
    if (docConnections.size > 5) {
      console.warn(
        `⚠️ Too many connections for document ${documentId}: ${docConnections.size}`
      );
      // Could implement device limit here
    }

    const doc = this.documents.get(documentId)!;

    // Handle incoming messages
    ws.on("message", (data) => {
      try {
        const update = new Uint8Array(data as ArrayBuffer);

        // Apply update to document
        Y.applyUpdate(doc, update);

        // Broadcast to other clients (delta compression)
        this.broadcastUpdate(documentId, update, ws);
      } catch (error) {
        console.error(`❌ Error processing message for ${documentId}:`, error);
      }
    });

    // Handle disconnection
    ws.on("close", () => {
      console.log(`🔌 Client disconnected from document: ${documentId}`);
      docConnections.delete(ws);

      if (docConnections.size === 0) {
        // Cleanup empty document after timeout
        setTimeout(() => {
          if (docConnections.size === 0) {
            console.log(`🗑️ Cleaning up empty document: ${documentId}`);
            this.documents.delete(documentId);
            this.connections.delete(documentId);
          }
        }, 30000); // 30 second cleanup delay
      }
    });

    // Send current document state to new client
    const state = Y.encodeStateAsUpdate(doc);
    if (state.length > 0) {
      ws.send(state);
    }
  }

  private broadcastUpdate(
    documentId: string,
    update: Uint8Array,
    sender: WebSocket
  ) {
    const connections = this.connections.get(documentId);
    if (!connections) return;

    // Broadcast to all clients except sender
    connections.forEach((ws) => {
      if (ws !== sender && ws.readyState === WebSocket.OPEN) {
        try {
          // Delta compression - only send differences
          ws.send(update);
        } catch (error) {
          console.error(`❌ Error broadcasting to client:`, error);
          connections.delete(ws);
        }
      }
    });

    console.log(
      `📤 Broadcasted update to ${
        connections.size - 1
      } clients for document: ${documentId}`
    );
  }

  getDocumentStats() {
    return {
      totalDocuments: this.documents.size,
      totalConnections: Array.from(this.connections.values()).reduce(
        (sum, conns) => sum + conns.size,
        0
      ),
      documents: Array.from(this.documents.keys()),
    };
  }
}
