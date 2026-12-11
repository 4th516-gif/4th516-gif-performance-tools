// Staff-only gate for the whole site (Vercel Routing Middleware, no dependencies).
// One shared login, set in Vercel → Project → Settings → Environment Variables:
//   SITE_USER      e.g. staff
//   SITE_PASSWORD  the shared password
// If either is missing the site stays locked rather than opening up.

export const config = {
  // everything except Vercel's own analytics endpoints
  matcher: ['/((?!_vercel/).*)'],
};

const REALM = 'Performance Department Tools';

function same(a, b) {
  // compare without stopping at the first difference
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export default function middleware(request) {
  const user = process.env.SITE_USER;
  const pass = process.env.SITE_PASSWORD;
  if (!user || !pass) {
    return new Response('This site is locked: the staff login has not been set up yet.', {
      status: 503,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
    });
  }

  const header = request.headers.get('authorization') || '';
  const [scheme, encoded] = header.split(' ');
  if (scheme === 'Basic' && encoded) {
    let decoded = '';
    try { decoded = atob(encoded); } catch { decoded = ''; }
    const i = decoded.indexOf(':');
    if (i > -1 && same(decoded.slice(0, i), user) && same(decoded.slice(i + 1), pass)) {
      return; // signed in: serve the page
    }
  }

  return new Response('Staff login required.', {
    status: 401,
    headers: {
      'www-authenticate': `Basic realm="${REALM}", charset="UTF-8"`,
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}
