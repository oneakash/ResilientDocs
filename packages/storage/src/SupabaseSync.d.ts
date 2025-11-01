export declare class SupabaseDocumentSync {
    private supabase;
    constructor(supabaseUrl: string, supabaseKey: string);
    syncDocument(docId: string, state: Uint8Array): Promise<void>;
    loadDocument(docId: string): Promise<Uint8Array | null>;
    subscribeToChanges(docId: string, callback: (state: Uint8Array) => void): import("@supabase/supabase-js").RealtimeChannel;
    testConnection(): Promise<boolean>;
}
//# sourceMappingURL=SupabaseSync.d.ts.map