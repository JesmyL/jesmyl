import hostConfigJson from '../../../../host-config.json';
import { makeSubHost } from '../../utils/makeSubHost';

const { host, ip, timezone, subdomain } = hostConfigJson as {
  host: string;
  ip: string;
  timezone?: number;
  subdomain?: string | null;
};

export const hostConfig = {
  host,
  ip,
  timezone,
  url: `https://${host}` as const,
  subHost: makeSubHost(host, subdomain),
};
