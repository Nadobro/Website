/**
 * Standalone production server for Expo static builds.
 *
 * Serves the output of build.js (static-build/) with two special routes:
 * - GET / or /manifest with expo-platform header → platform manifest JSON
 * - GET / without expo-platform → landing page HTML
 * Everything else falls through to static file serving from ./static-build/.
 *
 * Zero external dependencies — uses only Node.js built-ins (http, fs, path).
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const STATIC_ROOT = path.resolve(__dirname, '..', 'static-build');
const TEMPLATE_PATH = path.resolve(__dirname, 'templates', 'landing-page.html');
const basePath = (process.env.BASE_PATH || '/').replace(/\/+$/, '');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.map': 'application/json',
};

/**
 * Hostnames this server is willing to advertise in the page it renders.
 *
 * `Host` and `X-Forwarded-Host` are attacker controlled: any client can send
 * whatever it likes, and `X-Forwarded-Host` in particular is trivially
 * forged unless a trusted proxy overwrites it. Since the value ends up
 * inside the page, it is pinned to a known set wherever one is configured.
 *
 * - `ALLOWED_HOSTS` — comma separated, for deployed domains
 * - `REPLIT_DOMAINS` — comma separated, the workspace and deployment domains
 *
 * With no allowlist configured (a plain local run) any syntactically valid
 * hostname is accepted, which is still safe to render because of the
 * validation below, but it does let a caller choose the host it sees.
 */
function getAllowedHosts(env = process.env) {
  const hosts = new Set();

  for (const source of [env.ALLOWED_HOSTS, env.REPLIT_DOMAINS]) {
    if (!source) continue;

    for (const entry of source.split(',')) {
      const host = normalizeHost(entry);
      if (host) hosts.add(stripPort(host));
    }
  }

  return [...hosts];
}

/**
 * Reduce a header value to a lowercase `hostname` or `hostname:port`, or
 * return null if it is not one.
 *
 * This is the control that actually stops the injection: the pattern admits
 * only letters, digits, dots, hyphens and a numeric port, so quotes, angle
 * brackets, semicolons, backslashes and whitespace can never reach the page
 * no matter which context the value is spliced into.
 */
function normalizeHost(value) {
  if (typeof value !== 'string') return null;

  // A forwarding chain arrives as "first, second, third"; only the hop
  // nearest the client is meaningful here.
  const candidate = value.split(',')[0].trim().toLowerCase();
  if (!candidate || candidate.length > 255) return null;

  const HOST_PATTERN =
    /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*(?::\d{1,5})?$/;

  return HOST_PATTERN.test(candidate) ? candidate : null;
}

function stripPort(host) {
  return host.replace(/:\d+$/, '');
}

/**
 * Pick the host to render, preferring the forwarded header (correct when a
 * proxy sits in front) but only when it survives validation and, where an
 * allowlist exists, appears in it. Falling back to the first allowed host
 * means a forged or internal header yields the real public hostname rather
 * than something an attacker chose.
 */
function resolveHost(req) {
  const candidates = [
    req.headers['x-forwarded-host'],
    req.headers['host'],
  ];

  for (const candidate of candidates) {
    const host = normalizeHost(candidate);
    if (!host) continue;
    if (allowedHosts.length === 0) return host;
    if (allowedHosts.includes(stripPort(host))) return host;
  }

  return allowedHosts[0] || '';
}

/** Only the two schemes this server can legitimately be reached over. */
function resolveProtocol(req) {
  const forwarded = req.headers['x-forwarded-proto'];
  const candidate =
    typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim().toLowerCase()
      : '';

  return candidate === 'http' || candidate === 'https' ? candidate : 'https';
}

/** Escape for HTML text and quoted-attribute contexts. */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getAppName() {
  try {
    const appJsonPath = path.resolve(__dirname, '..', 'app.json');
    const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf-8'));
    return appJson.expo?.name || 'App Landing Page';
  } catch {
    return 'App Landing Page';
  }
}

