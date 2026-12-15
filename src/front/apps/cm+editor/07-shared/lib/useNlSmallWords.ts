import { makeToastKOMoodConfig } from '#shared/ui/modal';
import { cmEditorClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

let wordsCache: string[] | nil = null;
let wordsPromise: Promise<string[]> | nil = null;

const takeNlSmallWords = () => {
  if (wordsCache) return Promise.resolve(wordsCache);

  return (wordsPromise ??= cmEditorClientTsjrpcMethods
    .getNlSmallWords()
    .then(words => (wordsCache = words))
    .catch(error => {
      wordsPromise = null;
      throw error;
    }));
};

export const useNlSmallWords = () => {
  const [words, setWords] = useState(wordsCache);

  useEffect(() => {
    if (wordsCache) return;

    let isActual = true;
    takeNlSmallWords()
      .then(words => {
        if (isActual) setWords(words);
      })
      .catch(error => {
        if (isActual) toast('' + error, makeToastKOMoodConfig());
      });

    return () => {
      isActual = false;
    };
  }, []);

  return words;
};
