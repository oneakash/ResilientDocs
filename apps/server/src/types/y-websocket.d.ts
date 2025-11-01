declare module 'y-websocket/bin/utils' {
  import { WebSocket } from 'ws';
  import { IncomingMessage } from 'http';
  import * as Y from 'yjs';
  
  interface WSConnectionOptions {
    docName?: string;
    gc?: boolean;
    gcFilter?: (item: any, clock: number) => boolean;
  }
  
  export function setupWSConnection(
    ws: WebSocket,
    req: IncomingMessage,
    options?: WSConnectionOptions
  ): void;
  
  export function docs(): Map<string, Y.Doc>;
}