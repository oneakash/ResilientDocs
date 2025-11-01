export class VersionHistoryStore {
    constructor() {
        this.dbName = "ResilientDocsHistory";
        this.version = 1;
        this.db = null;
    }
    async init() {
        if (this.db)
            return;
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve();
            };
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                // Create version history store
                if (!db.objectStoreNames.contains("version_history")) {
                    const historyStore = db.createObjectStore("version_history", {
                        keyPath: "id",
                    });
                    historyStore.createIndex("documentId", "documentId", {
                        unique: false,
                    });
                    historyStore.createIndex("timestamp", "timestamp", { unique: false });
                    historyStore.createIndex("version", "version", { unique: false });
                }
            };
        });
    }
    async saveSnapshot(docId, snapshot) {
        await this.init();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(["version_history"], "readwrite");
            const store = transaction.objectStore("version_history");
            const timestamp = new Date();
            const versionData = {
                id: `${docId}-${timestamp.getTime()}`,
                documentId: docId,
                snapshot: Array.from(snapshot),
                timestamp: timestamp.toISOString(),
                version: Date.now(),
                created_at: timestamp.toISOString(),
            };
            const request = store.put(versionData);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                console.log(`📸 Version snapshot saved for ${docId}`);
                resolve();
            };
        });
    }
    async getHistoryAtTimestamp(docId, timestamp) {
        await this.init();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(["version_history"], "readonly");
            const store = transaction.objectStore("version_history");
            const index = store.index("documentId");
            const request = index.getAll(docId);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                const versions = request.result;
                if (versions.length === 0) {
                    resolve(null);
                    return;
                }
                // Find the version closest to (but not after) the requested timestamp
                const targetTime = timestamp.getTime();
                const validVersions = versions
                    .filter((v) => new Date(v.timestamp).getTime() <= targetTime)
                    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
                if (validVersions.length === 0) {
                    resolve(null);
                    return;
                }
                const closestVersion = validVersions[0];
                resolve({
                    content: "", // Would need to decode from state
                    state: new Uint8Array(closestVersion.snapshot),
                    timestamp: new Date(closestVersion.timestamp),
                    version: closestVersion.version,
                });
            };
        });
    }
    async getAllVersions(docId) {
        await this.init();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(["version_history"], "readonly");
            const store = transaction.objectStore("version_history");
            const index = store.index("documentId");
            const request = index.getAll(docId);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                const versions = request.result
                    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                    .map((v) => ({
                    content: "",
                    state: new Uint8Array(v.snapshot),
                    timestamp: new Date(v.timestamp),
                    version: v.version,
                }));
                resolve(versions);
            };
        });
    }
    async deleteOldVersions(docId, keepCount = 10) {
        await this.init();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(["version_history"], "readwrite");
            const store = transaction.objectStore("version_history");
            const index = store.index("documentId");
            const request = index.getAll(docId);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                const versions = request.result.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
                // Delete versions beyond keepCount
                const versionsToDelete = versions.slice(keepCount);
                let deletedCount = 0;
                versionsToDelete.forEach((version) => {
                    const deleteRequest = store.delete(version.id);
                    deleteRequest.onsuccess = () => {
                        deletedCount++;
                        if (deletedCount === versionsToDelete.length) {
                            console.log(`🗑️ Deleted ${deletedCount} old versions for ${docId}`);
                            resolve();
                        }
                    };
                });
                if (versionsToDelete.length === 0) {
                    resolve();
                }
            };
        });
    }
}
//# sourceMappingURL=VersionHistory.js.map