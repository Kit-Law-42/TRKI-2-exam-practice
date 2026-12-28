import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, readdir, readFile, realpath, unlink, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { promisify } from 'node:util';
import { Mp3Encoder } from '@breezystack/lamejs';
import { exportJWK, generateKeyPair, SignJWT } from 'jose';
import { chromium } from 'playwright-core';
import { proofEnvironment } from './proof-launch.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const run = promisify(execFile);
const wranglerCli = join(root, 'node_modules/wrangler/wrangler-dist/cli.js');
const dbName = 'trki-local-foundation';
const mediaPath = '/media/proof.mp3';
const dataPath = '/__data.json?x-sveltekit-invalidated=11';
const ownerSub = 'synthetic-owner';
const issuer = 'https://proof.invalid';
const audience = 'synthetic-application';
const keyId = 'local-proof-key';
const foreignRow = randomUUID();
const actionPath = '/?/append';

function wranglerArgs(runtime, args, configPath = runtime.config) {
  return [wranglerCli, ...args, '--config', configPath, '--env-file', runtime.emptyEnv];
}

function wrangler(runtime, args, configPath) {
  return run(process.execPath, wranglerArgs(runtime, args, configPath), {
    cwd: runtime.cwd, env: runtime.env, timeout: 45_000
  });
}

async function prepareWrangler(cwd) {
  const config = join(cwd, 'wrangler.json');
  const emptyEnv = join(cwd, 'empty.env');
  const {
    name, main, compatibility_date, compatibility_flags, assets, d1_databases, r2_buckets
  } = JSON.parse(await readFile(join(root, 'wrangler.jsonc'), 'utf8'));
  const localConfig = {
    name, compatibility_date, compatibility_flags,
    main: resolve(root, main),
    workers_dev: false,
    preview_urls: false,
    observability: { enabled: false },
    assets: { ...assets, directory: resolve(root, assets.directory) },
    d1_databases: d1_databases.map(({ binding, database_name, database_id, migrations_dir }) => ({
      binding, database_name, database_id, migrations_dir: resolve(root, migrations_dir), remote: false
    })),
    r2_buckets: r2_buckets.map(({ binding, bucket_name }) => ({ binding, bucket_name, remote: false }))
  };
  await writeFile(emptyEnv, '', { flag: 'wx' });
  await writeFile(config, JSON.stringify(localConfig), { flag: 'wx' });
  return { cwd, config, emptyEnv, env: proofEnvironment(cwd), localConfig };
}

function blockedMutation(error) {
  const { text } = JSON.parse(error.stdout).error;
  return error.code === 1 && text.includes('proof_event is append-only') &&
    text.includes('SQLITE_CONSTRAINT_TRIGGER');
}

function d1(runtime, persisted, statement) {
  return wrangler(runtime, ['d1', 'execute', dbName, ...persisted, '--json', '--command', statement]);
}

async function d1Rows(runtime, persisted, statement) {
  const { stdout } = await d1(runtime, persisted, statement);
  return JSON.parse(stdout)[0].results;
}

const proofRows = 'SELECT learner_id, id, created_at FROM proof_event ORDER BY learner_id, id';

async function checkAppendOnly(runtime, persisted, expected) {
  const ownerId = expected.find((row) => row.learner_id === 'owner').id;
  assert.deepEqual(await d1Rows(runtime, persisted, 'PRAGMA recursive_triggers'), [{ recursive_triggers: 0 }]);
  await assert.rejects(d1(runtime, persisted,
    `INSERT OR REPLACE INTO proof_event VALUES ('owner', '${ownerId}', 'replacement')`),
  blockedMutation);
  for (const column of ['rowid', '_rowid_', 'oid']) {
    await assert.rejects(d1(runtime, persisted, `
      INSERT OR REPLACE INTO proof_event (${column}, learner_id, id, created_at)
      VALUES (19, 'replacement-owner', 'replacement-key', 'replacement')
    `), (error) => error.code === 1 &&
      JSON.parse(error.stdout).error.text.includes(`has no column named ${column}`));
  }
  await assert.rejects(d1(runtime, persisted,
    "UPDATE proof_event SET learner_id = 'changed-owner', created_at = 'changed' WHERE learner_id = 'owner'"),
  blockedMutation);
  await assert.rejects(d1(runtime, persisted, "DELETE FROM proof_event WHERE learner_id = 'owner'"),
    blockedMutation);
  assert.deepEqual(await d1Rows(runtime, persisted, proofRows), expected, 'append-only owners, keys and times');
}

