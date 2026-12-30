'use strict';

/**
 * npm ci/install on Windows cannot unlink native .node files while cms:serve holds them.
 */
if (process.platform !== 'win32') {
  process.exit(0);
}

const { execSync } = require('child_process');

let stdout = '';
try {
  stdout = execSync(
    "powershell -NoProfile -Command \"Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match 'widget-portal[\\\\/]cms' -and $_.CommandLine -match 'strapi|esbuild' } | ForEach-Object { $_.ProcessId }\"",
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
  );
} catch {
  process.exit(0);
}

const pids = stdout
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter((line) => /^\d+$/.test(line));

if (pids.length > 0) {
  console.error(
    'Stop cms:serve before installing CMS deps. Windows locks lightningcss/esbuild/better-sqlite3 (.node) and npm fails with EPERM. PIDs: ' +
      pids.join(', ')
  );
  process.exit(1);
}
