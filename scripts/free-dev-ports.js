'use strict';

/**
 * Drop leftover listeners on the local portal/CMS/data-service ports.
 * Windows does not reliably kill Strapi's cluster worker when concurrently
 * SIGTERMs `npm run cms:serve`, so the next serve:all hits EADDRINUSE on 3401.
 */
const { execSync } = require('child_process');

const PORTS = [3400, 3401, 3402, 3403];

function unique(values) {
  return [...new Set(values)];
}

function parsePids(stdout) {
  return unique(
    String(stdout)
      .split(/\s+/)
      .map((token) => token.trim())
      .filter((token) => /^\d+$/.test(token))
      .map(Number)
      .filter((pid) => pid > 4 && pid !== process.pid)
  );
}

function execCapture(command) {
  try {
    return execSync(command, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch {
    return '';
  }
}

function listenPids(port) {
  if (process.platform === 'win32') {
    return parsePids(
      execCapture(
        `powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue | ForEach-Object { $_.OwningProcess }"`
      )
    );
  }

  return parsePids(execCapture(`lsof -tiTCP:${port} -sTCP:LISTEN`));
}

function leftoverStrapiPids() {
  if (process.platform === 'win32') {
    return parsePids(
      execCapture(
        "powershell -NoProfile -Command \"Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match 'widget-portal[\\\\/]cms' -and $_.CommandLine -match 'strapi' } | ForEach-Object { $_.ProcessId }\""
      )
    );
  }

  return parsePids(execCapture("pgrep -f 'widget-portal/.*/strapi'"));
}

function killPid(pid) {
  try {
    if (process.platform === 'win32') {
      execSync(`taskkill /PID ${pid} /T /F`, { stdio: 'ignore' });
    } else {
      process.kill(pid, 'SIGKILL');
    }
    console.log(`[free-dev-ports] killed pid ${pid}`);
  } catch {
    // process already gone
  }
}

const pids = unique([...PORTS.flatMap(listenPids), ...leftoverStrapiPids()]);

for (const pid of pids) {
  killPid(pid);
}
