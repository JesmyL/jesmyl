import { parse } from 'node-html-parser';
import { CmMp3PageParser } from '../model';
import { extractHolyChordsLinks } from './extractHolyChordsLinks';
import { parseHolyChordsText } from './parseHolyChordsText';

export const parseHolyChordsPage: CmMp3PageParser = ({ src, html, origin }) => {
  const root = parse(html);

  return {
    links: extractHolyChordsLinks(root, src, origin),
    text: parseHolyChordsText(root),
  };
};
