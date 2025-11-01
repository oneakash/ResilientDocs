export interface DocumentState {
    content: string;
    state: Uint8Array;
    timestamp: Date;
    version: number;
}
export declare class VersionHistoryStore {
    private dbName;
    private version;
    private db;
    private init;
    saveSnapshot(docId: string, snapshot: Uint8Array): Promise<void>;
    getHistoryAtTimestamp(docId: string, timestamp: Date): Promise<DocumentState | null>;
    getAllVersions(docId: string): Promise<DocumentState[]>;
    deleteOldVersions(docId: string, keepCount?: number): Promise<void>;
}
//# sourceMappingURL=VersionHistory.d.ts.map