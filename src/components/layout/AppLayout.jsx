import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Header } from './Header.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { ShieldCheck, FileText, ArrowUpRight } from 'lucide-react';

export function AppLayout({ children }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const activeUser = auth?.user;
  const currentUser = activeUser || { name: 'Sarah Jenkins', role: 'COMPLIANCE_OFFICER' };

  const isOperationalPage = location.pathname.startsWith('/transactions');

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans">
      {/* Top Corporate Banking Header */}
      <Header currentUser={currentUser} onLogout={auth?.logout} />

      {/* Slim Secondary Sub-Navigation for Operational Pages */}
      {isOperationalPage && (
        <div className="bg-[#0B192C] text-white px-6 sm:px-8 py-2.5 flex items-center justify-between text-xs border-b border-[#1E3A5F] shadow-2xs">
          <div className="flex items-center gap-4">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-teal-300 bg-teal-900/60 px-2 py-0.5 rounded border border-teal-700">
              Operations Sub-Console
            </span>
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={() => navigate('/transactions')}
                className={`px-2.5 py-1 rounded font-bold transition-all cursor-pointer ${
                  location.pathname === '/transactions' ? 'bg-white/20 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                E1 Transfers Ledger
              </button>
              <span className="text-slate-600">&bull;</span>
              <button
                disabled
                className="px-2.5 py-1 text-slate-500 font-semibold opacity-50 cursor-not-allowed"
              >
                E2 KYC Profiles
              </button>
              <span className="text-slate-600">&bull;</span>
              <button
                disabled
                className="px-2.5 py-1 text-slate-500 font-semibold opacity-50 cursor-not-allowed"
              >
                E3 Loan Assessments
              </button>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 text-[11px] text-slate-300">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
            <span>Assigned Role: <strong className="text-white font-mono">{currentUser.role}</strong></span>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-10 max-w-7xl w-full mx-auto space-y-8">{children}</main>

      {/* Corporate Footer */}
      <footer className="bg-white border-t border-[#E2E8F0] px-6 sm:px-8 py-6 text-xs text-[#64748B] mt-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#0B192C]">ITSS BANKING OPERATIONS & COMPLIANCE</span>
            <span className="text-slate-400">&bull;</span>
            <span>Internal Compliance System</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span>Verified Ledger Data</span>
            <span>Grounded AI Explainer</span>
            <span>Stage 3 &bull; E1 Active</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
