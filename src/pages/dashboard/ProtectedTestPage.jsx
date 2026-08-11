import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { ROLE_CONFIG } from '../../config/roles.js';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { CheckCircle2, Shield, User, Mail, LogOut, Info, Lock, ArrowRight, ShieldAlert } from 'lucide-react';
import { ROLE_PERMISSIONS } from '../../config/permissions.js';

export function ProtectedTestPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const roleMeta = ROLE_CONFIG[user.role] || { name: user.role, description: '' };
  const userPermissions = ROLE_PERMISSIONS[user.role] || [];

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-6">
      {/* Success Banner */}
      <div className="bg-[#1E3A5F] text-white p-6 rounded-xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-l-4 border-l-[#0F766E]">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-[#0F766E] rounded-lg text-white mt-1 shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase font-bold text-teal-300 bg-teal-900/50 px-2 py-0.5 rounded border border-teal-700">
              Stage 3 Active
            </span>
            <h2 className="text-xl font-bold tracking-tight mt-1">Authenticated Successfully</h2>
            <p className="text-xs text-slate-300 mt-1">
              Logged in to ITSS Banking Operations Console under role-based access control.
            </p>
          </div>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={logout}
          className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs shrink-0"
        >
          <LogOut className="w-3.5 h-3.5 mr-1.5" />
          Sign Out
        </Button>
      </div>

      {/* Stage 3 Workflow Quick Access Banner */}
      <Card className="p-5 bg-gradient-to-r from-[#1E3A5F]/5 to-[#0F766E]/5 border-2 border-[#1E3A5F]/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-[#1E3A5F] rounded-lg text-white mt-0.5">
            <ShieldAlert className="w-5 h-5 text-[#0F766E]" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-[#0F766E] bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
              E1 Feature Workflow Active
            </span>
            <h3 className="text-sm font-bold text-[#111827] mt-1">
              E1 — Suspicious Transfer Explainer
            </h3>
            <p className="text-xs text-[#6B7280]">
              Operational compliance ledger populated from official transactions.csv, customers.csv, and accounts.csv datasets.
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          onClick={() => navigate('/transactions')}
          className="shrink-0 text-xs shadow-xs"
        >
          Open E1 Transactions Ledger <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
        </Button>
      </Card>

      {/* Authenticated User Details Card */}
      <Card className="p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-[#E2E5EA] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#1E3A5F] text-white font-bold text-base flex items-center justify-center shadow-xs">
              {user.name.split(' ').map((n) => n[0]).join('')}
            </div>
            <div>
              <h3 className="text-base font-bold text-[#111827]">{user.name}</h3>
              <p className="text-xs text-[#6B7280]">Employee ID: <span className="font-mono font-medium text-[#111827]">{user.id}</span></p>
            </div>
          </div>

          <Badge variant={user.role === 'ADMIN' ? 'purple' : user.role === 'COMPLIANCE_OFFICER' ? 'primary' : user.role === 'RISK_ANALYST' ? 'warning' : 'slate'}>
            {roleMeta.name}
          </Badge>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#F7F8FA] p-3.5 rounded-lg border border-[#E2E5EA] space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#6B7280] flex items-center gap-1">
              <User className="w-3 h-3 text-[#1E3A5F]" /> Name
            </span>
            <p className="text-xs font-bold text-[#111827]">{user.name}</p>
          </div>

          <div className="bg-[#F7F8FA] p-3.5 rounded-lg border border-[#E2E5EA] space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#6B7280] flex items-center gap-1">
              <Mail className="w-3 h-3 text-[#1E3A5F]" /> Email Address
            </span>
            <p className="text-xs font-mono font-bold text-[#111827] truncate">{user.email}</p>
          </div>

          <div className="bg-[#F7F8FA] p-3.5 rounded-lg border border-[#E2E5EA] space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#6B7280] flex items-center gap-1">
              <Shield className="w-3 h-3 text-[#0F766E]" /> User Role
            </span>
            <p className="text-xs font-mono font-bold text-[#111827]">{user.role}</p>
          </div>
        </div>

        {/* Role Permissions Summary */}
        <div className="space-y-3 pt-2">
          <h4 className="text-xs font-bold text-[#1E3A5F] uppercase tracking-wider">
            Active Role Permissions & Responsibilities
          </h4>
          <p className="text-xs text-[#6B7280] leading-relaxed">
            {roleMeta.description}
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {userPermissions.map((perm) => (
              <span
                key={perm}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 border border-slate-200 text-[#111827] rounded text-[11px] font-mono"
              >
                <Lock className="w-3 h-3 text-[#0F766E]" />
                {perm}
              </span>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-[#E2E5EA]">
          <Button variant="danger" size="sm" onClick={logout}>
            <LogOut className="w-3.5 h-3.5 mr-1.5" />
            Logout
          </Button>
        </div>
      </Card>
    </div>
  );
}
