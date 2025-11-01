// Simple WebSocket server simulation for development
// In production, run this as a separate Node.js server

import { WebsocketProvider } from "y-websocket";
import * as Y from "yjs";

export class CollaborationProvider {
  private provider: WebsocketProvider | null = null;
  public readonly documentId: string;
  public readonly ydoc: Y.Doc;
  private onConnectionChange?: (connected: boolean) => void;

  constructor(
    documentId: string,
    ydoc: Y.Doc,
    onConnectionChange?: (connected: boolean) => void
  ) {
    this.documentId = documentId;
    this.ydoc = ydoc;
    this.onConnectionChange = onConnectionChange;
  }

  connect(): void {
    try {
      console.log("🔌 Connecting to collaboration server...");

      // Use local WebSocket server
      const websocketUrl = "ws://localhost:1234";

      this.provider = new WebsocketProvider(
        websocketUrl,
        this.documentId,
        this.ydoc
      );

      // Fix: Remove object destructuring to avoid erasableSyntaxOnly error
      this.provider.on("status", (event: any) => {
        const connected = event.status === "connected";
        console.log(`📡 WebSocket status: ${event.status}`);
        this.onConnectionChange?.(connected);
      });

      this.provider.on("sync", (isSynced: boolean) => {
        console.log(
          `🔄 Document sync status: ${isSynced ? "synced" : "syncing"}`
        );
      });

      // Additional event listeners for better connection tracking
      this.provider.on("connection-close", () => {
        console.log("📡 WebSocket connection closed");
        this.onConnectionChange?.(false);
      });

      this.provider.on("connection-error", () => {
        console.warn("❌ WebSocket connection error");
        this.onConnectionChange?.(false);
      });
    } catch (error) {
      console.warn("⚠️ WebSocket server not available, working offline");
      this.onConnectionChange?.(false);
    }
  }

  disconnect(): void {
    if (this.provider) {
      console.log("📡 Disconnecting from collaboration server...");
      this.provider.destroy();
      this.provider = null;
      this.onConnectionChange?.(false);
    }
  }

  isConnected(): boolean {
    return this.provider?.wsconnected ?? false;
  }

  getAwarenessStates(): Map<number, any> {
    return this.provider?.awareness?.getStates() ?? new Map();
  }

  setAwarenessField(field: string, value: any): void {
    this.provider?.awareness?.setLocalStateField(field, value);
  }

  // Additional helper method for awareness change events
  onAwarenessChange(callback: (states: Map<number, any>) => void): () => void {
    if (!this.provider?.awareness) {
      return () => {}; // Return empty cleanup function
    }

    const handler = () => {
      callback(this.getAwarenessStates());
    };

    this.provider.awareness.on("change", handler);

    // Return cleanup function
    return () => {
      this.provider?.awareness?.off("change", handler);
    };
  }
}
