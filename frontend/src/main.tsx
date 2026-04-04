import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { swService } from './services/swService';

// Register service worker
if (import.meta.env.PROD) {
  swService.register().then((registration) => {
    if (registration) {
      console.log('PWA ready: Service Worker registered');
      
      // Check for updates every minute
      swService.startUpdateCheck(60000);
    }
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
