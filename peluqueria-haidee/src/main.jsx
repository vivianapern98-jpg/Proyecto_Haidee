import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import '@fortawesome/fontawesome-free/css/all.min.css';

import './styles/base.css';
import './styles/haidee-shop.css';
import './styles/haidee-login.css';
import './styles/haidee-profile.css';
import './styles/haidee-admin.css';

import App from './App';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
