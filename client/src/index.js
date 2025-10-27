import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { init } from '@emailjs/browser';
import './index.css';
import App from './App';

// Initialize EmailJS with your public key
init('AG6aJvLmT61epE5-B');

const container = document.getElementById('root');
const root = createRoot(container);

root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
