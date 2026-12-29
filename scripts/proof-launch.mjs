import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function proofEnvironment(sandbox) {
  const windows = process.platform === 'win32';
  const platformKeys = windows ? [
    'SystemRoot', 'SystemDrive', 'windir', 'ComSpec', 'PATHEXT',
    'ProgramFiles', 'ProgramFiles(x86)', 'ProgramW6432'
  ] : [];
  const platform = Object.fromEntries(platformKeys.flatMap((key) =>
    process.env[key] === undefined ? [] : [[key, process.env[key]]]));
  const systemPaths = windows ? [join(platform.SystemRoot ?? 'C:/Windows', 'System32')] : ['/usr/bin', '/bin'];
  const profile = join(sandbox, 'profile');
  const windowsDrive = windows && /^[A-Za-z]:/.test(profile) ? profile.slice(0, 2) : null;
  const scratch = join(sandbox, 'scratch');

  return {
    ...platform,
    PATH: [dirname(process.execPath), ...systemPaths].join(delimiter),
    HOME: profile,
    USERPROFILE: profile,
    // Edge checks Windows known-folder paths before allowing a fresh debugging profile.
    ...(windowsDrive ? { HOMEDRIVE: windowsDrive, HOMEPATH: profile.slice(2) } : {}),
    APPDATA: join(profile, windows ? 'AppData/Roaming' : 'roaming'),
    LOCALAPPDATA: join(profile, windows ? 'AppData/Local' : 'local'),
    XDG_CONFIG_HOME: join(profile, 'config'),
    XDG_DATA_HOME: join(profile, 'data'),
    XDG_CACHE_HOME: join(profile, 'cache'),
    XDG_STATE_HOME: join(profile, 'state'),
    TEMP: scratch,
    TMP: scratch,
    TMPDIR: scratch,
    WRANGLER_SEND_METRICS: 'false',
    WRANGLER_HIDE_BANNER: 'true',
    CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'false',
    CLOUDFLARE_INCLUDE_PROCESS_ENV: 'false',
    CI: 'true'
  };
}

async function launch() {
  const sandbox = await mkdtemp(join(tmpdir(), 'trki-proof-'));
  const keepState = process.env.PROOF_KEEP_STATE === '1';
  const browser = process.env.PROOF_BROWSER_EXECUTABLE;
  try {
    const env = proofEnvironment(sandbox);
    await mkdir(env.TEMP);
    await mkdir(env.APPDATA, { recursive: true });
    await mkdir(env.LOCALAPPDATA);
    const entry = fileURLToPath(new URL('./proof.mjs', import.meta.url));
    const child = spawn(process.execPath, [entry, sandbox, ...(browser ? [resolve(browser)] : [])], {
      cwd: sandbox, env, stdio: 'inherit', windowsHide: true
    });
    const [code] = await once(child, 'close');
    process.exitCode = code ?? 1;
  } finally {
    if (keepState) {
      console.log(`Local diagnostics retained in ${sandbox}`);
    } else {
      await rm(sandbox, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    }
  }
}

if (import.meta.main) await launch();
