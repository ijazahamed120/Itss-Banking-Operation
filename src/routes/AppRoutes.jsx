import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ComponentShowcase } from '../pages/ComponentShowcase.jsx';

export function AppRoutes() {
  return (
    <Routes>
      {/* Stage 1 Default Entry: Component Showcase */}
      <Route path="/" element={<ComponentShowcase />} />
      <Route path="/showcase" element={<ComponentShowcase />} />

      {/* Stage 1 Placeholders for future stage routes */}
      <Route path="/dashboard" element={<ComponentShowcase />} />
      <Route path="/transactions" element={<ComponentShowcase />} />
      <Route path="/customers" element={<ComponentShowcase />} />
      <Route path="/loans" element={<ComponentShowcase />} />
      <Route path="/payees" element={<ComponentShowcase />} />
      <Route path="/reports" element={<ComponentShowcase />} />
      <Route path="/settings" element={<ComponentShowcase />} />

      {/* Fallback to Showcase */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
