// Only serve the four public site files. No GitHub or visitor credentials.
const root = 'https://raw.githubusercontent.com/mrwillystudio/fotopicker/main/public/';
const types = new Map([
  ['/index.html','text/html'], ['/style.css','text/css'],
  ['/app.js','text/javascript'], ['/progress.json','application/json']
]);
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname === '/' ? '/index.html' : url.pathname;
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed',{status:405});
    if (path === '/robots.txt') return new Response('User-agent: *\nDisallow: /\n');
    if (!types.has(path)) return new Response('Not found',{status:404});
    const key = new Request(url.origin + '/last-good' + path);
    const cache = caches.default;
    const now = Date.now();
    let hit = await cache.match(key).catch(() => null);
    if (!hit || now - Number(hit.headers.get('x-saved')) >= 60000) {
      try {
        const r = await fetch(root + path.slice(1) + '?v=' + Math.floor(now / 60000), {
          redirect: 'error', signal: AbortSignal.timeout(8500)
        });
        if (!r.ok) throw Error();
        const body = await r.text();
        if (!body.trim() || body.length > 2000000) throw Error();
        if (path === '/progress.json' && !JSON.parse(body).trials?.length) throw Error();
        hit = new Response(body, {headers:{'cache-control':'public,max-age=86400','x-saved':String(now)}});
        ctx.waitUntil(cache.put(key,hit.clone()).catch(() => {}));
      } catch {
        if (!hit) return new Response('資料暫時無法載入，請稍後再試。',{status:503,headers:{'content-type':'text/plain;charset=utf-8','retry-after':'30'}});
      }
    }
    return new Response(request.method === 'HEAD' ? null : hit.body,{headers:{
      'content-type': types.get(path)+';charset=utf-8',
      'cache-control':'no-store',
      'x-content-type-options':'nosniff',
      'referrer-policy':'no-referrer',
      'x-robots-tag':'noindex, nofollow',
      'content-security-policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
    }});
  }
};
