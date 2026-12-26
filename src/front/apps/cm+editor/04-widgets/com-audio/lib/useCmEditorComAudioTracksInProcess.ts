import { useRef, useState } from 'react';
import { CmAudioSrc } from 'shared/api';

export const useCmEditorComAudioTracksInProcess = () => {
  const [tracksInProcess, setTracksInProcess] = useState<CmAudioSrc[]>([]);
  const tracksInProcessRef = useRef<Set<CmAudioSrc>>(new Set());

  const toggle = async (src: CmAudioSrc, onToggle: () => Promise<unknown>) => {
    if (tracksInProcessRef.current.has(src)) return;

    tracksInProcessRef.current.add(src);
    setTracksInProcess(prev => prev.concat(src));

    try {
      await onToggle();
    } finally {
      tracksInProcessRef.current.delete(src);
      setTracksInProcess(prev => prev.filter(s => s !== src));
    }
  };

  return { tracksInProcess, toggle };
};
