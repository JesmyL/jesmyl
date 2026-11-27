import { backConfig } from 'back/config/backConfig';
import { runCommand } from 'back/utils.exec';
import { hostConfig } from 'shared/api/complect/hostConfig';
import { nightRestartEndHour, nightRestartStartHour, restartAfterMinutes, watchdogServiceName } from './model';

const isNightHour = (hour: number) => hour >= nightRestartStartHour || hour < nightRestartEndHour;

export const restartIfLongNightDowntime = async (downMinutes: number) => {
  if (backConfig.isTest) return;
  if (downMinutes < restartAfterMinutes) return;

  const timezone = hostConfig.timezone;
  if (timezone == null) throw 'The site timezone offset is not set in host-config.json';

  const timezoneOffsetMinutes = timezone * 60;
  const now = new Date();
  const utcMinutesOfDay = now.getUTCHours() * 60 + now.getUTCMinutes();
  const localMinutesOfDay = (((utcMinutesOfDay + timezoneOffsetMinutes) % 1440) + 1440) % 1440;
  const localHour = Math.floor(localMinutesOfDay / 60);

  if (!isNightHour(localHour)) return;

  try {
    await runCommand(`systemctl restart ${watchdogServiceName}`, 'Restart service after night downtime');
  } catch (error) {
    console.error('Watchdog night restart error', error);
  }
};