async function checkMigrationUpgrade(runtime) {
  const temp = runtime.cwd;
  const baseline = '0001_local_proof.sql';
  const baselineDir = join(temp, 'baseline-migrations');
  await mkdir(baselineDir);
  await copyFile(join(root, 'migrations', baseline), join(baselineDir, baseline));
  const baselineConfig = join(temp, 'wrangler.baseline.json');
  const { name, compatibility_date, d1_databases } = runtime.localConfig;
  const binding = d1_databases.find((database) => database.database_name === dbName);
  assert.ok(binding);
  await writeFile(baselineConfig, JSON.stringify({
    name,
    compatibility_date,
    d1_databases: [{ ...binding, migrations_dir: 'baseline-migrations', remote: false }]
  }));
  const persisted = ['--local', '--persist-to', join(temp, 'upgrade-state')];
  const migrate = ['d1', 'migrations', 'apply', dbName, ...persisted];
  const migrationNames = 'SELECT name FROM d1_migrations ORDER BY id';
  await wrangler(runtime, migrate, baselineConfig);
  assert.deepEqual(await d1Rows(runtime, persisted, migrationNames), [{ name: baseline }]);
  await d1(runtime, persisted, `
    INSERT INTO proof_event (rowid, learner_id, id, created_at) VALUES
    (19, 'owner', 'upgrade-operation', '2000-01-02T00:00:00.000Z'),
    (20, 'foreign', 'upgrade-foreign-operation', '2000-01-01T00:00:00.000Z')
  `);
  const originals = await d1Rows(runtime, persisted, proofRows);

  await wrangler(runtime, migrate);
  assert.deepEqual(await d1Rows(runtime, persisted, migrationNames), [
    { name: baseline }, { name: '0002_protect_proof_event_append_only.sql' }
  ]);
  assert.deepEqual(await d1Rows(runtime, persisted, proofRows), originals, 'upgrade preserves every original row');
  await checkAppendOnly(runtime, persisted, originals);
  await d1(runtime, persisted, "INSERT INTO proof_event VALUES ('foreign', 'upgrade-operation', '2000-01-03T00:00:00.000Z')");
  assert.deepEqual(await d1Rows(runtime, persisted, proofRows), [
    originals[0],
    { learner_id: 'foreign', id: 'upgrade-operation', created_at: '2000-01-03T00:00:00.000Z' },
    originals[1]
  ], 'post-upgrade insert with the same operation ID under another learner');
  console.log('PASS upgraded 0001 state retains original owners, keys and times, denies replacements, update and delete, and accepts a new scoped insert');
}

function nonmusicalFixture() {
  const sampleRate = 44_100;
  const encoder = new Mp3Encoder(1, sampleRate, 64);
  const frames = [];
  let state = 581;
  for (let second = 0; second < 12; second++) {
    const pcm = new Int16Array(sampleRate);
    for (let i = 0; i < pcm.length; i++) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      pcm[i] = ((state >>> 22) - 512) * (second % 4 === 3 ? 1 : 3);
    }
    frames.push(Buffer.from(encoder.encodeBuffer(pcm)));
  }
  frames.push(Buffer.from(encoder.flush()));
  return Buffer.concat(frames);
}

async function availablePort() {
  const listener = createServer().listen(0, '127.0.0.1');
  await once(listener, 'listening');
  const { port } = listener.address();
  await promisify(listener.close.bind(listener))();
  return port;
}

