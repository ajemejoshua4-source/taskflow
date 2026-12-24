import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { supabase, supabaseConfigError } from './lib/supabase.js';
import './styles.css';

const root = createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    {supabase ? (
      <BrowserRouter><App /></BrowserRouter>
    ) : (
      <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
        TaskFlow is not configured. {supabaseConfigError} Update the environment variables and redeploy.
      </div>
    )}
  </React.StrictMode>
);
