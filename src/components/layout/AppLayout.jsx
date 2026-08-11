import React, { useState } from 'react';
import { Sidebar } from './Sidebar.jsx';
import { Header } from './Header.jsx';
import { USER_ROLES } from '../../utils/constants.js';
import { useAuth } from '../../hooks/useAuth.js';

export function AppLayout({ children, activeNav = 'dashboard', onSelectNav }) {
  const auth = useAuth();
  const activeUser = auth?.user;
  const [simulatedRole, setSimulatedRole] = useState(activeUser?.role || USER_ROLES.COMPLIANCE_OFFICER);

  const currentRole = activeUser?.role || simulatedRole;
  const currentUser = activeUser || { name: 'Sarah Jenkins', role: currentRole };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-row">
      {/* Shared Executive Sidebar */}
      <Sidebar activeId={activeNav} userRole={currentRole} onSelectNav={onSelectNav} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          currentUser={currentUser}
          onRoleChange={setSimulatedRole}
          onLogout={auth?.logout}
        />
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">{children}</main>
      </div>
    </div>
  );
}
