import React from "react";
import { CollaborativeEditor } from "./components/CollaborativeEditor";

function App() {
  const userId = `user-${Math.random().toString(36).substring(2, 8)}`;
  const documentId = "demo-document";

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f9fafb",
        padding: "0",
        margin: "0",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "2rem" }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <h1
            style={{
              fontSize: "2.5rem",
              fontWeight: "bold",
              color: "#111827",
              marginBottom: "0.5rem",
            }}
          >
            ResilientDocs
          </h1>
          <p
            style={{
              fontSize: "1.125rem",
              color: "#6b7280",
              marginBottom: "1rem",
            }}
          >
            Collaborative Document Editor for Unreliable Networks
          </p>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "1rem",
              fontSize: "0.875rem",
              color: "#9ca3af",
            }}
          >
            <span>✅ CRDT-based conflict resolution</span>
            <span>✅ Offline-first editing</span>
            <span>✅ Real-time collaboration</span>
          </div>
        </div>

        <CollaborativeEditor documentId={documentId} userId={userId} />
      </div>
    </div>
  );
}

export default App;
