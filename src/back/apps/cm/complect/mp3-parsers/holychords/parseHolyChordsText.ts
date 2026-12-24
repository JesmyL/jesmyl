import { HTMLElement } from 'node-html-parser';
import { makeRegExp } from 'regexpert';

export const parseHolyChordsText = (root: HTMLElement) =>
  root.querySelector('pre#music_text')?.innerHTML.replace(makeRegExp('/<(\\/ ?)?br( ?\\/)?>/g'), '\n') ?? '';
