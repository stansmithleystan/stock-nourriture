import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
// Fond sombre provisoire (index.html) le temps que le JS arrive : l'écran de chargement prend le relais.
document.body.style.background = '';
