import * as Y from "yjs";
export class DocumentCRDT {
    constructor(documentId) {
        this.documentId = documentId;
        this.changeCallbacks = [];
        this.ydoc = new Y.Doc();
        this.ytext = this.ydoc.getText("content");
        // Listen for changes to generate deltas
        this.ydoc.on("update", (update) => {
            this.changeCallbacks.forEach((callback) => callback(update));
        });
    }
    // Core editing operations with performance tracking
    insert(index, text) {
        const start = performance.now();
        this.ydoc.transact(() => {
            this.ytext.insert(index, text);
        });
        const latency = performance.now() - start;
        if (latency > 200) {
            console.warn(`Insert latency exceeded 200ms: ${latency}ms`);
        }
    }
    delete(index, length) {
        this.ydoc.transact(() => {
            this.ytext.delete(index, length);
        });
    }
    // Get current document state
    getContent() {
        return this.ytext.toString();
    }
    getLength() {
        return this.ytext.length;
    }
    // Sync operations
    getStateVector() {
        return Y.encodeStateVector(this.ydoc);
    }
    getUpdateSince(stateVector) {
        return Y.encodeStateAsUpdate(this.ydoc, stateVector);
    }
    applyUpdate(update) {
        Y.applyUpdate(this.ydoc, update);
    }
    // Snapshot creation
    createSnapshot() {
        return {
            content: this.getContent(),
            state: Y.encodeStateAsUpdate(this.ydoc),
            timestamp: Date.now(),
            version: this.ydoc.clientID,
        };
    }
    // Change subscription
    onUpdate(callback) {
        this.changeCallbacks.push(callback);
        return () => {
            const index = this.changeCallbacks.indexOf(callback);
            if (index > -1)
                this.changeCallbacks.splice(index, 1);
        };
    }
    // Get underlying Yjs document for editor integration
    getYDoc() {
        return this.ydoc;
    }
    destroy() {
        this.ydoc.destroy();
        this.changeCallbacks = [];
    }
}
//# sourceMappingURL=DocumentCRDT.js.map