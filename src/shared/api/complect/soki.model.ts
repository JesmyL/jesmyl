import { JsonSecureString } from 'back/json-secure';
import { User } from 'node-telegram-bot-api';
import { UserAccessRightRules } from 'shared/model/index/access-rights.model';
import { DeviceId, Langi } from './enums';

export const sokiAppNames = ['index', 'cm', 'tuner', 'q', 'bible', 'storages', 'gamer', 'presentations'] as const;
export type SokiAppName = (typeof sokiAppNames)[number];

export const enum SokiError {
  InvalidToken = '#invalid_token',
}

export interface SokiVisit {
  deviceId: DeviceId;
  deviceEmoji: string;
  urls: string[];
  version: number;
  clientTm: number;
  agent: string;
  langi: Langi;
  prevLangi: Langi | nil;
}

/**
 * Структурированный отчёт об ошибке фронта. `isDuplicate` — этот клиент уже отправлял идентичную ошибку
 * (текст + стек + URL страницы) за последние 10 минут: сервер такой отчёт не сохраняет и не пушит.
 */
export interface FrontErrorReport {
  message: string;
  stack?: string;
  /** Полный текущий URL страницы (location.href) на момент создания отчёта. */
  url?: string;
  isDuplicate: boolean;
}

export interface TelegramNativeAuthUserData extends OmitOwn<User, 'language_code' | 'is_bot'> {
  auth_date?: number;
  photo_url?: string | null;
  hash?: string;
}

export type UserId = NumberBrand<'UserId'>;
export type UserLogin = StringBrand<'UserLogin'>;

export type SokiAuthLogin = UserLogin;

export type UserAuth = LocalSokiAuth;

/** @deprecated */
export interface LocalSokiAuth {
  login?: SokiAuthLogin;
  fio?: string;
  nick?: string;
  tgId?: number;
  tgAva?: string;
  email?: string;
}

export type UserInfoUnsecure = UserInfo & { uauth: UserAuth };

export type UserInfo = NullifyOptionals<{
  id: UserId;
  auth: JsonSecureString<UserAuth>;
  /** login */
  l: UserLogin;
  /** logins */
  ls?: UserLogin[];
  rights?: UserAccessRightRules;
}>;
