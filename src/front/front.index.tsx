import '#basis/config/atomaric';
import { logFrontErrors } from '#basis/lib/error-catcher';
import { renderApplication } from '#shared/lib/renders';
import { App } from '$app/App';
import React from 'react';
import { setSharedPolyfills } from 'shared/utils';
import reportWebVitals from './reportWebVitals';

// Learn more: https://bit.ly/CRA-vitals
reportWebVitals();

setSharedPolyfills();
logFrontErrors();

document.getElementById('black-bg-style')?.remove();

const htmlStyle = document.documentElement.style;
htmlStyle.setProperty('background', 'var(--color--5, #000)', 'important');
htmlStyle.setProperty('background-color', 'var(--color--5, #000)', 'important');
document.body.style.removeProperty('background');
document.body.style.removeProperty('background-color');
const root = document.getElementById('root');
root?.style.removeProperty('background');
root?.style.removeProperty('background-color');

renderApplication(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
  document.getElementById('root'),
);
