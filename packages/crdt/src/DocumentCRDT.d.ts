import * as Y from "yjs";
export interface DocumentSnapshot {
    content: string;
    state: Uint8Array;
    timestamp: number;
    version: number;
}
export declare class DocumentCRDT {
    readonly documentId: string;
    private ydoc;
    private ytext;
    private changeCallbacks;
    constructor(documentId: string);
    insert(index: number, text: string): void;
    delete(index: number, length: number): void;
    getContent(): string;
    getLength(): number;
    getStateVector(): Uint8Array;
    getUpdateSince(stateVector: Uint8Array): Uint8Array;
    applyUpdate(update: Uint8Array): void;
    createSnapshot(): DocumentSnapshot;
    onUpdate(callback: (delta: Uint8Array) => void): () => void;
    getYDoc(): Y.Doc;
    destroy(): void;
}
//# sourceMappingURL=DocumentCRDT.d.ts.map