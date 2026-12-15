import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { registerServiceWorker } from './sw/register.js';
import './index.css';

createRoot(document.getElementById('root')).render(<App />);
registerServiceWorker();
