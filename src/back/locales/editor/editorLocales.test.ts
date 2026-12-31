import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { describe, expect, it } from 'vitest';
import { localeEditorEn } from './en';
import { localeEditorKz } from './kz';
import { localeEditorRu } from './ru';
import { localeEditorUa } from './ua';

describe('editor locale indices after removing the unused-group caption key', () => {
  it('keeps the tail keys sequential and CheckKey consistent in all dictionaries', () => {
    expect(EditorLocaleKey.CmRpReplaceToHelpTitle).toBe(EditorLocaleKey.CmRpAllowSymbols + 1);
    expect(EditorLocaleKey.CmRpRegExpHelpTitle).toBe(EditorLocaleKey.CmRpReplaceToHelpTitle + 1);
    expect(EditorLocaleKey.CmRpBareNamedGroupRef).toBe(EditorLocaleKey.CmRpRegExpHelpTitle + 1);
    expect(EditorLocaleKey.CmRpUnusedNamedGroupError).toBe(EditorLocaleKey.CmRpBareNamedGroupRef + 1);
    expect(EditorLocaleKey.CmEditorRemovedComSubtitle).toBe(EditorLocaleKey.CmRpUnusedNamedGroupError + 1);
    expect(EditorLocaleKey.CmEditorToolTrackLine).toBe(EditorLocaleKey.CmEditorRemovedComSubtitle + 1);
    expect(EditorLocaleKey.CmEditorToolTrackSrc).toBe(EditorLocaleKey.CmEditorToolTrackLine + 1);
    expect(EditorLocaleKey.CmEditorToolPreviewState).toBe(EditorLocaleKey.CmEditorToolTrackSrc + 1);
    expect(EditorLocaleKey.CmEditorPlayerShown).toBe(EditorLocaleKey.CmEditorToolPreviewState + 1);
    expect(EditorLocaleKey.CmEditorPlayerHidden).toBe(EditorLocaleKey.CmEditorPlayerShown + 1);
    expect(EditorLocaleKey.CmEditorShowHiddenBlocks).toBe(EditorLocaleKey.CmEditorPlayerHidden + 1);
    expect(EditorLocaleKey.CmEditorShowHiddenBlocksShown).toBe(EditorLocaleKey.CmEditorShowHiddenBlocks + 1);
    expect(EditorLocaleKey.CmEditorShowHiddenBlocksHidden).toBe(EditorLocaleKey.CmEditorShowHiddenBlocksShown + 1);
    expect(EditorLocaleKey.CheckKey).toBe(EditorLocaleKey.CmEditorShowHiddenBlocksHidden + 1);

    [localeEditorRu, localeEditorEn, localeEditorKz, localeEditorUa].forEach(dict => {
      expect(dict[EditorLocaleKey.CheckKey]).toBe(3.16);
      expect(dict.length).toBe(EditorLocaleKey.CheckKey + 1);
    });
  });
});
