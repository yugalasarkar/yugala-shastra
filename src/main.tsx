import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import '@fontsource/tiro-devanagari-sanskrit/devanagari-400.css';
import '@fontsource/tiro-bangla/bengali-400.css';
import '@fontsource-variable/newsreader';
import './index.css';
import './editorial.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if ('serviceWorker' in navigator) {
  void navigator.serviceWorker.getRegistration('/').then(registration => { if (registration) return registration.update(); }).catch(() => {});
}
