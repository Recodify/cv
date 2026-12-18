import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/index.css';
import CurriculumVitae from './features/cv/page';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <CurriculumVitae />
  </React.StrictMode>
);
