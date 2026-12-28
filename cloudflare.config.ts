// Build metadata for the adapter. The loopback harness runs the wrapper via wrangler.jsonc.
export default {
  worker: {
    name: 'trki-local-foundation',
    compatibilityDate: '2026-12-28',
    assets: { notFoundHandling: 'none', runWorkerFirst: true }
  }
};
