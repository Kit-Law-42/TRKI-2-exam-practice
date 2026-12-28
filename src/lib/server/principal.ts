import { AsyncLocalStorage } from 'node:async_hooks';

export interface Principal {
  learnerId: 'owner';
  DB: D1Database;
  MEDIA: R2Bucket;
}

// Vite and Wrangler build separate modules that run in the same Worker isolate.
// The shared storage only grants access within the verified request's async scope.
const storage = Symbol.for('trki.verified-principal');
const isolate = globalThis as typeof globalThis & { [storage]?: AsyncLocalStorage<Principal> };
export const principal = isolate[storage] ??= new AsyncLocalStorage<Principal>();
