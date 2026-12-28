import { HttpNumLeadLink } from 'shared/api';
import { resolveDownloadedAudioLink } from './resolveDownloadedAudioLink';

/** Скачивает аудио при необходимости, регистрирует ссылку в таблице и возвращает md5-хэш файла. */
export const downloadCmAudioFile = async (numLeadLink: HttpNumLeadLink, title?: string): Promise<string> =>
  (await resolveDownloadedAudioLink(numLeadLink, title)).md5;