async function signingFixtures() {
  const trusted = await generateKeyPair('RS256', { extractable: true });
  const other = await generateKeyPair('RS256');
  const jwk = { ...await exportJWK(trusted.publicKey), alg: 'RS256', use: 'sig', kid: keyId };
  const now = Math.floor(Date.now() / 1000);
  const standard = {
    iss: issuer, aud: [audience], sub: ownerSub, email: 'owner@example.invalid',
    type: 'app', iat: now - 10, nbf: now - 10, exp: now + 1200
  };
  const sign = (override = {}, key = trusted.privateKey, kid = keyId) =>
    new SignJWT({ ...standard, ...override }).setProtectedHeader({ alg: 'RS256', kid }).sign(key);
  const ambient = async (kid) => {
    const key = await generateKeyPair('RS256', { extractable: true });
    const publicKey = { ...await exportJWK(key.publicKey), alg: 'RS256', use: 'sig', kid };
    return {
      jwks: JSON.stringify({ keys: [publicKey] }),
      token: await sign({}, key.privateKey, kid)
    };
  };
  const owner = await sign();
  const deny = {
    malformed: 'not-a-token',
    wrongSignature: await sign({}, other.privateKey),
    unknownKey: await sign({}, trusted.privateKey, 'unknown-kid'),
    wrongAlgorithm: await new SignJWT(standard).setProtectedHeader({ alg: 'HS256', kid: keyId })
      .sign(crypto.getRandomValues(new Uint8Array(32))),
    wrongIssuer: await sign({ iss: 'https://foreign.invalid' }),
    wrongAudience: await sign({ aud: ['foreign-application'] }),
    expired: await sign({ exp: now - 1 }),
    futureNotBefore: await sign({ nbf: now + 60 }),
    futureIssuedAt: await sign({ iat: now + 60 }),
    missingExpiration: await sign({ exp: undefined }),
    missingNotBefore: await sign({ nbf: undefined }),
    missingIssuedAt: await sign({ iat: undefined }),
    serviceIdentity: await sign({ sub: '', email: undefined, nbf: undefined }),
    wrongType: await sign({ type: 'org' }),
    foreignOwner: await sign({ sub: 'synthetic-other-owner' }),
    differentCase: await sign({ sub: ownerSub.toUpperCase() })
  };
  return {
    jwks: JSON.stringify({ keys: [jwk] }), owner, deny,
    file: await ambient('disposable-dev-vars'),
    inherited: await ambient('disposable-parent-env')
  };
}

function testClient(origin, jwt) {
  return (path, { token = jwt, method = 'GET', headers = {}, body } = {}) => {
    const requestHeaders = new Headers(headers);
    if (token) requestHeaders.set('cf-access-jwt-assertion', token);
    return fetch(new URL(path, origin), {
      method, headers: requestHeaders, body, redirect: 'manual', signal: AbortSignal.timeout(6000)
    });
  };
}

async function expectStatus(response, expected, label) {
  assert.equal(response.status, expected, label);
  assert.equal(response.headers.get('cache-control'), 'no-store', `${label} cache policy`);
  assert.equal(response.headers.get('access-control-allow-origin'), null, `${label} CORS`);
  return response;
}

async function emptyDenial(response, label) {
  await expectStatus(response, 403, label);
  assert.equal(response.headers.get('content-range'), null, label);
  assert.equal(response.headers.get('etag'), null, label);
  assert.equal((await response.arrayBuffer()).byteLength, 0, label);
}

const append = (origin, id = randomUUID(), headers = {}) => ({
  method: 'POST',
  headers: { ...(origin && { origin }), ...headers },
  body: new URLSearchParams({ operationId: id })
});

