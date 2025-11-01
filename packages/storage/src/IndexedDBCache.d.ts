export declare class OfflineDocumentCache {
    private dbName;
    private version;
    private db;
    init(): Promise<void>;
    storeDocument(docId: string, state: Uint8Array): Promise<void>;
    loadDocument(docId: string): Promise<Uint8Array | null>;
    storeSnapshot(docId: string, snapshot: Uint8Array, timestamp: Date): Promise<void>;
    getLatestSnapshot(docId: string): Promise<{
        snapshot: Uint8Array;
        timestamp: Date;
    } | null>;
    getAllDocuments(): Promise<string[]>;
    clearDocument(docId: string): Promise<void>;
    getStorageStats(): Promise<{
        documentsCount: number;
        snapshotsCount: number;
        totalSize: number;
    }>;
}
//# sourceMappingURL=IndexedDBCache.d.ts.map