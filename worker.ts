// The adapter emits this entry during the build. Wrangler bundles the wrapper and entry together.
import app from './.cloudflare/output/v1/workers/default/bundle/index.js';
import { verifyOwner, type AccessConfig } from './src/lib/server/access';
import { principal } from './src/lib/server/principal';

export interface Bindings extends AccessConfig {
  DB: D1Database;
  MEDIA: R2Bucket;
  ASSETS: Fetcher;
}

function privateResponse(response: Response) {
  const result = new Response(response.body, response);
  result.headers.set('cache-control', 'no-store');
  result.headers.set('x-content-type-options', 'nosniff');
  result.headers.set('x-robots-tag', 'noindex');
  result.headers.set('referrer-policy', 'same-origin');
  return result;
}

function deny(status: number) {
  return privateResponse(new Response(null, { status }));
}

export default {
  async fetch(request, env) {
    if (!env.APP_ORIGIN || new URL(request.url).origin !== env.APP_ORIGIN) return deny(403);

    const verifiedLearner = await verifyOwner(request, env);
    if (!verifiedLearner) return deny(403);

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      const fetchSite = request.headers.get('sec-fetch-site');
      if (request.headers.get('origin') !== env.APP_ORIGIN ||
          (fetchSite !== null && fetchSite !== 'same-origin')) return deny(403);
    }

    try {
      const upstream = new Request(request);
      upstream.headers.delete('cf-access-jwt-assertion');
      const { DB, MEDIA } = env;
      return await principal.run({ learnerId: verifiedLearner, DB, MEDIA },
        async () => privateResponse(await app.fetch(upstream, env)));
    } catch {
      return deny(500);
    }
  }
} satisfies ExportedHandler<Bindings>;
