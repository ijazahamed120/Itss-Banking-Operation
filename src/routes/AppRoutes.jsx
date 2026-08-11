import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from '../pages/auth/LoginPage.jsx';
import { ProtectedRoute } from './ProtectedRoute.jsx';
import { ProtectedTestPage } from '../pages/dashboard/ProtectedTestPage.jsx';
import { TransactionListPage } from '../pages/transactions/TransactionListPage.jsx';
import { TransactionInvestigationPage } from '../pages/transactions/TransactionInvestigationPage.jsx';
import { ComponentShowcase } from '../pages/ComponentShowcase.jsx';
import { Unauthorized } from '../pages/errors/Unauthorized.jsx';
import { NotFound } from '../pages/errors/NotFound.jsx';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Auth Route */}
      <Route path="/login" element={<LoginPage />} />

      {/* Stage 2 Protected Default Entry: Temporary Protected Test Page */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <ProtectedTestPage />
          </ProtectedRoute>
        }
      />

      {/* E1 — Suspicious Transfer Explainer Routes */}
      <Route
        path="/transactions"
        element={
          <ProtectedRoute>
            <TransactionListPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/transactions/:id"
        element={
          <ProtectedRoute>
            <TransactionInvestigationPage />
          </ProtectedRoute>
        }
      />

      {/* Stage 1 Development Route preserved */}
      <Route path="/showcase" element={<ComponentShowcase />} />

      {/* Error & Unauthorized Routes */}
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
