import React, { useState } from 'react';
import { Search, Bell, Shield, User, ChevronDown, LogOut } from 'lucide-react';
import { USER_ROLES } from '../../utils/constants.js';
import { ROLE_CONFIG } from '../../config/roles.js';

export function Header({
  currentUser = { name: 'Sarah Jenkins', role: USER_ROLES.COMPLIANCE_OFFICER },
  onRoleChange,
  onLogout,
}) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  return (
    <header className="h-16 bg-white border-b border-[#E2E5EA] px-6 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
      {/* Search Foundation */}
      <div className="flex items-center gap-3 w-96">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]" />
          <input
            type="text"
            placeholder="Global search (TXN, Customer ID, Account #)..."
            className="w-full bg-[#F7F8FA] border border-[#E2E5EA] rounded-md pl-9 pr-3 py-1.5 text-xs text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Role Selector Simulator for Stage 1 Testing */}
        <div className="flex items-center gap-2 bg-[#F7F8FA] border border-[#E2E5EA] rounded-md px-2.5 py-1">
          <Shield className="w-3.5 h-3.5 text-[#1E3A5F]" />
          <span className="text-xs text-[#6B7280] font-medium">Role:</span>
          <select
            value={currentUser.role}
            onChange={(e) => onRoleChange && onRoleChange(e.target.value)}
            className="bg-transparent text-xs font-semibold text-[#111827] focus:outline-none cursor-pointer"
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
            className="p-2 text-[#6B7280] hover:text-[#111827] hover:bg-slate-100 rounded-md relative transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-600 rounded-full ring-2 ring-white" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg border border-[#E2E5EA] shadow-md p-3 z-40 text-xs">
              <h4 className="font-semibold text-[#111827] border-b border-[#E2E5EA] pb-2 mb-2">
                System Alerts (2)
              </h4>
              <div className="space-y-2">
                <div className="p-2 bg-red-50 rounded border border-red-100 text-red-900">
                  <p className="font-medium">Critical Risk Transfer Flagged</p>
                  <p className="text-[10px] text-red-700 mt-0.5">TXN-908215 • ₹9,80,000 to Panama</p>
                </div>
                <div className="p-2 bg-amber-50 rounded border border-amber-100 text-amber-900">
                  <p className="font-medium">PEP Reverification Due</p>
                  <p className="text-[10px] text-amber-700 mt-0.5">Customer CUST-10482</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2.5 pl-2 border-l border-[#E2E5EA] hover:opacity-90 focus:outline-none cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-[#1E3A5F] text-white flex items-center justify-center font-bold text-xs">
              {currentUser.name ? currentUser.name.split(' ').map((n) => n[0]).join('') : 'US'}
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-semibold text-[#111827]">{currentUser.name}</span>
              <span className="text-[10px] text-[#6B7280]">
                {ROLE_CONFIG[currentUser.role]?.name || currentUser.role}
              </span>
            </div>
            <ChevronDown className="w-4 h-4 text-[#6B7280]" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg border border-[#E2E5EA] shadow-md p-2 z-50 text-xs space-y-1">
              <div className="px-3 py-2 border-b border-[#E2E5EA]">
                <p className="font-bold text-[#111827]">{currentUser.name}</p>
                <p className="text-[10px] text-[#6B7280]">{currentUser.email || 'Internal User'}</p>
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
                  className="w-full px-3 py-2 text-left text-red-600 hover:bg-red-50 rounded flex items-center gap-2 font-semibold transition-colors"
                >
                  <LogOut className="w-4 h-4 text-red-600" />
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
