import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles/globals.css'
import { seedDefaultData } from './lib/db.js'

async function init() {
  try {
    await seedDefaultData()
  } catch (err) {
    console.warn('Seed failed (may already exist):', err)
  }

  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  )
}

init()
