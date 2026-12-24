import { HTMLElement } from 'node-html-parser';
import { decodeHolyChordsAudioPath } from './decodeHolyChordsAudioPath.utils';
import { extractHolyChordsPageId } from './extractHolyChordsPageId.utils';

const resolveHolyChordsLink = (value: string, origin: string) => {
  try {
    return new URL(value, origin).toString();
  } catch {
    return null;
  }
};

export const extractHolyChordsLinks = (root: HTMLElement, src: string, origin: string) => {
  const links = new Set<string>();
  const addLink = (value: string | null) => {
    if (!value) return;
    const resolved = resolveHolyChordsLink(value, origin);
    if (resolved) links.add(resolved);
  };

  root.querySelectorAll('[data-af][data-ak]').forEach(el => {
    const af = el.getAttribute('data-af');
    const ak = el.getAttribute('data-ak');
    if (!af || !ak) return;

    const decoded = decodeHolyChordsAudioPath(af, ak);
    if (!decoded.startsWith('/') && !decoded.startsWith('http')) return;
    addLink(decoded);
  });

  const pageId = extractHolyChordsPageId(src);
  if (pageId) {
    root.querySelectorAll('[data-audio-file]').forEach(el => {
      if (el.getAttribute('data-audio-id') !== pageId) return;
      const audioFile = el.getAttribute('data-audio-file');
      if (!audioFile?.trim()) return;
      addLink(audioFile);
    });
  }

  return Array.from(links);
};
