import { useNavigate, useSearch } from '@tanstack/react-router';
import { useCallback } from 'react';
import { CmAudioTail } from 'shared/api';

export const useCmEditorComSrcSearchParam = () => {
  const { src } = useSearch({ from: '/cm/edit/coms/$comw/$tab/' });
  const navigate = useNavigate();

  const setSrc = useCallback(
    (nextSrc: CmAudioTail | nil) =>
      navigate({
        to: '.',
        replace: true,
        search: prev => {
          if (nextSrc != null) return { ...prev, src: nextSrc };

          const nextSearch = { ...prev };
          delete nextSearch.src;

          return nextSearch;
        },
      }),
    [navigate],
  );

  return { src: src ?? null, setSrc };
};