async function checkProtection(client, origin, tokens) {
  for (const [name, token] of Object.entries({ missing: null, ...tokens.deny })) {
    for (const path of ['/', dataPath, '/%5f%5fdata.json', mediaPath, '/media/%70roof.mp3',
      '/_app/version.json', '/index.html', '/_worker.js']) {
      await emptyDenial(await client(path, {
        token, headers: { range: 'bytes=3-9', 'cf-access-authenticated-user-email': 'owner@example.invalid' }
      }), `${name} ${path}`);
    }
    await emptyDenial(await client(mediaPath, { token, method: 'HEAD' }), `${name} media HEAD`);
    for (const headers of [{}, { 'x-sveltekit-action': 'true', accept: 'application/json' }]) {
      await emptyDenial(await client(actionPath, { ...append(origin, randomUUID(), headers), token }),
        `${name} action`);
    }
  }

  for (const headers of [
    { origin: 'https://other.invalid' }, { origin: 'null' }, { origin: origin + '.invalid' },
    {}, { origin, 'sec-fetch-site': 'cross-site' }
  ]) {
    await emptyDenial(await client(actionPath, append(null, randomUUID(), headers)), 'CSRF action');
  }
  await emptyDenial(await client(actionPath, {
    method: 'OPTIONS',
    headers: { origin: 'https://other.invalid', 'access-control-request-method': 'POST' }
  }), 'cross-origin preflight');
  await emptyDenial(await client(origin.replace('127.0.0.1', 'localhost')), 'alternate origin');
  const scopedBody = new URLSearchParams({ operationId: randomUUID(), learnerId: 'foreign' });
  await expectStatus(await client(actionPath, { ...append(origin), body: scopedBody }), 400,
    'client learner selection');
}

async function checkMedia(client, fixture) {
  const size = fixture.length;
  const head = await expectStatus(await client(mediaPath, {
    method: 'HEAD', headers: { range: 'bytes=3-9' }
  }), 200, 'media HEAD');
  const etag = head.headers.get('etag');
  assert.ok(etag?.startsWith('"'));
  assert.equal(head.headers.get('accept-ranges'), 'bytes');
  assert.equal(head.headers.get('content-length'), String(size));
  assert.equal(head.headers.get('content-range'), null);
  assert.equal((await head.arrayBuffer()).byteLength, 0);

  for (const [range, start, end] of [
    ['bytes=11-89', 11, 89], ['bytes=0-0', 0, 0], ['bytes=0-', 0, size - 1],
    ['bytes=-23', size - 23, size - 1], ['bytes=-9999999999999999999999', 0, size - 1],
    [`bytes=${size - 9}-9999999999999999999999`, size - 9, size - 1]
  ]) {
    const result = await expectStatus(await client(mediaPath, {
      headers: { range, 'if-range': etag }
    }), 206, range);
    assert.equal(result.headers.get('accept-ranges'), 'bytes');
    assert.equal(result.headers.get('content-type'), 'audio/mpeg');
    assert.equal(result.headers.get('etag'), etag);
    assert.equal(result.headers.get('content-range'), `bytes ${start}-${end}/${size}`);
    assert.equal(result.headers.get('content-length'), String(end - start + 1));
    assert.ok(Buffer.from(await result.arrayBuffer()).equals(fixture.subarray(start, end + 1)));
  }

  for (const headers of [{}, { range: 'bytes=10-4' }, { range: 'bytes=0-0,4-4' },
    { range: 'bytes=0-4', 'if-range': '"different"' }]) {
    const full = await expectStatus(await client(mediaPath, { headers }), 200, 'full media');
    assert.equal(full.headers.get('content-range'), null);
    assert.equal(full.headers.get('content-length'), String(size));
    assert.ok(Buffer.from(await full.arrayBuffer()).equals(fixture));
  }

  for (const range of [`bytes=${size}-`, 'bytes=-0']) {
    const response = await expectStatus(await client(mediaPath, { headers: { range } }), 416, range);
    assert.equal(response.headers.get('accept-ranges'), 'bytes');
    assert.equal(response.headers.get('content-range'), `bytes */${size}`);
    assert.equal((await response.arrayBuffer()).byteLength, 0);
  }
}

