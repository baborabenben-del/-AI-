import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {applyStudioTheme, loadStudioTheme} from './utils/theme.ts';

applyStudioTheme(loadStudioTheme());

createRoot(document.getElementById('root')!).render(<App />);
