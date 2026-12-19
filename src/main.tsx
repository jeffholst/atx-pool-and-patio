import { createRoot } from 'react-dom/client'
import App from './App.tsx'
// Self-hosted Inter (variable, all weights in one file; the browser only
// downloads the subsets a page uses, normally just Latin).
import '@fontsource-variable/inter'
import './index.css'

createRoot(document.getElementById("root")!).render(<App />);
