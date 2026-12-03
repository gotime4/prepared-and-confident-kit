import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import AppErrorBoundary from './components/AppErrorBoundary'

createRoot(document.getElementById("root")!).render(<AppErrorBoundary><App /></AppErrorBoundary>);

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch((error) => {
      console.error("Offline support could not be enabled:", error);
    });
  });
}
