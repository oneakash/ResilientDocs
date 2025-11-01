import * as Y from "yjs";

export interface DocumentSnapshot {
  content: string;
  state: Uint8Array;
  timestamp: number;
  version: number;
}

export class DocumentCRDT {
  private ydoc: Y.Doc;
  private ytext: Y.Text;
  private changeCallbacks: ((delta: Uint8Array) => void)[] = [];

  constructor(public readonly documentId: string) {
    this.ydoc = new Y.Doc();
    this.ytext = this.ydoc.getText("content");

    // Listen for changes to generate deltas
    this.ydoc.on("update", (update: Uint8Array) => {
      this.changeCallbacks.forEach((callback) => callback(update));
    });
  }

  // Core editing operations with performance tracking
  insert(index: number, text: string): void {
    const start = performance.now();
    this.ydoc.transact(() => {
      this.ytext.insert(index, text);
    });
    const latency = performance.now() - start;
    if (latency > 200) {
      console.warn(`Insert latency exceeded 200ms: ${latency}ms`);
    }
  }

  delete(index: number, length: number): void {
    this.ydoc.transact(() => {
      this.ytext.delete(index, length);
    });
  }

  // Get current document state
  getContent(): string {
    return this.ytext.toString();
  }

  getLength(): number {
    return this.ytext.length;
  }

  // Sync operations
  getStateVector(): Uint8Array {
    return Y.encodeStateVector(this.ydoc);
  }

  getUpdateSince(stateVector: Uint8Array): Uint8Array {
    return Y.encodeStateAsUpdate(this.ydoc, stateVector);
  }

  applyUpdate(update: Uint8Array): void {
    Y.applyUpdate(this.ydoc, update);
  }

  // Snapshot creation
  createSnapshot(): DocumentSnapshot {
    return {
      content: this.getContent(),
      state: Y.encodeStateAsUpdate(this.ydoc),
      timestamp: Date.now(),
      version: this.ydoc.clientID,
    };
  }

  // Change subscription
  onUpdate(callback: (delta: Uint8Array) => void): () => void {
    this.changeCallbacks.push(callback);
    return () => {
      const index = this.changeCallbacks.indexOf(callback);
      if (index > -1) this.changeCallbacks.splice(index, 1);
    };
  }

  // Get underlying Yjs document for editor integration
  getYDoc(): Y.Doc {
    return this.ydoc;
  }

  destroy(): void {
    this.ydoc.destroy();
    this.changeCallbacks = [];
  }
}
