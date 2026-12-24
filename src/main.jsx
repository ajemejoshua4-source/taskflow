import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { supabase } from './lib/supabase.js';
import './styles.css';

const root = createRoot(document.getElementById('root'));
const presentationMode = import.meta.env.VITE_PRESENTATION_MODE === 'true';

root.render(
  <React.StrictMode>
    {supabase || presentationMode ? (
      <BrowserRouter><App /></BrowserRouter>
    ) : (
      <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
        TaskFlow is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY, then redeploy.
      </div>
    )}
  </React.StrictMode>
);
