const tracks = new Set([
  'biologic-love.mp3',
  'microscopic-discovery.mp3',
  'immune-response.mp3',
  'microscopic-combat.mp3',
  'organic-defense.mp3',
  'pulse-of-the-frontier.mp3',
  'pulse-of-the-frontier-alt.mp3',
  'infeccao-severa.mp3',
  'microscopic-defenders.mp3',
  'shadow-protocol.mp3',
]);

export async function onRequestGet({ request, params, env, next }) {
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
  if (!range || !tracks.has(params.track)) return next();

  // Pages can return the full static file even when the browser requests a range.
  const asset = await env.ASSETS.fetch(request.url);
  if (!asset.ok) return asset;

  const ifRange = request.headers.get('If-Range');
  if (ifRange && ifRange !== asset.headers.get('ETag') && ifRange !== asset.headers.get('Last-Modified')) {
    return asset;
  }

  const bytes = new Uint8Array(await asset.arrayBuffer());
  const size = bytes.length;
  const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
  const end = range[1] && range[2] ? Math.min(size - 1, Number(range[2])) : size - 1;
  if (!Number.isSafeInteger(start) || start > end) {
    return new Response(null, { status:416, headers:{ 'Content-Range': 'bytes */' + size } });
  }

  const headers = new Headers(asset.headers);
  headers.delete('Content-Encoding');
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + size);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(bytes.subarray(start, end + 1), {status:206, headers});
}
