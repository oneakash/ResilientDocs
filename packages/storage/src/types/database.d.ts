export interface Database {
    public: {
        Tables: {
            documents: {
                Row: {
                    id: string;
                    state: number[];
                    last_modified: string;
                    created_at?: string;
                };
                Insert: {
                    id: string;
                    state: number[];
                    last_modified: string;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    state?: number[];
                    last_modified?: string;
                };
            };
        };
        Views: {
            [_ in never]: never;
        };
        Functions: {
            [_ in never]: never;
        };
        Enums: {
            [_ in never]: never;
        };
        CompositeTypes: {
            [_ in never]: never;
        };
    };
}
//# sourceMappingURL=database.d.ts.map