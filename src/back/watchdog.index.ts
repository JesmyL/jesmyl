import { watchdogDowntimeStartedAtFileStore } from 'back/watchdog/file-stores';
import { informAboutServiceDowntime } from 'back/watchdog/inform';
import { restartIfLongNightDowntime } from 'back/watchdog/night-restart';
import { isWatchdogServiceActive } from 'back/watchdog/service-status';

const checkServiceDowntime = async () => {
  if (await isWatchdogServiceActive()) {
    if (watchdogDowntimeStartedAtFileStore.getValue()) watchdogDowntimeStartedAtFileStore.setValue(0);
    return;
  }

  const storedStartedAt = watchdogDowntimeStartedAtFileStore.getValue();
  const startedAt = storedStartedAt || Date.now();

  if (!storedStartedAt) watchdogDowntimeStartedAtFileStore.setValue(startedAt);

  const downtimeMinutes = Math.round((Date.now() - startedAt) / 60_000);

  await restartIfLongNightDowntime(downtimeMinutes);
  await informAboutServiceDowntime(downtimeMinutes);
};

const main = async () => {
  try {
    await checkServiceDowntime();
  } catch (error) {
    console.error('Watchdog check error', error);
  } finally {
    process.exit(0);
  }
};

void main();
