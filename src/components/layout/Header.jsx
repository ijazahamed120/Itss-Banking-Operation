import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, Bell, Shield, ChevronDown, LogOut, Building2 } from 'lucide-react';
import { USER_ROLES } from '../../utils/constants.js';
import { ROLE_CONFIG } from '../../config/roles.js';

export function Header({
  currentUser = { name: 'Sarah Jenkins', role: USER_ROLES.COMPLIANCE_OFFICER },
  onRoleChange,
  onLogout,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const navTabs = [
    { label: 'Dashboard', path: '/' },
    { label: 'Suspicious Transfers', path: '/transactions' },
    { label: 'KYC Profiles', path: '/customers' },
    { label: 'Loan Assessments', path: '/loans' },
    { label: 'Payee Risk Notes', path: '/payees' },
    { label: 'Audit & Reports', path: '/reports' },
  ];

  return (
    <header className="h-16 bg-white border-b border-[#E2E8F0] px-6 flex items-center justify-between sticky top-0 z-30 corporate-card-shadow">
      {/* Left Brand Identity */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
          <div className="p-1.5 bg-[#0B192C] rounded-md text-white">
            <Building2 className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-sm tracking-tight text-[#0B192C] leading-none">
              ITSS BANKING
            </span>
            <span className="text-[9px] text-[#0F766E] font-bold tracking-wider uppercase mt-0.5">
              Ops & Compliance
            </span>
          </div>
        </div>

        {/* Primary Header Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 border-l border-[#E2E8F0] pl-6">
          {navTabs.map((tab) => {
            const isActive = location.pathname === tab.path || (tab.path !== '/' && location.pathname.startsWith(tab.path));
            return (
              <button
                key={tab.path}
                onClick={() => navigate(tab.path)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#0B192C] text-white shadow-xs'
                    : 'text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Global Search */}
        <div className="relative hidden md:block w-56">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            placeholder="Search TXN, Customer..."
            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md pl-8 pr-3 py-1 text-xs text-[#0F172A] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#0B192C] transition-all"
          />
        </div>

        {/* Role Selector Simulator */}
        <div className="flex items-center gap-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-2.5 py-1">
          <Shield className="w-3.5 h-3.5 text-[#0B192C]" />
          <span className="text-[11px] text-[#64748B] font-medium hidden sm:inline">Role:</span>
          <select
            value={currentUser.role}
            onChange={(e) => onRoleChange && onRoleChange(e.target.value)}
            className="bg-transparent text-xs font-bold text-[#0F172A] focus:outline-none cursor-pointer"
          >
            {Object.keys(USER_ROLES).map((roleKey) => (
              <option key={roleKey} value={roleKey}>
                {ROLE_CONFIG[roleKey]?.name || roleKey}
              </option>
            ))}
          </select>
        </div>

        {/* Notifications Icon */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-1.5 text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 rounded-md relative transition-colors cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-600 rounded-full ring-2 ring-white" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl border border-[#E2E8F0] corporate-card-shadow p-3 z-40 text-xs">
              <h4 className="font-bold text-[#0F172A] border-b border-[#E2E8F0] pb-2 mb-2">
                Compliance System Alerts (2)
              </h4>
              <div className="space-y-2">
                <div className="p-2 bg-red-50/80 rounded-lg border border-red-200 text-red-900">
                  <p className="font-bold text-[11px]">Critical Risk Transfer Flagged</p>
                  <p className="text-[10px] text-red-700 mt-0.5">TXN FT900002 &bull; ₹11,51,342.19 to OFFSHORE.X</p>
                </div>
                <div className="p-2 bg-amber-50/80 rounded-lg border border-amber-200 text-amber-900">
                  <p className="font-bold text-[11px]">KYC Re-verification Due</p>
                  <p className="text-[10px] text-amber-700 mt-0.5">17 Customers with expired KYC</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 pl-2 border-l border-[#E2E8F0] hover:opacity-90 focus:outline-none cursor-pointer"
          >
            <div className="w-7 h-7 rounded-full bg-[#0B192C] text-white flex items-center justify-center font-bold text-xs shadow-xs">
              {currentUser.name ? currentUser.name.split(' ').map((n) => n[0]).join('') : 'US'}
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-bold text-[#0F172A] leading-tight">{currentUser.name}</span>
              <span className="text-[10px] text-[#64748B] font-medium">
                {ROLE_CONFIG[currentUser.role]?.name || currentUser.role}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-[#E2E8F0] corporate-card-shadow p-2 z-50 text-xs space-y-1">
              <div className="px-3 py-2 border-b border-[#E2E8F0]">
                <p className="font-bold text-[#0F172A]">{currentUser.name}</p>
                <p className="text-[10px] text-[#64748B]">{currentUser.email || 'Internal User'}</p>
                <span className="inline-block mt-1 text-[9px] font-mono font-bold px-1.5 py-0.5 bg-slate-100 text-slate-800 rounded">
                  {currentUser.role}
                </span>
              </div>

              {onLogout && (
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    onLogout();
                  }}
                  className="w-full px-3 py-2 text-left text-red-700 hover:bg-red-50 rounded-lg flex items-center gap-2 font-bold transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 text-red-600" />
                  Sign Out
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
