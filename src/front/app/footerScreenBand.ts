import { addEventListenerPipe } from '#shared/lib/hookEffectPipe';

const isIosStandalone = () => 'standalone' in navigator && !!navigator.standalone;

const updateScreenBand = () => {
  const band = isIosStandalone() ? Math.round(screen.height - window.innerHeight) : 0;
  document.documentElement.style.setProperty('--screen-band', `${band > 0 ? band : 0}px`);
};

export const trackFooterScreenBand = () => {
  updateScreenBand();
  addEventListenerPipe(window, 'resize', updateScreenBand);
};
