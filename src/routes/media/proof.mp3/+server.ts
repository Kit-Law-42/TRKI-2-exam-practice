import type { RequestHandler } from './$types';

const objectKey = 'proof/nonmusical.mp3';

function byteRange(header: string | null, size: number) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header?.trim() ?? '');
  if (!match) return null;

  const [, first, last] = match;
  const length = BigInt(size);
  if (!first) {
    if (!last) return null;
    const suffix = BigInt(last);
    if (suffix === 0n || length === 0n) return 'unsatisfiable';
    const start = suffix >= length ? 0n : length - suffix;
    return { start: Number(start), end: size - 1 };
  }

  const start = BigInt(first);
  const end = last ? BigInt(last) : length - 1n;
  if (last && end < start) return null;
  if (start >= length) return 'unsatisfiable';
  return { start: Number(start), end: Number(end >= length ? length - 1n : end) };
}

const serve: RequestHandler = async ({ request, locals }) => {
  const { MEDIA } = locals.principal;
  const object = await MEDIA.head(objectKey);
  if (!object) return new Response(null, { status: 404 });

  const headers = new Headers({
    'accept-ranges': 'bytes',
    'content-type': 'audio/mpeg',
    etag: object.httpEtag
  });
  const ifRange = request.headers.get('if-range');
  const range = request.method === 'GET' && (!ifRange || ifRange === object.httpEtag)
    ? byteRange(request.headers.get('range'), object.size)
    : null;

  if (range === 'unsatisfiable') {
    return new Response(null, {
      status: 416,
      headers: { 'accept-ranges': 'bytes', 'content-range': `bytes */${object.size}` }
    });
  }

  const length = range ? range.end - range.start + 1 : object.size;
  headers.set('content-length', String(length));
  if (range) headers.set('content-range', `bytes ${range.start}-${range.end}/${object.size}`);
  if (request.method === 'HEAD') return new Response(null, { headers });

  const media = await MEDIA.get(objectKey, {
    onlyIf: { etagMatches: object.etag },
    ...(range && { range: { offset: range.start, length } })
  });
  if (!media || !('body' in media)) return new Response(null, { status: 503 });
  return new Response(media.body, { status: range ? 206 : 200, headers });
};

export const GET = serve;
export const HEAD = serve;
