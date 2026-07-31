/**
 * Tests for server/serve.js — the standalone share-page server.
 *
 * These pin two behaviours that were once broken and fixed by hand:
 *
 * 1. Host header injection: `Host` / `X-Forwarded-Host` are attacker
 *    controlled and end up in the rendered page. Hostile values must never
 *    reach the page unescaped and never appear in a script context.
 * 2. Crash resistance: a malformed Host or request target used to throw
 *    inside the request listener, which kills the whole Node process. One
 *    unauthenticated request took the server offline. It must answer 400
 *    (or serve a safe fallback) and keep running.
 *
 * Zero dependencies: node:test + node:net against a real spawned server.
 * Run with: pnpm --filter @workspace/nadobro-mobile test
 */

const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { spawn } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');

const SERVER_PATH = path.resolve(__dirname, 'serve.js');
const ALLOWED_HOST = 'good.test';

let child;
let port;

/** Find a free port by binding to 0 and releasing it. */
function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
    srv.on('error', reject);
  });
}

/**
 * Send raw bytes over a socket and collect the full response. Raw sockets
 * (not http.request) so we can send requests Node's client would refuse to
 * emit — malformed headers and broken request targets.
 */
function rawRequest(payload) {
  return new Promise((resolve, reject) => {
    const socket = net.connect(port, '127.0.0.1');
    let data = '';
    socket.setEncoding('utf8');
    socket.setTimeout(5000, () => {
      socket.destroy();
      reject(new Error('socket timeout'));
    });
    socket.on('connect', () => socket.write(payload));
    socket.on('data', (chunk) => (data += chunk));
    socket.on('end', () => resolve(data));
    socket.on('error', reject);
  });
}

/** Convenience: a well-formed GET / with extra headers. */
function get(headers = {}) {
  const lines = ['GET / HTTP/1.1'];
  if (!('Host' in headers)) lines.push(`Host: ${ALLOWED_HOST}`);
  for (const [name, value] of Object.entries(headers)) {
    lines.push(`${name}: ${value}`);
  }
  lines.push('Connection: close', '', '');
  return rawRequest(lines.join('\r\n'));
}

function statusOf(response) {
  const match = /^HTTP\/1\.[01] (\d{3})/.exec(response);
  return match ? Number(match[1]) : null;
}

/** The server must still answer a normal request — i.e. it did not die. */
async function assertServerAlive() {
  const response = await get();
  assert.strictEqual(statusOf(response), 200, 'server no longer answers');
  assert.match(response, new RegExp(`exps://${ALLOWED_HOST}`));
}

before(async () => {
  port = await getFreePort();
  child = spawn(process.execPath, [SERVER_PATH], {
    env: {
      ...process.env,
      PORT: String(port),
      ALLOWED_HOSTS: ALLOWED_HOST,
      REPLIT_DOMAINS: '',
      BASE_PATH: '/',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  await new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error('server did not start within 10s')),
      10000,
    );
    child.stdout.on('data', (chunk) => {
      if (String(chunk).includes('Serving')) {
        clearTimeout(timer);
        resolve();
      }
    });
    child.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`server exited early with code ${code}`));
    });
  });
});

after(() => {
  if (child) child.kill('SIGKILL');
});

// ---------------------------------------------------------------------------
// Injection: hostile hosts never reach the page unescaped
// ---------------------------------------------------------------------------

const HOSTILE_HOSTS = [
  // Quote-and-semicolon breakout aimed at a JS string context.
  `evil.test";document.location='https://evil.test';//`,
  // A literal script tag aimed at an HTML context.
  `<script>alert(1)</script>`,
  // Attribute breakout.
  `evil.test" onmouseover="alert(1)`,
];

