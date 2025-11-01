import { createClient } from "@supabase/supabase-js";
export class SupabaseDocumentSync {
    constructor(supabaseUrl, supabaseKey) {
        this.supabase = createClient(supabaseUrl, supabaseKey);
    }
    async syncDocument(docId, state) {
        const { error } = await this.supabase.from("documents").upsert({
            id: docId,
            state: Array.from(state),
            last_modified: new Date().toISOString(),
        });
        if (error)
            throw error;
        console.log(`✅ Document ${docId} synced to Supabase`);
    }
    async loadDocument(docId) {
        const { data, error } = await this.supabase
            .from("documents")
            .select("state")
            .eq("id", docId)
            .single();
        if (error || !data)
            return null;
        // Type assertion to access state property
        const row = data;
        return new Uint8Array(row.state);
    }
    subscribeToChanges(docId, callback) {
        return this.supabase
            .channel(`document-${docId}`)
            .on("postgres_changes", {
            event: "*",
            schema: "public",
            table: "documents",
            filter: `id=eq.${docId}`,
        }, (payload) => {
            if (payload.new &&
                typeof payload.new === "object" &&
                "state" in payload.new) {
                const newRow = payload.new;
                if (newRow.state) {
                    callback(new Uint8Array(newRow.state));
                }
            }
        })
            .subscribe();
    }
    async testConnection() {
        try {
            const { error } = await this.supabase
                .from("documents")
                .select("count")
                .limit(1);
            return !error;
        }
        catch {
            return false;
        }
    }
}
//# sourceMappingURL=SupabaseSync.js.map