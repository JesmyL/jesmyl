import { PointerEvent, useCallback, useEffect, useRef } from 'react';
import { checkIsNil } from 'shared/utils/checkIs';

const holdDelayMs = 300;
const moveTolerancePx = 24;

type PressOptions = { onTap: () => void; onHold: () => void; isHoldEnabled: boolean };

export const useCmEditorComAudioAddMarkPress = ({ onTap, onHold, isHoldEnabled }: PressOptions) => {
  const timerRef = useRef<ReturnType<typeof setTimeout> | nil>(null);
  const startPointRef = useRef<{ x: number; y: number } | nil>(null);
  const isHoldFiredRef = useRef(false);

  const cancelPress = useCallback(() => {
    startPointRef.current = null;
    if (checkIsNil(timerRef.current)) return;

    clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  useEffect(() => cancelPress, [cancelPress]);

  const onPointerDown = (event: PointerEvent) => {
    cancelPress();
    startPointRef.current = { x: event.clientX, y: event.clientY };
    isHoldFiredRef.current = false;
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      isHoldFiredRef.current = true;
      if (isHoldEnabled) onHold();
    }, holdDelayMs);
  };

  const onPointerMove = (event: PointerEvent) => {
    const startPoint = startPointRef.current;
    if (checkIsNil(startPoint) || checkIsNil(timerRef.current)) return;
    if (Math.hypot(event.clientX - startPoint.x, event.clientY - startPoint.y) > moveTolerancePx) cancelPress();
  };

  const onPointerUp = () => {
    const isPress = !checkIsNil(startPointRef.current);
    const isHoldFired = isHoldFiredRef.current;
    cancelPress();
    if (isPress && !isHoldFired) onTap();
  };

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: cancelPress, onPointerLeave: cancelPress };
};
