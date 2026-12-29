'use strict';

const { spawn } = require('node:child_process');
const { existsSync } = require('node:fs');
const { dirname, join } = require('node:path');

const candidates = [
  join(__dirname, 'server.js'),
  join(__dirname, '.next', 'standalone', 'server.js'),
];

const file = candidates.find((path) => existsSync(path));
if (!file) {
  console.error(
    'Portal standalone server not found (server.js or .next/standalone/server.js). Run `npm run build:portal` first.',
  );
  process.exit(1);
}

process.env.PORT ||= '3400';
const child = spawn(process.execPath, [file], {
  stdio: 'inherit',
  env: process.env,
  cwd: dirname(file),
});
child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 1);
});