for (const hostile of HOSTILE_HOSTS) {
  test(`hostile Host is never rendered: ${JSON.stringify(hostile)}`, async () => {
    const response = await get({ Host: hostile });
    assert.strictEqual(statusOf(response), 200);
    assert.ok(!response.includes(hostile), 'raw hostile value reached the page');
    assert.ok(!response.includes('evil.test'), 'hostile hostname reached the page');
    assert.ok(
      !/<script>alert/.test(response),
      'script tag survived into the page',
    );
    // The page falls back to the configured hostname instead.
    assert.match(response, new RegExp(`exps://${ALLOWED_HOST}`));
  });

  test(`hostile X-Forwarded-Host is never rendered: ${JSON.stringify(hostile)}`, async () => {
    const response = await get({ 'X-Forwarded-Host': hostile });
    assert.strictEqual(statusOf(response), 200);
    assert.ok(!response.includes(hostile), 'raw hostile value reached the page');
    assert.ok(!/<script>alert/.test(response));
    assert.match(response, new RegExp(`exps://${ALLOWED_HOST}`));
  });
}

test('hostile value never appears in a script context', async () => {
  const response = await get({
    Host: `evil.test";alert(1);//`,
    'X-Forwarded-Host': `evil.test';alert(2);//`,
  });
  assert.strictEqual(statusOf(response), 200);
  // Everything between <script ...> and </script> must be free of any
  // attacker-influenced hostname; the deep link lives in an href attribute.
  const scripts = response.match(/<script[\s\S]*?<\/script>/g) || [];
  for (const block of scripts) {
    assert.ok(!block.includes('evil.test'), 'hostname spliced into script');
    assert.ok(!block.includes('alert('), 'payload spliced into script');
  }
});

test('forwarding chain: only the first hop counts and a forged one falls back', async () => {
  // First hop is a syntactically valid but non-allowlisted host; the rest of
  // the chain must be ignored, and the page must advertise the configured
  // hostname, not the forged one.
  const response = await get({
    'X-Forwarded-Host': `evil.example, ${ALLOWED_HOST}, other.internal`,
    Host: 'also-forged.example',
  });
  assert.strictEqual(statusOf(response), 200);
  assert.ok(!response.includes('evil.example'));
  assert.ok(!response.includes('also-forged.example'));
  assert.match(response, new RegExp(`exps://${ALLOWED_HOST}`));
});

test('allowlisted forwarded host is honoured', async () => {
  const response = await get({ 'X-Forwarded-Host': ALLOWED_HOST });
  assert.strictEqual(statusOf(response), 200);
  assert.match(response, new RegExp(`exps://${ALLOWED_HOST}`));
});

// ---------------------------------------------------------------------------
// Crash resistance: one bad request must never kill the process
// ---------------------------------------------------------------------------

test('malformed Host header does not kill the process', async () => {
  // Bytes that are illegal in a header value; Node's parser rejects the
  // request itself. What matters is the answer is an error response (or a
  // reset), not a dead process.
  const response = await rawRequest(
    'GET / HTTP/1.1\r\nHost: bad\x01host\r\nConnection: close\r\n\r\n',
  ).catch(() => '');
  const status = statusOf(response);
  assert.ok(status === null || status >= 400, `unexpected status ${status}`);
  await assertServerAlive();
});

test('unparseable-but-accepted Host serves the fallback page, alive after', async () => {
  const response = await get({ Host: '"quoted";host' });
  assert.strictEqual(statusOf(response), 200);
  assert.ok(!response.includes('"quoted";host'));
  await assertServerAlive();
});

test('malformed request target answers 400 and the process survives', async () => {
  // `//[` parses as a protocol-relative URL with an invalid host, which
  // makes `new URL()` throw — exactly the class of throw that used to take
  // the process down.
  const response = await rawRequest(
    `GET //[ HTTP/1.1\r\nHost: ${ALLOWED_HOST}\r\nConnection: close\r\n\r\n`,
  ).catch(() => '');
  const status = statusOf(response);
  assert.ok(status === null || status >= 400, `unexpected status ${status}`);
  await assertServerAlive();
});

test('a burst of hostile requests leaves the server serving', async () => {
  await Promise.all([
    get({ Host: '<script>alert(1)</script>' }).catch(() => {}),
    rawRequest(`GET //[ HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n`).catch(() => {}),
    rawRequest('GET / HTTP/1.1\r\nHost: bad\x01host\r\nConnection: close\r\n\r\n').catch(() => {}),
    get({ 'X-Forwarded-Host': 'evil.example, more.evil' }).catch(() => {}),
  ]);
  await assertServerAlive();
});
