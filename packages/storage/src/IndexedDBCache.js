// packages/storage/src/IndexedDBCache.ts
export class OfflineDocumentCache {
    constructor() {
        this.dbName = "ResilientDocs";
        this.version = 1;
        this.db = null;
    }
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve();
            };
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                // Create documents store
                if (!db.objectStoreNames.contains("documents")) {
                    const documentStore = db.createObjectStore("documents", {
                        keyPath: "id",
                    });
                    documentStore.createIndex("lastModified", "lastModified", {
                        unique: false,
                    });
                }
                // Create snapshots store
                if (!db.objectStoreNames.contains("snapshots")) {
                    const snapshotStore = db.createObjectStore("snapshots", {
                        keyPath: "id",
                    });
                    snapshotStore.createIndex("documentId", "documentId", {
                        unique: false,
                    });
                    snapshotStore.createIndex("timestamp", "timestamp", {
                        unique: false,
                    });
                }
            };
        });
    }
    async storeDocument(docId, state) {
        if (!this.db)
            await this.init();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(["documents"], "readwrite");
            const store = transaction.objectStore("documents");
            const document = {
                id: docId,
                state: Array.from(state), // Convert Uint8Array to regular array for storage
                lastModified: new Date().toISOString(),
                version: Date.now(),
            };
            const request = store.put(document);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                console.log(`💾 Document ${docId} stored offline`);
                resolve();
            };
        });
    }
    async loadDocument(docId) {
        if (!this.db)
            await this.init();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(["documents"], "readonly");
            const store = transaction.objectStore("documents");
            const request = store.get(docId);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                if (request.result) {
                    const state = new Uint8Array(request.result.state);
                    console.log(`📖 Document ${docId} loaded from offline cache`);
                    resolve(state);
                }
                else {
                    resolve(null);
                }
            };
        });
    }
    async storeSnapshot(docId, snapshot, timestamp) {
        if (!this.db)
            await this.init();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(["snapshots"], "readwrite");
            const store = transaction.objectStore("snapshots");
            const snapshotData = {
                id: `${docId}-${timestamp.getTime()}`,
                documentId: docId,
                snapshot: Array.from(snapshot),
                timestamp: timestamp.toISOString(),
                version: Date.now(),
            };
            const request = store.put(snapshotData);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                console.log(`📸 Snapshot for ${docId} stored offline`);
                resolve();
            };
        });
    }
    async getLatestSnapshot(docId) {
        if (!this.db)
            await this.init();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(["snapshots"], "readonly");
            const store = transaction.objectStore("snapshots");
            const index = store.index("documentId");
            const request = index.getAll(docId);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                const snapshots = request.result;
                if (snapshots.length === 0) {
                    resolve(null);
                    return;
                }
                // Get the most recent snapshot
                const latest = snapshots.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
                resolve({
                    snapshot: new Uint8Array(latest.snapshot),
                    timestamp: new Date(latest.timestamp),
                });
            };
        });
    }
    async getAllDocuments() {
        if (!this.db)
            await this.init();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(["documents"], "readonly");
            const store = transaction.objectStore("documents");
            const request = store.getAllKeys();
            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
        });
    }
    async clearDocument(docId) {
        if (!this.db)
            await this.init();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(["documents", "snapshots"], "readwrite");
            // Clear document
            const docStore = transaction.objectStore("documents");
            const docRequest = docStore.delete(docId);
            // Clear snapshots
            const snapshotStore = transaction.objectStore("snapshots");
            const snapshotIndex = snapshotStore.index("documentId");
            const snapshotRequest = snapshotIndex.openCursor(docId);
            snapshotRequest.onsuccess = (event) => {
                const cursor = event.target.result;
                if (cursor) {
                    cursor.delete();
                    cursor.continue();
                }
            };
            transaction.onerror = () => reject(transaction.error);
            transaction.oncomplete = () => {
                console.log(`🗑️ Document ${docId} cleared from offline cache`);
                resolve();
            };
        });
    }
    async getStorageStats() {
        if (!this.db)
            await this.init();
        const docs = await this.getAllDocuments();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(["snapshots"], "readonly");
            const store = transaction.objectStore("snapshots");
            const request = store.count();
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                // Rough size estimation (this would be more accurate with actual measurement)
                const estimatedSize = docs.length * 50000 + request.result * 25000; // rough bytes estimate
                resolve({
                    documentsCount: docs.length,
                    snapshotsCount: request.result,
                    totalSize: estimatedSize,
                });
            };
        });
    }
}
//# sourceMappingURL=IndexedDBCache.js.map