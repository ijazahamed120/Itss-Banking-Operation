import React, { useState } from 'react';
import { BrowserRouter, useLocation, useNavigate } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext.jsx';
import { AppLayout } from './components/layout/AppLayout.jsx';
import { AppRoutes } from './routes/AppRoutes.jsx';

function MainAppContent() {
  const [activeNav, setActiveNav] = useState('dashboard');

  return (
    <AppLayout activeNav={activeNav} onSelectNav={setActiveNav}>
      <AppRoutes />
    </AppLayout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <MainAppContent />
      </ToastProvider>
    </BrowserRouter>
  );
}