async function browserExecutable(env, configuredPath) {
  if (configuredPath) return { executablePath: configuredPath };
  if (process.platform !== 'win32') return { channel: 'msedge' };

  const programFiles = env['ProgramFiles(x86)'] ?? env.ProgramFiles;
  if (programFiles) {
    // The Edge application launcher can relaunch with the desktop profile.
    const edgeCore = join(programFiles, 'Microsoft/EdgeCore');
    const versions = existsSync(edgeCore) ? await readdir(edgeCore) : [];
    const newest = versions.filter((version) => /^\d+\.\d+\.\d+\.\d+$/.test(version))
      .sort((left, right) => right.localeCompare(left, 'en', { numeric: true }))
      .map((version) => join(edgeCore, version, 'msedge.exe'))
      .find((candidate) => existsSync(candidate));
    if (newest) return { executablePath: newest };
  }
  throw new Error('No installed Edge Core found. Set PROOF_BROWSER_EXECUTABLE to a local Chromium executable.');
}

async function browserFlow(runtime, origin, owner, executablePath) {
  const context = await chromium.launchPersistentContext(join(runtime.cwd, 'browser-profile'), {
    env: runtime.env,
    args: ['--no-proxy-server'],
    timeout: 15_000,
    viewport: { width: 390, height: 844 },
    colorScheme: 'dark',
    serviceWorkers: 'block',
    ...await browserExecutable(runtime.env, executablePath)
  });
  try {
    // The test browser attaches a signed assertion solely to requests for this Worker.
    const external = [];
    await context.route('**/*', (route) => {
      if (new URL(route.request().url()).origin !== origin) {
        external.push(new URL(route.request().url()).origin);
        return route.abort();
      }
      return route.continue({
        headers: { ...route.request().headers(), 'cf-access-jwt-assertion': owner }
      });
    });
    const page = context.pages()[0] ?? await context.newPage();
    page.setDefaultTimeout(10_000);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.name));
    const opened = await page.goto(origin);
    assert.equal(opened?.status(), 200);
    await page.getByText('暫時未有測試記錄。', { exact: true }).waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'), 'yue-Hant-HK');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.ok(await page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches));
    const darkBackground = await page.locator('html').evaluate((element) =>
      getComputedStyle(element).backgroundColor);
    const pendingId = await page.locator('input[name=operationId]').inputValue();
    await page.keyboard.press('Tab');
    assert.ok(await page.getByRole('button', { name: '新增測試記錄' })
      .evaluate((button) => button.matches(':focus-visible')));
    const posted = page.waitForResponse((response) =>
      response.request().method() === 'POST' && response.url() === origin + actionPath);
    await page.keyboard.press('Enter');
    assert.equal((await posted).status(), 303);
    await page.getByText(pendingId, { exact: true }).waitFor();
    const persistedTime = await page.locator('time').getAttribute('datetime');
    assert.ok(persistedTime);
    assert.equal((await page.reload())?.status(), 200);
    await page.getByText(pendingId, { exact: true }).waitFor();
    assert.equal(await page.locator('time').getAttribute('datetime'), persistedTime);

    await page.emulateMedia({ colorScheme: 'light' });
    assert.ok(await page.evaluate(() => matchMedia('(prefers-color-scheme: light)').matches));
    assert.notEqual(await page.locator('html').evaluate((element) =>
      getComputedStyle(element).backgroundColor), darkBackground);
    const audio = page.locator('audio');
    const ranged = page.waitForResponse((response) =>
      response.url() === origin + mediaPath && response.status() === 206);
    await audio.evaluate((element) => { void element.play().catch(() => undefined); });
    assert.ok((await ranged).headers()['content-range']?.startsWith('bytes '));
    await page.waitForFunction(() => {
      const element = document.querySelector('audio');
      return element && !element.paused && element.currentTime > 0.1;
    });
    await audio.evaluate((element) => { element.currentTime = 8; });
    await page.waitForFunction(() => {
      const element = document.querySelector('audio');
      return element && !element.seeking && !element.paused && element.currentTime > 8.15;
    });
    await audio.evaluate((element) => element.pause());
    assert.deepEqual(errors, [], 'browser script errors');
    assert.deepEqual(external, [], 'browser external requests');
    console.log('PASS isolated Chromium browser, 390×844, light/dark, keyboard submit, reload keeps ID/time, MP3 206, playback and seek past 8 seconds');
    return { id: pendingId, createdAt: persistedTime };
  } finally {
    await context.close();
  }
}

