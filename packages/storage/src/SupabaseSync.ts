import { createClient, SupabaseClient } from "@supabase/supabase-js";

// Temporary type definitions
interface DocumentRow {
  id: string;
  state: number[];
  last_modified: string;
  created_at?: string;
}

export class SupabaseDocumentSync {
  private supabase: SupabaseClient;

  constructor(supabaseUrl: string, supabaseKey: string) {
    this.supabase = createClient(supabaseUrl, supabaseKey);
  }

  async syncDocument(docId: string, state: Uint8Array): Promise<void> {
    const { error } = await this.supabase.from("documents").upsert({
      id: docId,
      state: Array.from(state),
      last_modified: new Date().toISOString(),
    } as any);

    if (error) throw error;
    console.log(`✅ Document ${docId} synced to Supabase`);
  }

  async loadDocument(docId: string): Promise<Uint8Array | null> {
    const { data, error } = await this.supabase
      .from("documents")
      .select("state")
      .eq("id", docId)
      .single();

    if (error || !data) return null;

    // Type assertion to access state property
    const row = data as DocumentRow;
    return new Uint8Array(row.state);
  }

  subscribeToChanges(docId: string, callback: (state: Uint8Array) => void) {
    return this.supabase
      .channel(`document-${docId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "documents",
          filter: `id=eq.${docId}`,
        },
        (payload) => {
          if (
            payload.new &&
            typeof payload.new === "object" &&
            "state" in payload.new
          ) {
            const newRow = payload.new as DocumentRow;
            if (newRow.state) {
              callback(new Uint8Array(newRow.state));
            }
          }
        }
      )
      .subscribe();
  }

  async testConnection(): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from("documents")
        .select("count")
        .limit(1);

      return !error;
    } catch {
      return false;
    }
  }
}
