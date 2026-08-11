import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { ROLE_CONFIG } from '../../config/roles.js';
import { ROLE_PERMISSIONS } from '../../config/permissions.js';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { StatCard } from '../../components/common/StatCard.jsx';
import {
  ShieldAlert,
  Users,
  FileCheck,
  UserCheck,
  ArrowRight,
  TrendingUp,
  FileText,
  Lock,
  User,
  Mail,
  Shield,
  LogOut,
  Building2,
} from 'lucide-react';

export function ProtectedTestPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const roleMeta = ROLE_CONFIG[user.role] || { name: user.role, description: '' };
  const userPermissions = ROLE_PERMISSIONS[user.role] || [];

  return (
    <div className="space-y-6">
      {/* Top Section: Executive Operations Banner */}
      <div className="bg-[#0B192C] text-white p-8 rounded-2xl shadow-md border border-[#1E3A5F] corporate-banner-glow flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-2 max-w-2xl z-10">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase font-bold text-teal-300 bg-teal-900/60 px-2.5 py-0.5 rounded border border-teal-700">
              Internal Compliance Portal
            </span>
            <span className="text-[10px] text-slate-400 font-mono">Stage 3 &bull; E1 Active</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
            ITSS BANKING OPERATIONS & COMPLIANCE
          </h1>

          <p className="text-sm font-semibold text-teal-300">
            Intelligent oversight for every transaction.
          </p>

          <p className="text-xs text-slate-300 leading-relaxed pt-1">
            Monitor suspicious activity, investigate transactions, review customer risk and maintain compliance visibility using official company datasets.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 z-10 shrink-0">
          <Button
            variant="teal"
            size="md"
            onClick={() => navigate('/transactions')}
            className="text-xs font-bold py-2.5 px-4 shadow-sm"
          >
            Open E1 Transactions Ledger <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
          </Button>

          <Button
            variant="secondary"
            size="md"
            onClick={logout}
            className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs font-bold py-2.5"
          >
            <LogOut className="w-3.5 h-3.5 mr-1.5" />
            Sign Out
          </Button>
        </div>
      </div>

      {/* Large Operational Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="TOTAL TRANSACTIONS"
          value="650"
          subtitle="Official Ledger Records"
          icon={FileText}
        />
        <StatCard
          title="FLAGGED SUSPICIOUS"
          value="49"
          trend="7.5%"
          trendDirection="up"
          trendIsPositive={false}
          subtitle="Requires Officer Review"
          icon={ShieldAlert}
        />
        <StatCard
          title="TOTAL TRANSFER VOLUME"
          value="₹7.68 Cr"
          subtitle="Aggregate Ledger INR Value"
          icon={TrendingUp}
        />
      </div>

      {/* Core Workflows Grid (E1 Active, E2/E3/E4 Placeholder Cards) */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
          Core Operational Workflows
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* E1 — Active Workflow Card */}
          <Card className="p-5 border-l-4 border-l-[#0F766E] hover:border-[#0B192C] transition-all flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="p-2 bg-teal-50 text-[#0F766E] rounded-lg">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <Badge variant="teal">Stage 3 Active</Badge>
              </div>

              <h3 className="text-sm font-bold text-[#0F172A]">E1 — Suspicious Transfer Explainer</h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Investigate flagged transactions using factual ledger evidence and grounded AI explanations.
              </p>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/transactions')}
              className="w-full text-xs font-bold"
            >
              Open E1 Ledger <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Button>
          </Card>

          {/* E2 — Corporate Placeholder Card */}
          <Card className="p-5 border-l-4 border-l-slate-300 opacity-90 hover:opacity-100 transition-all flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="p-2 bg-slate-100 text-slate-700 rounded-lg">
                  <Users className="w-5 h-5" />
                </div>
                <Badge variant="slate">E2 Workflow</Badge>
              </div>

              <h3 className="text-sm font-bold text-[#0F172A]">E2 — KYC Profile Summarizer</h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Customer identity verification, profile history, and KYC compliance summary.
              </p>
            </div>

            <Button variant="secondary" size="sm" disabled className="w-full text-xs opacity-60 cursor-not-allowed">
              Pending Implementation
            </Button>
          </Card>

          {/* E3 — Corporate Placeholder Card */}
          <Card className="p-5 border-l-4 border-l-slate-300 opacity-90 hover:opacity-100 transition-all flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="p-2 bg-slate-100 text-slate-700 rounded-lg">
                  <FileCheck className="w-5 h-5" />
                </div>
                <Badge variant="slate">E3 Workflow</Badge>
              </div>

              <h3 className="text-sm font-bold text-[#0F172A]">E3 — Loan Assessment Writer</h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Evaluate credit applications, debt ratios, and risk score benchmarks.
              </p>
            </div>

            <Button variant="secondary" size="sm" disabled className="w-full text-xs opacity-60 cursor-not-allowed">
              Pending Implementation
            </Button>
          </Card>

          {/* E4 — Corporate Placeholder Card */}
          <Card className="p-5 border-l-4 border-l-slate-300 opacity-90 hover:opacity-100 transition-all flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="p-2 bg-slate-100 text-slate-700 rounded-lg">
                  <UserCheck className="w-5 h-5" />
                </div>
                <Badge variant="slate">E4 Workflow</Badge>
              </div>

              <h3 className="text-sm font-bold text-[#0F172A]">E4 — Payee Risk Notes</h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                First-time payee verification, unusual transfer volume, and beneficiary checks.
              </p>
            </div>

            <Button variant="secondary" size="sm" disabled className="w-full text-xs opacity-60 cursor-not-allowed">
              Pending Implementation
            </Button>
          </Card>
        </div>
      </div>

      {/* User Context & Role Permissions Matrix */}
      <Card className="p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#0B192C] text-white font-bold text-xs flex items-center justify-center shadow-xs">
              {user.name.split(' ').map((n) => n[0]).join('')}
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0F172A]">{user.name}</h3>
              <p className="text-xs text-[#64748B]">
                Employee ID: <span className="font-mono font-semibold text-[#0F172A]">{user.id}</span>
              </p>
            </div>
          </div>

          <Badge variant={user.role === 'ADMIN' ? 'purple' : user.role === 'COMPLIANCE_OFFICER' ? 'primary' : user.role === 'RISK_ANALYST' ? 'warning' : 'slate'}>
            {roleMeta.name}
          </Badge>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="bg-slate-50 p-3.5 rounded-lg border border-[#E2E8F0] space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#64748B] flex items-center gap-1">
              <User className="w-3 h-3 text-[#0B192C]" /> Name
            </span>
            <p className="font-bold text-[#0F172A]">{user.name}</p>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-lg border border-[#E2E8F0] space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#64748B] flex items-center gap-1">
              <Mail className="w-3 h-3 text-[#0B192C]" /> Email Address
            </span>
            <p className="font-mono font-bold text-[#0F172A] truncate">{user.email}</p>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-lg border border-[#E2E8F0] space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#64748B] flex items-center gap-1">
              <Shield className="w-3 h-3 text-[#0F766E]" /> User Role
            </span>
            <p className="font-mono font-bold text-[#0F172A]">{user.role}</p>
          </div>
        </div>

        {/* Role Permissions Summary */}
        <div className="space-y-3 pt-2 border-t border-[#E2E8F0]">
          <h4 className="text-xs font-bold text-[#0B192C] uppercase tracking-wider">
            Active Role Permissions & Responsibilities
          </h4>
          <p className="text-xs text-[#64748B] leading-relaxed">
            {roleMeta.description}
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {userPermissions.map((perm) => (
              <span
                key={perm}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 border border-slate-200 text-[#0F172A] rounded text-[11px] font-mono font-medium"
              >
                <Lock className="w-3 h-3 text-[#0F766E]" />
                {perm}
              </span>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
