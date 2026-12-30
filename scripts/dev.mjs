// Development: rebuilds the web app on change and runs the API (which serves the build) on :5173.
// Refresh the browser after a rebuild.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const env = { ...process.env, PORT: process.env.PORT ?? '5173', PUBLIC_SITE_URL: process.env.PUBLIC_SITE_URL ?? 'http://localhost:5173', NODE_ENV: 'development' };

const procs = [
  spawn(process.execPath, ['scripts/build.mjs', '--watch'], { cwd: path.join(root, 'apps/web'), stdio: 'inherit', env }),
  spawn(process.execPath, ['--import', 'tsx', '--watch', 'src/server.ts'], { cwd: path.join(root, 'apps/api'), stdio: 'inherit', env }),
];
const stop = () => procs.forEach((p) => p.kill('SIGTERM'));
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
