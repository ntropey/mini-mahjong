// Type shim for the plain-JS service worker (public/sw.js). The worker itself is
// not typechecked; this file satisfies the tsconfig `include` entry.
declare const self: ServiceWorkerGlobalScope;
