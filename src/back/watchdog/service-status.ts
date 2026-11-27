import { exec } from 'child_process';
import { watchdogServiceName } from './model';

export const isWatchdogServiceActive = () =>
  new Promise<boolean>(resolve => {
    exec(`systemctl is-active --quiet ${watchdogServiceName}`, error => resolve(!error));
  });
