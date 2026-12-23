import fs from 'fs';
import { spawn } from 'child_process';
import { hostConfig } from '../freshHostConfig';

export const initServer = async () => {
  const rawSubdomain = (
    JSON.parse(fs.readFileSync('host-config.json', 'utf8')) as { subdomain?: unknown }
  ).subdomain;
  const subdomainValue =
    typeof rawSubdomain === 'string' && rawSubdomain.length > 0 ? rawSubdomain : '';
  const script = fs
    .readFileSync('./do/setup-new-server.sh', 'utf8')
    .replace(/^Host='.*'$/m, `Host='${hostConfig.host}'`)
    .replace(/^Subdomain='.*'$/m, `Subdomain='${subdomainValue}'`);
  const targetHost = `root@${process.env.TARGET_IP || hostConfig.ip}`;

  await new Promise<void>((res, rej) => {
    const proc = spawn('ssh', [targetHost, 'bash -s'], {
      stdio: ['pipe', 'inherit', 'inherit'],
    });
    proc.on('error', error => rej(`setup-new-server.sh failed: ${error.message}`));
    proc.on('close', code => {
      if (code === 0) res();
      else rej(`setup-new-server.sh failed on the server (exit code ${code})`);
    });
    proc.stdin.on('error', () => rej('setup-new-server.sh failed: stdin closed early'));
    proc.stdin.end(script);
  });
};
