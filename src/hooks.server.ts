import type { Handle, HandleServerError } from '@sveltejs/kit/hooks';
import { principal } from '#lib/server/principal';

export const handle: Handle = async ({ event, resolve }) => {
  const verified = principal.getStore();
  if (!verified) {
    return new Response(null, { status: 403, headers: { 'cache-control': 'no-store' } });
  }

  event.locals.principal = verified;
  const response = await resolve(event);
  const privateResponse = new Response(response.body, response);
  privateResponse.headers.set('cache-control', 'no-store');
  return privateResponse;
};

export const handleError: HandleServerError = () => ({ message: '暫時未能處理要求。' });
