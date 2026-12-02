import { electronAppName } from 'electron-app/src/lib';
import fs from 'fs';
import { hostConfig } from 'shared/api';
import { Do } from 'shared/enums';
import { checkIsStartsWith } from 'shared/utils/checkIs';
import { checkIsEq } from 'shared/utils/checkIsEq';
import { objectKeys } from 'shared/utils/object.utils';
import { stameskaIconPack } from 'stameska-icon/pack';
import { deployPathsBasicDict } from '../../paths.basic';
import { indexStameskaIconsFileStore, valuesFileStore } from './apps/index/file-stores';
import { backConfig } from './config/backConfig';
import { hostCwdOptions, systemdPath } from './const';
import { lazyEnvJson } from './envJson';
import { emailerConfigFileStorage } from './sides/emailer/file-stores';
import { makeCertBotFilePath } from './utils';
import {
  makeCyanLogText,
  makeGreenLogText,
  makeRedLogText,
  makeYellowLogText,
  rewriteAndDo,
  runCommand,
} from './utils.exec';

export const initBack = async (isInitialize = false) => {
  const { DB_USER, DB_NAME, DB_PASSWORD, DB_PORT, hostRootDir, envFilePath, subHost } = lazyEnvJson();

  fs.mkdirSync(systemdPath, { recursive: true });
  fs.mkdirSync(hostRootDir, { recursive: true });

  objectKeys({ ...deployPathsBasicDict, down: '' }).forEach(dir => {
    const cleanDir = checkIsStartsWith(dir, '/') ? dir : (`/${dir}` as const);
    fs.mkdirSync(`${hostRootDir}${cleanDir}`, { recursive: true });
  });

  try {
    await runCommand(`sudo chmod 755 ${hostRootDir}/`, 'root chmod');
    await runCommand(`sudo chmod 600 ${envFilePath}`, 'secure env json');
  } catch {
    //
  }

  try {
    await rewriteAndDo(
      '/etc/logrotate.d/rsyslog',
      `/var/log/syslog
/var/log/mail.log
/var/log/kern.log
/var/log/auth.log
/var/log/user.log
/var/log/cron.log
{
  su root syslog
  size 50M
  rotate 2
  missingok
  notifempty
  compress
  delaycompress
  sharedscripts
  postrotate
    /usr/lib/rsyslog/rsyslog-rotate
  endscript
}`,
      async () => {
        await runCommand('sudo logrotate -f /etc/logrotate.d/rsyslog');
        await runCommand('sudo sed -i "s/#SystemMaxUse=/SystemMaxUse=100M/g" /etc/systemd/journald.conf');
        await runCommand('sudo sed -i "s/SystemMaxUse=.*/SystemMaxUse=100M/g" /etc/systemd/journald.conf');
        await runCommand('sudo systemctl restart systemd-journald');
        await runCommand('sudo journalctl --vacuum-size=100M');
      },
    );
  } catch {
    //
  }
  try {
    await rewriteAndDo(
      `${systemdPath}/jesmyl_soki.service`,
      `
[Unit]
Description=The Soki Service

[Service]
Restart=on-failure
RestartSec=5s
WorkingDirectory=${hostRootDir}
ExecStart=node --max-old-space-size=450 ${hostRootDir}/back.index.cjs
StandardOutput=journal
StandardError=journal
LogRateLimitIntervalSec=30s
LogRateLimitBurst=1000
MemoryMax=550M
MemoryHigh=500M`,
      () => runCommand('sudo systemctl daemon-reload'),
    );
  } catch {
    //
  }

  try {
    await rewriteAndDo(
      `${systemdPath}/jesmyl_ssh.service`,
      `
[Unit]
Description=The Ssh Bridge Service
StartLimitIntervalSec=0

[Service]
Restart=always
RestartSec=5s
WorkingDirectory=${hostRootDir}
ExecStart=node --max-old-space-size=250 ${hostRootDir}/ssh-bridge.index.cjs
StandardOutput=journal
StandardError=journal
LogRateLimitIntervalSec=30s
LogRateLimitBurst=1000
MemoryMax=250M
MemoryHigh=200M`,
      () => runCommand('sudo systemctl daemon-reload'),
    );
  } catch {
    //
  }

  try {
    await runCommand('sudo systemctl enable --now jesmyl_ssh');
  } catch {
    //
  }

  try {
    await runCommand(
      `crontab -l 2>/dev/null | grep -qF 'watchdog.index.cjs' || { (crontab -l 2>/dev/null; echo '#Ansible: jesmyl watchdog notify'; echo '4,14,24,34,44,54 * * * * node ${hostRootDir}/watchdog.index.cjs >> ${hostRootDir}/watchdog.log 2>&1') | crontab -; }`,
    );
  } catch {
    //
  }

  const fusers = 'fuser -k 443/tcp & fuser -k 80/tcp & fuser -k 4446/tcp';

  const scripts = {
    scripts: {
      relog: `${fusers} & node ${hostRootDir}/back.index.cjs`,
      're-start': `${fusers} & systemctl restart jesmyl_soki`,
      'ssh-restart': 'fuser -k 8443/tcp & systemctl restart jesmyl_ssh',
      're-status': 'systemctl status jesmyl_soki',
    },
  };

  try {
    await rewriteAndDo('/package.json', JSON.stringify(scripts, null, 2));
  } catch {
    //
  }

  await rewriteAndDo(
    `${hostRootDir}/package.json`,
    JSON.stringify(
      {
        name: 'back',
        version: '1.0.0',
        description: '',
        main: 'index.js',
        keywords: [],
        author: '',
        license: 'ISC',
        ...scripts,
        dependencies: {
          ws: '^8.18.3',
          postgres: '^3.4.9',
          jsonwebtoken: '^9.0.2',
          'node-schedule': '^2.1.1',
          'web-push': '^3.6.7',
          'drizzle-orm': '^0.45.2',
          'drizzle-kit': '^0.31.10',
          ssh2: '^1.17.0',
        },
      },
      null,
      2,
    ),
  );

  if (!backConfig.isTest && !fs.existsSync(`${hostRootDir}/apps/bible/rst.json`)) {
    console.error(makeRedLogText('Перевод Библии RST не загружен на сервер'));
    process.exit(0);
  }

  if (!Do.It) {
    await runCommand('sudo apt update', '', hostCwdOptions);
    await runCommand('sudo apt install -y postgresql postgresql-contrib', '', hostCwdOptions);
    await runCommand('sudo systemctl enable --now postgresql', '', hostCwdOptions);
  }

  if (Do.It) {
    console.info(makeCyanLogText('[Процесс] Проверка и настройка локального PostgreSQL...'));

    try {
      await runCommand(
        `sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD '${DB_PASSWORD}';"`,
        'alter user with password',
      );
      await runCommand(
        `sudo -u postgres psql -lqt | cut -d \\| -f 1 | grep -qw ${DB_NAME} || sudo -u postgres psql -c "CREATE DATABASE ${DB_NAME} OWNER ${DB_USER};"`,
      );

      const pgHbaPath = '/etc/postgresql/*/main/pg_hba.conf';
      await runCommand(`echo "host all all 127.0.0.1/32 md5" | sudo tee -a ${pgHbaPath} > /dev/null`);
      await runCommand(`echo "host all all ::1/128 md5" | sudo tee -a ${pgHbaPath} > /dev/null`);
      await runCommand('sudo systemctl restart postgresql');
    } catch (error) {
      console.error(makeRedLogText('[Ошибка] Не удалось настроить базу данных и авторизацию'));
      console.error(error);
    }

    if (DB_PORT !== '5432') {
      try {
        await runCommand(`sudo sed -i "s/#port = 5432/port = ${DB_PORT}/g" /etc/postgresql/*/main/postgresql.conf`);
        await runCommand(`sudo sed -i "s/port = .*/port = ${DB_PORT}/g" /etc/postgresql/*/main/postgresql.conf`);
        await runCommand('sudo systemctl restart postgresql');
      } catch {
        //
      }
    }

    console.info(makeGreenLogText('[Успешно] Локальная база PostgreSQL готова к работе'));
  }

  if (!backConfig.isTest)
    try {
      const swapCheck = await runCommand('swapon --show');
      if (!swapCheck.includes('/swapfile')) {
        console.info(makeCyanLogText('[Процесс] Настройка SWAP файла на 2 ГБ...'));
        await runCommand('sudo fallocate -l 2G /swapfile');
        await runCommand('sudo chmod 600 /swapfile');
        await runCommand('sudo mkswap /swapfile');
        await runCommand('sudo swapon /swapfile');
        await runCommand('echo "/swapfile none swap sw 0 0" | sudo tee -a /etc/fstab');
        console.info(makeGreenLogText('[Успешно] SWAP файл успешно подключен'));
      }
    } catch {
      console.error(makeYellowLogText('[Ошибка] Не удалось автоматически настроить SWAP'));
    }

  if (isInitialize) {
    if (!fs.existsSync(`${hostRootDir}/node_modules`)) {
      await runCommand(`npm i --prefix ${hostRootDir}/`);
    }

    if (indexStameskaIconsFileStore.getValue() == null) indexStameskaIconsFileStore.setValue(stameskaIconPack);

    valuesFileStore.setValue(prev => {
      const news = {
        ...prev,
        // chatUrl: '',
        // iconSearchLink: '',
        desktopLinuxDownLink: `${hostConfig.url}/down/${electronAppName}.AppImage`,
        desktopWindowsDownLink: `${hostConfig.url}/down/${electronAppName}.exe`,
      };

      return checkIsEq(prev, news) ? prev : news;
    });

    // generate password in https://id.yandex.ru/security/app-passwords
    // Некоторые хостинги блокируют 465 порт! Нужно разблочить!!!
    emailerConfigFileStorage.setValue(prev => {
      const news = {
        ...prev,
      };

      return checkIsEq(prev, news) ? prev : news;
    });

    if (!fs.existsSync(makeCertBotFilePath('fullchain'))) {
      await runCommand(`sudo apt update`);
      await runCommand(`sudo apt install certbot`);
      await runCommand(`sudo certbot certonly --standalone -d ${hostConfig.host}`);
      await runCommand(
        `(crontab -l 2>/dev/null; echo '0 3 * * 1 certbot renew --pre-hook "systemctl stop jesmyl_soki" --post-hook "systemctl start jesmyl_soki"') | crontab -`,
      );
    }

    if (subHost && !fs.existsSync(makeCertBotFilePath('fullchain', subHost))) {
      await runCommand(`sudo apt update`);
      await runCommand(`sudo apt install certbot`);
      await runCommand(`sudo certbot certonly --standalone -d ${subHost}`);
    }

    process.exit(1);
  }
};
