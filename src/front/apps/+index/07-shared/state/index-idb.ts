import { DexieDB } from '#shared/lib/DexieDB';
import { DeviceId, IScheduleWidget, ScheduleWidgetPhotoKey } from 'shared/api';
import { UserAccessRightRules } from 'shared/model/index/access-rights.model';
import { StameskaIconName } from 'stameska-icon/pack';
import { StameskaIconPack } from 'stameska-icon/utils';
import { MyFileId } from 'x/my-files';

export interface SshConnectionRow {
  key: number;
  envelope: Uint8Array;
}

export interface SshAccountRow {
  key: number;
  name: string;
  salt: Uint8Array;
  blob: Uint8Array;
}

export interface SshOpenTabRow {
  key: number;
  savedKey: number;
  accountKey?: number;
}

interface Storage {
  lastModifiedAt: number;
  appFontFamilyId: MyFileId | null;
  appColorGamutIndex: number | null;
  deviceId: DeviceId | null;
  sshVaultSalt: Uint8Array | null;
  myAccessRightRules: UserAccessRightRules;

  schs: IScheduleWidget[];
  schedulePhotos: { key: ScheduleWidgetPhotoKey; src: string }[];
  iconPacks: { key: StameskaIconName; pack: StameskaIconPack }[];
  sshConnections: SshConnectionRow[];
  sshAccounts: SshAccountRow[];
  sshOpenTabs: SshOpenTabRow[];
}

class IndexIDB extends DexieDB<Storage> {
  constructor() {
    super(
      'index',
      {
        lastModifiedAt: [0],
        appFontFamilyId: [null],
        appColorGamutIndex: [null],
        deviceId: [null],
        sshVaultSalt: [null],
        myAccessRightRules: [{}],

        schs: {
          w: '++',
          isRemoved: true,
        },
        schedulePhotos: {
          key: '++',
        },
        iconPacks: {
          key: '++',
        },
        sshConnections: {
          key: '++',
        },
        sshAccounts: {
          key: '++',
        },
        sshOpenTabs: {
          key: '++',
          savedKey: true,
          accountKey: true,
        },
      },
      4,
    );
  }
}

export const indexIDB = new IndexIDB();
