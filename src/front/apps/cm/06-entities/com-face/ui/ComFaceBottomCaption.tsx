import { ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';

export const CmComFaceBottomCaption = ({ className, children }: { className?: string; children: ReactNode }) => (
  <div
    className={twMerge('text-[.7em] absolute -bottom-[.5em] left-[64px] truncate max-w-[calc(100%-105px)]', className)}
  >
    {children}
  </div>
);
