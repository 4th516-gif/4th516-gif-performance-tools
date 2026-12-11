// Staff password gate for the whole site (Vercel Routing Middleware).
//
// Every request must carry HTTP Basic credentials whose password matches the
// STAFF_PASSWORD environment variable (Vercel → Project → Settings →
// Environment Variables). Any username is accepted. Browsers remember the
// login until they are closed.
//
// If STAFF_PASSWORD is not set, the site stays closed (fails safe).
// To rotate the password: change the variable and redeploy.

const REALM = 'JARVIS staff tools';

export const config = {
  // Everything, including files under /vendor/ and downloads like .docx.
  matcher: '/:path*',
};

function unauthorized() {
  return new Response('Staff sign-in required.', {
    status: 401,
    headers: {
      'WWW-Authenticate': `Basic realm="${REALM}", charset="UTF-8"`,
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

// Hash both sides first, so the comparison takes the same time whatever matched.
async function safeEqual(a, b) {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ]);
  const xa = new Uint8Array(x);
  const ya = new Uint8Array(y);
  let diff = 0;
  for (let i = 0; i < xa.length; i++) diff |= xa[i] ^ ya[i];
  return diff === 0;
}

function passwordFrom(request) {
  const header = request.headers.get('authorization') || '';
  const [scheme, encoded] = header.split(' ');
  if (!encoded || scheme.toLowerCase() !== 'basic') return null;
  try {
    const bytes = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0));
    const decoded = new TextDecoder().decode(bytes);
    const i = decoded.indexOf(':');
    return i === -1 ? null : decoded.slice(i + 1);
  } catch {
    return null;
  }
}

export default async function middleware(request) {
  const expected = process.env.STAFF_PASSWORD;
  if (!expected) {
    return new Response('Site is closed: STAFF_PASSWORD is not configured.', {
      status: 503,
      headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
    });
  }
  const given = passwordFrom(request);
  if (given === null || !(await safeEqual(given, expected))) return unauthorized();
  // Returning nothing lets the request continue to the static file.
}
