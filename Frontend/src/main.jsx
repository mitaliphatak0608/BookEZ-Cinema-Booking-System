import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Use './' because these files are in the same folder as main.jsx
import './index.css' 
import App from './App.jsx' 

import 'bootstrap/dist/css/bootstrap.min.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)