function serveManifest(platform, res) {
  const manifestPath = path.join(STATIC_ROOT, platform, 'manifest.json');

  if (!fs.existsSync(manifestPath)) {
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({ error: `Manifest not found for platform: ${platform}` }),
    );
    return;
  }

  const manifest = fs.readFileSync(manifestPath, 'utf-8');
  res.writeHead(200, {
    'content-type': 'application/json',
    'expo-protocol-version': '1',
    'expo-sfv-version': '0',
  });
  res.end(manifest);
}

function serveLandingPage(req, res, landingPageTemplate, appName) {
  const host = resolveHost(req);
  const protocol = resolveProtocol(req);
  const baseUrl = host ? `${protocol}://${host}` : '';

  // Every value is validated above and escaped here, and the template keeps
  // all three placeholders in HTML contexts only. Replacements are passed as
  // functions so the result is inserted literally: a bare string replacement
  // would treat `$&` and friends in the value as substitution patterns.
  const html = landingPageTemplate
    .replace(/BASE_URL_PLACEHOLDER/g, () => escapeHtml(baseUrl))
    .replace(/EXPS_URL_PLACEHOLDER/g, () => escapeHtml(host))
    .replace(/APP_NAME_PLACEHOLDER/g, () => escapeHtml(appName));

  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(html);
}

function serveStaticFile(urlPath, res) {
  const safePath = path.normalize(urlPath).replace(/^(\.\.(\/|\\|$))+/, '');
  const filePath = path.join(STATIC_ROOT, safePath);

  if (!filePath.startsWith(STATIC_ROOT)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const content = fs.readFileSync(filePath);
  res.writeHead(200, { 'content-type': contentType });
  res.end(content);
}

const landingPageTemplate = fs.readFileSync(TEMPLATE_PATH, 'utf-8');
const appName = getAppName();
const allowedHosts = getAllowedHosts();

if (allowedHosts.length === 0) {
  console.warn(
    'No host allowlist configured. Set ALLOWED_HOSTS (or rely on REPLIT_DOMAINS) ' +
      'so the landing page advertises a known hostname rather than whichever ' +
      'one the incoming request happens to carry.',
  );
}

/**
 * A throw inside a request listener is not caught by Node: it becomes an
 * uncaught exception and takes the process down, so one bad request can keep
 * the server offline until it is redeployed. The synchronous fs calls in the
 * static path can still throw (a file can vanish between the existence check
 * and the read), so the whole listener gets a boundary.
 */
function withCrashGuard(handler) {
  return (req, res) => {
    try {
      handler(req, res);
    } catch (error) {
      console.error('Unhandled error while serving request:', error);
      if (!res.headersSent) {
        res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
      }
      res.end('Internal Server Error');
    }
  };
}

const server = http.createServer(withCrashGuard((req, res) => {
  // The request target is parsed only to recover its pathname, so it is
  // resolved against a fixed base. Building the base from the Host header
  // meant a malformed header threw ERR_INVALID_URL right here, and an
  // unhandled throw inside a request listener takes the whole process down:
  // a single crafted request was enough to keep the server offline.
  let pathname;
  try {
    pathname = new URL(req.url || '/', 'http://localhost').pathname;
  } catch {
    res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' });
    return res.end('Bad Request');
  }

  if (basePath && pathname.startsWith(basePath)) {
    pathname = pathname.slice(basePath.length) || '/';
  }

  if (pathname === '/' || pathname === '/manifest') {
    const platform = req.headers['expo-platform'];
    if (platform === 'ios' || platform === 'android') {
      return serveManifest(platform, res);
    }

    if (pathname === '/') {
      return serveLandingPage(req, res, landingPageTemplate, appName);
    }
  }

  serveStaticFile(pathname, res);
}));

const port = parseInt(process.env.PORT || '3000', 10);
server.listen(port, '0.0.0.0', () => {
  console.log(`Serving static Expo build on port ${port}`);
});
