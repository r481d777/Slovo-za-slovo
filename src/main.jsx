import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';
// шрифты подключены пакетами, поэтому работают без интернета
import '@fontsource/unbounded/800.css';
import '@fontsource/golos-text/500.css';
import '@fontsource/golos-text/700.css';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>
);