async function checkAssets(client, syntheticValues) {
  const directory = join(root, '.cloudflare/output/v1/workers/default/assets');
  const files = (await readdir(directory, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile());
  const clientFiles = files.filter((entry) => entry.parentPath.startsWith(join(directory, '_app')));
  assert.ok(clientFiles.length > 0);
  assert.ok(files.every((entry) => !/\.(?:html|mp3|map|sql|db)$|__data\.json$/i.test(entry.name)),
    'prerendered HTML, private media, database, data or sourcemap in assets');
  for (const entry of clientFiles) {
    const content = await readFile(join(entry.parentPath, entry.name), 'utf8');
    assert.ok(syntheticValues.every((value) => !content.includes(value)), 'private value in assets');
    assert.ok(!/ACCESS_JWKS|ACCESS_OWNER_SUB|cf-access-jwt-assertion/.test(content),
      'server auth code in assets');
  }

  await expectStatus(await client('/_app/version.json'), 200, 'static assets binding');
  for (const path of ['/_worker.js', '/%5fworker.js', '/index.html', '/.assetsignore',
    '/migrations/0001_local_proof.sql', '/proof/nonmusical.mp3']) {
    await expectStatus(await client(path), 404, `nonpublic path ${path}`);
  }
}

async function startWorker(runtime, port, state, vars, label) {
  const args = ['dev', '--local', '--ip', '127.0.0.1',
    '--inspector-ip', '127.0.0.1', '--inspector-port', '0', '--port', String(port),
    '--persist-to', state, '--show-interactive-dev-session=false',
    ...Object.entries(vars).flatMap(([key, value]) => ['--var', `${key}:${value}`])];
  const child = spawn(process.execPath, wranglerArgs(runtime, args), {
    cwd: runtime.cwd, env: runtime.env, windowsHide: true, detached: process.platform !== 'win32',
    stdio: ['ignore', 'pipe', 'pipe']
  });
  const closed = once(child, 'close');
  let output = '';
  child.stdout.on('data', (chunk) => { output += chunk; });
  child.stderr.on('data', (chunk) => { output += chunk; });
  const stop = async () => {
    if (child.exitCode === null && child.signalCode === null) {
      if (process.platform === 'win32') {
        const taskkill = join(runtime.env.SystemRoot ?? 'C:/Windows', 'System32/taskkill.exe');
        await run(taskkill, ['/pid', String(child.pid), '/T', '/F'], {
          cwd: runtime.cwd, env: runtime.env, windowsHide: true
        });
      } else {
        process.kill(-child.pid, 'SIGTERM');
      }
    }
    await closed;
    await writeFile(join(runtime.cwd, `${label}.log`), output);
  };
  try {
    const deadline = Date.now() + 30_000;
    while (!output.includes(`Ready on http://127.0.0.1:${port}`)) {
      if (child.exitCode !== null || Date.now() >= deadline) {
        throw new Error('Wrangler failed to start on loopback. Retain the local run log to diagnose.');
      }
      await delay(100);
    }
    return stop;
  } catch (error) {
    await stop();
    throw error;
  }
}

async function checkTrustIsolation(runtime, port, state, origin, common, tokens) {
  const devVars = join(runtime.cwd, '.dev.vars');
  const fileMarker = 'synthetic-dev-vars-probe';
  const parentMarker = 'synthetic-inherited-probe';
  // The launcher already removed the host environment. Inject synthetic inheritance
  // inside this private runner and exercise the same allowlist as the real launches.
  assert.ok(!Object.hasOwn(process.env, 'ACCESS_JWKS'));
  assert.ok(!Object.hasOwn(process.env, 'PROOF_INHERITED_MARKER'));
  await writeFile(devVars,
    `ACCESS_JWKS='${tokens.file.jwks}'\nPROOF_FILE_MARKER=${fileMarker}\n`, { flag: 'wx' });
  let stopWorker;
  try {
    process.env.ACCESS_JWKS = tokens.inherited.jwks;
    process.env.PROOF_INHERITED_MARKER = parentMarker;
    process.env.CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV = 'true';
    process.env.CLOUDFLARE_INCLUDE_PROCESS_ENV = 'true';
    const env = proofEnvironment(runtime.cwd);
    assert.ok(!Object.hasOwn(env, 'ACCESS_JWKS'));
    assert.ok(!Object.hasOwn(env, 'PROOF_INHERITED_MARKER'));
    assert.equal(env.CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV, 'false');
    assert.equal(env.CLOUDFLARE_INCLUDE_PROCESS_ENV, 'false');
    const challenged = { ...runtime, env };
    const client = testClient(origin, tokens.owner);
    const ambientTokens = [tokens.file.token, tokens.inherited.token];

    stopWorker = await startWorker(challenged, port, state, common, 'unconfigured');
    for (const token of [null, tokens.owner, ...ambientTokens]) {
      for (const path of ['/', dataPath, actionPath, mediaPath, '/_app/version.json']) {
        const request = path === actionPath ? append(origin) : {};
        await emptyDenial(await client(path, { ...request, token }), 'missing explicit trust');
      }
    }
    await stopWorker();
    stopWorker = undefined;

    const configured = { ...common, ACCESS_JWKS: tokens.jwks };
    stopWorker = await startWorker(challenged, port, state, configured, 'empty-media');
    await expectStatus(await client('/'), 200, 'explicit owner');
    await expectStatus(await client('/_app/version.json'), 200, 'explicit owner asset');
    await expectStatus(await client(mediaPath), 404, 'missing local object');
    for (const token of ambientTokens) {
      await emptyDenial(await client('/', { token }), 'ambient signer with explicit trust');
    }
    await stopWorker();
    stopWorker = undefined;

    for (const log of ['unconfigured', 'empty-media']) {
      const output = await readFile(join(runtime.cwd, `${log}.log`), 'utf8');
      assert.ok([fileMarker, parentMarker, 'Using secrets defined in', 'PROOF_FILE_MARKER',
        'PROOF_INHERITED_MARKER'].every((value) => !output.includes(value)), 'ambient trust in log');
    }
    console.log('PASS disposable .dev.vars and inherited trust denied without and with explicit trust; explicit owner succeeds');
  } finally {
    try {
      await stopWorker?.();
    } finally {
      delete process.env.ACCESS_JWKS;
      delete process.env.PROOF_INHERITED_MARKER;
      process.env.CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV = runtime.env.CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV;
      process.env.CLOUDFLARE_INCLUDE_PROCESS_ENV = runtime.env.CLOUDFLARE_INCLUDE_PROCESS_ENV;
      await unlink(devVars);
    }
  }
}

async function main(temp, browser) {
  const runtime = await prepareWrangler(temp);
  const state = join(temp, 'state');
  const persisted = ['--local', '--persist-to', state];
  let stopWorker;
  try {
    await checkMigrationUpgrade(runtime);
    const fixture = nonmusicalFixture();
    const mp3 = join(temp, 'synthetic.mp3');
    await writeFile(mp3, fixture);
    await wrangler(runtime, ['d1', 'migrations', 'apply', dbName, ...persisted]);
    await d1(runtime, persisted, `INSERT INTO proof_event VALUES ('foreign', '${foreignRow}', '2000-01-01T00:00:00.000Z')`);
    const tokens = await signingFixtures();
    const port = await availablePort();
    const origin = `http://127.0.0.1:${port}`;
    const common = {
      APP_ORIGIN: origin, ACCESS_ISSUER: issuer, ACCESS_AUDIENCE: audience, ACCESS_OWNER_SUB: ownerSub
    };
    const start = (vars, label) => startWorker(runtime, port, state, vars, label);
    const client = testClient(origin, tokens.owner);
    await checkTrustIsolation(runtime, port, state, origin, common, tokens);
    const configured = { ...common, ACCESS_JWKS: tokens.jwks };
    await wrangler(runtime, [
      'r2', 'object', 'put', 'trki-local-fixtures/proof/nonmusical.mp3', ...persisted,
      '--file', mp3, '--content-type', 'audio/mpeg'
    ]);

    stopWorker = await start(configured, 'primary');
    await checkProtection(client, origin, tokens);
    const initialData = await expectStatus(await client(dataPath), 200, 'owner data');
    const initialBody = await initialData.text();
    assert.ok(initialBody.includes('"entries"') && !initialBody.includes(foreignRow));
    console.log('PASS missing trust configuration, access denial matrix, alternate routes and origin, CSRF, scoped data');

    const row = await browserFlow(runtime, origin, tokens.owner, browser);
    const replay = await expectStatus(await client(actionPath,
      append(origin, row.id, { accept: 'text/html' })), 303, 'native form replay');
    assert.equal(replay.headers.get('location'), '/');
    const enhanced = await expectStatus(
      await client(actionPath, append(origin, row.id, {
        accept: 'application/json', 'x-sveltekit-action': 'true'
      })),
      200,
      'enhanced form replay'
    );
    assert.deepEqual(await enhanced.json(), { type: 'redirect', status: 303, location: '/' });
    await checkMedia(client, fixture);
    console.log(`PASS R2 MP3 ${fixture.length} bytes, HEAD/full playback, exact 206 slices and headers, 416 with empty body`);
    await checkAssets(client, [tokens.owner, tokens.jwks, ownerSub, foreignRow, row.id]);
    console.log('PASS built Static Assets inventory and route checks, server-only code and persisted values absent');

    await stopWorker();
    stopWorker = undefined;
    await checkAppendOnly(runtime, persisted, [
      { learner_id: 'foreign', id: foreignRow, created_at: '2000-01-01T00:00:00.000Z' },
      { learner_id: 'owner', id: row.id, created_at: row.createdAt }
    ]);
    console.log('PASS fresh D1 contains exactly one owner row and the foreign sentinel after replays, denials and attempted replacements, update and delete');

    stopWorker = await start(configured, 'restart');
    const reloaded = await expectStatus(await client('/'), 200, 'page after process restart');
    const html = await reloaded.text();
    assert.ok(html.includes(row.id) && html.includes(row.createdAt) && !html.includes(foreignRow));
    await checkMedia(client, fixture);
    console.log('PASS process restart preserves the same D1 row ID and timestamp, R2 bytes, and isolation');
    await stopWorker();
    stopWorker = undefined;
    for (const log of ['unconfigured', 'empty-media', 'primary', 'restart']) {
      const output = await readFile(join(temp, `${log}.log`), 'utf8');
      assert.ok([tokens.owner, tokens.jwks, tokens.file.token, tokens.file.jwks,
        tokens.inherited.token, tokens.inherited.jwks, ...Object.values(tokens.deny), row.id, foreignRow]
        .every((value) => !output.includes(value)), 'trust material or persisted identifier in Wrangler logs');
    }
    console.log('PASS Wrangler request logs contain no fixture assertions or persisted row IDs');
  } finally {
    await stopWorker?.();
  }
}

const [sandbox, browser] = process.argv.slice(2);
assert.ok(sandbox, 'Run the proof through npm run proof');
assert.equal(process.env.HOME, join(sandbox, 'profile'), 'Use the isolated proof launcher');
const sandboxRoot = await realpath(sandbox);
assert.equal(await realpath(process.cwd()), sandboxRoot, 'Run the proof through npm run proof');
await main(sandboxRoot, browser);
