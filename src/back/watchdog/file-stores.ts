import { FileStore } from 'back/complect/FileStore';

export const watchdogDowntimeStartedAtFileStore = new FileStore<number>('/watchdog/downtimeStartedAt', 0);
