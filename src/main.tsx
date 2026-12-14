import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import 'lenis/dist/lenis.css';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { MotionPreferenceProvider, initMotionAttribute } from './components/Experience.tsx';
import './index.css';

initMotionAttribute();

createRoot(document.getElementById('root')!).render(
  <MotionPreferenceProvider>
    <App />
  </MotionPreferenceProvider>
);
