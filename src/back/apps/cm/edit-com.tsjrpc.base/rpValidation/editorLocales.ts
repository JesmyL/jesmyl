import { localeEditorEn } from 'back/locales/editor/en';
import { localeEditorKz } from 'back/locales/editor/kz';
import { localeEditorRu } from 'back/locales/editor/ru';
import { localeEditorUa } from 'back/locales/editor/ua';
import { Langi } from 'shared/api';

export const editorLocales = {
  [Langi.Ru]: localeEditorRu,
  [Langi.Ua]: localeEditorUa,
  [Langi.Kz]: localeEditorKz,
  [Langi.En]: localeEditorEn,
};
