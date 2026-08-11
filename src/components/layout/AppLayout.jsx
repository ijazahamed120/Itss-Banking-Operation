import React, { useState } from 'react';
import { Sidebar } from './Sidebar.jsx';
import { Header } from './Header.jsx';
import { USER_ROLES } from '../../utils/constants.js';

export function AppLayout({ children, activeNav = 'dashboard', onSelectNav }) {
  const [currentRole, setCurrentRole] = useState(USER_ROLES.COMPLIANCE_OFFICER);

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-row">
      {/* Shared Sidebar */}
      <Sidebar activeId={activeNav} userRole={currentRole} onSelectNav={onSelectNav} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          currentUser={{ name: 'Sarah Jenkins', role: currentRole }}
          onRoleChange={setCurrentRole}
        />
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
