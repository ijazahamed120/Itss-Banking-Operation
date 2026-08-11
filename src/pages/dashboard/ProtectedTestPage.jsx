import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { ROLE_CONFIG } from '../../config/roles.js';
import { ROLE_PERMISSIONS } from '../../config/permissions.js';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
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
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';

export function ProtectedTestPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const roleMeta = ROLE_CONFIG[user.role] || { name: user.role, description: '' };
  const userPermissions = ROLE_PERMISSIONS[user.role] || [];

  return (
    <div className="space-y-12 pb-8">
      {/* 7A. EXECUTIVE FULL-WIDTH HERO SECTION */}
      <div className="bg-[#0B192C] text-white p-10 sm:p-14 rounded-3xl shadow-xl border border-[#1E3A5F] corporate-banner-glow relative overflow-hidden flex flex-col justify-between min-h-[380px]">
        {/* Abstract Background Texture Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#1E3A5F_1px,transparent_1px)] [background-size:28px_28px] opacity-30 pointer-events-none" />
        <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-[#0F766E]/20 rounded-full blur-3xl pointer-events-none" />

        {/* Hero Eyebrow */}
        <div className="flex items-center gap-3 z-10">
          <Badge variant="teal" className="bg-teal-900/70 text-teal-300 border-teal-700 font-mono text-[11px] px-3 py-1">
            ITSS BANKING &bull; OPS & COMPLIANCE
          </Badge>
          <span className="text-xs text-slate-400 font-mono">Stage 3 Production Ledger</span>
        </div>

        {/* Hero Main Heading & Narrative */}
        <div className="max-w-3xl space-y-4 z-10 my-6">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Intelligent oversight for modern banking operations.
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal max-w-2xl">
            Monitor transactions, investigate suspicious activity, review customer risk and maintain compliance visibility across the banking operation.
          </p>
        </div>

        {/* Hero CTAs */}
        <div className="flex flex-wrap items-center gap-4 z-10 pt-4 border-t border-white/10">
          <Button
            variant="teal"
            size="lg"
            onClick={() => navigate('/transactions')}
            className="text-xs font-bold py-3 px-6 shadow-md"
          >
            Open Operations <ArrowRight className="w-4 h-4 ml-2" />
          </Button>

          <Button
            variant="secondary"
            size="lg"
            onClick={() => navigate('/reports')}
            className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs font-bold py-3 px-6"
          >
            View Reports
          </Button>
        </div>
      </div>

      {/* 7B. OPERATIONAL STATISTICS — EDITORIAL FINANCIAL LAYOUT */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
          <h2 className="text-xs font-bold text-[#0B192C] uppercase tracking-widest">
            OPERATIONS AT A GLANCE
          </h2>
          <span className="text-[11px] font-mono text-[#64748B]">Official Company Ledger</span>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 corporate-card-shadow">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E2E8F0] text-center md:text-left">
            {/* Stat 1 */}
            <div className="pb-6 md:pb-0 md:pr-8 space-y-1">
              <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">
                TRANSACTIONS
              </span>
              <p className="text-4xl font-extrabold text-[#0F172A] tracking-tight font-mono">
                650
              </p>
              <p className="text-xs text-[#64748B] font-medium">Total ledger records processed</p>
            </div>

            {/* Stat 2 */}
            <div className="py-6 md:py-0 md:px-8 space-y-1">
              <span className="text-[11px] font-bold text-red-700 uppercase tracking-wider block flex items-center gap-1 justify-center md:justify-start">
                <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
                FLAGGED FOR REVIEW
              </span>
              <p className="text-4xl font-extrabold text-red-700 tracking-tight font-mono">
                49
              </p>
              <p className="text-xs text-red-800 font-medium">Suspicious transfers require officer review</p>
            </div>

            {/* Stat 3 */}
            <div className="pt-6 md:pt-0 md:pl-8 space-y-1">
              <span className="text-[11px] font-bold text-[#0F766E] uppercase tracking-wider block">
                TOTAL VOLUME
              </span>
              <p className="text-4xl font-extrabold text-[#0B192C] tracking-tight font-mono">
                ₹7.68 Cr
              </p>
              <p className="text-xs text-[#64748B] font-medium">Aggregate INR transfer volume</p>
            </div>
          </div>
        </div>
      </div>

      {/* 8. CORE OPERATIONS — EDITORIAL HORIZONTAL FEATURE ROWS */}
      <div className="space-y-6">
        <div className="space-y-1 border-b border-[#E2E8F0] pb-3">
          <h2 className="text-xs font-bold text-[#0B192C] uppercase tracking-widest">
            BANKING OPERATIONS
          </h2>
          <p className="text-xs text-[#64748B]">
            A unified environment for transaction investigation, customer verification, credit assessment and payee risk review.
          </p>
        </div>

        <div className="space-y-4">
          {/* E1 — Active Workflow Editorial Row */}
          <div className="bg-white border-l-4 border-l-[#0F766E] border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 corporate-card-shadow flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-[#0B192C] transition-all">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <Badge variant="teal">Stage 3 Production Workflow</Badge>
                <span className="text-xs font-mono text-[#0F766E] font-bold">E1 WORKFLOW</span>
              </div>

              <h3 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
                SUSPICIOUS TRANSFER EXPLAINER
              </h3>

              <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                Investigate suspicious transaction activity using verified ledger, customer and account evidence combined with grounded AI explanations.
              </p>
            </div>

            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/transactions')}
              className="text-xs font-bold py-3 px-6 shrink-0"
            >
              Open E1 Investigation <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>

          {/* E2 — KYC Profile Summarizer Active Row */}
          <div className="bg-white border-l-4 border-l-[#0F766E] border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 corporate-card-shadow flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-[#0B192C] transition-all">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <Badge variant="teal">Stage 3 Production Workflow</Badge>
                <span className="text-xs font-mono text-[#0F766E] font-bold">E2 WORKFLOW</span>
              </div>

              <h3 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
                KYC PROFILE SUMMARIZER
              </h3>

              <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                Review customer identity, available KYC verification status, and linked account context using verified company records.
              </p>
            </div>

            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/customers')}
              className="text-xs font-bold py-3 px-6 shrink-0"
            >
              Open E2 KYC Profiles <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>

          {/* E3 — Loan Assessment Writer Active Row */}
          <div className="bg-white border-l-4 border-l-[#0F766E] border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 corporate-card-shadow flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-[#0B192C] transition-all">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <Badge variant="teal">Stage 3 Production Workflow</Badge>
                <span className="text-xs font-mono text-[#0F766E] font-bold">E3 WORKFLOW</span>
              </div>

              <h3 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
                LOAN DECISION NOTE WRITER
              </h3>

              <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                Review loan applications, credit scores, debt obligations, and applicant evidence to draft grounded decision notes.
              </p>
            </div>

            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/loans')}
              className="text-xs font-bold py-3 px-6 shrink-0"
            >
              Open E3 Loan Assessments <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>

          {/* E4 — Payee Risk Notes Placeholder Row */}
          <div className="bg-slate-50 border-l-4 border-l-slate-300 border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 opacity-85 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <Badge variant="slate">E4 Workflow</Badge>
                <span className="text-xs font-mono text-slate-500 font-bold">PLANNED</span>
              </div>

              <h3 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
                PAYEE RISK NOTES
              </h3>

              <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                First-time payee verification, unusual transfer volume, and counterparty check notes.
              </p>
            </div>

            <Button variant="secondary" size="md" disabled className="text-xs opacity-60 cursor-not-allowed shrink-0">
              Pending Implementation
            </Button>
          </div>
        </div>
      </div>

      {/* 9. LARGE EDITORIAL VISUAL STORYTELLING SECTIONS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Storytelling Section 1 */}
        <div className="bg-[#0B192C] text-white p-8 sm:p-10 rounded-3xl border border-[#1E3A5F] flex flex-col justify-between space-y-6 corporate-banner-glow">
          <div className="space-y-3">
            <span className="text-[10px] font-mono uppercase font-bold text-teal-300 tracking-widest block">
              RISK INTELLIGENCE
            </span>
            <h3 className="text-2xl font-extrabold tracking-tight text-white leading-snug">
              Make every investigation evidence-driven.
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
              Empower compliance officers with derived analytical indicators, baseline transfer ratios, and 100% grounded AI investigation drafts.
            </p>
          </div>

          <Button
            variant="teal"
            size="md"
            onClick={() => navigate('/transactions')}
            className="w-fit text-xs font-bold"
          >
            Explore Investigations <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>

        {/* Storytelling Section 2 */}
        <div className="bg-white border border-[#E2E8F0] p-8 sm:p-10 rounded-3xl corporate-card-shadow flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <span className="text-[10px] font-mono uppercase font-bold text-[#0F766E] tracking-widest block">
              COMPLIANCE OPERATIONS
            </span>
            <h3 className="text-2xl font-extrabold tracking-tight text-[#0F172A] leading-snug">
              Clarity across every decision.
            </h3>
            <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed font-normal">
              Every officer action is assigned to authenticated employee IDs, recorded in tamper-evident compliance audit logs, and formatted strictly in Indian Rupees (₹).
            </p>
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={() => navigate('/reports')}
            className="w-fit text-xs font-bold"
          >
            View Operations Audit <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>

      {/* Authenticated Account Security & Role Matrix */}
      <Card className="p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#0B192C] text-white font-bold text-xs flex items-center justify-center shadow-xs">
              {user.name.split(' ').map((n) => n[0]).join('')}
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">{user.name}</h3>
              <p className="text-xs text-[#64748B]">
                Employee ID: <span className="font-mono font-bold text-[#0B192C]">{user.id}</span>
              </p>
            </div>
          </div>

          <Badge variant="navy" className="px-3 py-1">
            Account Assigned Role: {roleMeta.name}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="bg-slate-50 p-4 rounded-xl border border-[#E2E8F0] space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#64748B] flex items-center gap-1">
              <User className="w-3 h-3 text-[#0B192C]" /> Employee Name
            </span>
            <p className="font-bold text-[#0F172A] text-sm">{user.name}</p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-[#E2E8F0] space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#64748B] flex items-center gap-1">
              <Mail className="w-3 h-3 text-[#0B192C]" /> Account Email
            </span>
            <p className="font-mono font-bold text-[#0F172A] text-sm truncate">{user.email}</p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-[#E2E8F0] space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#64748B] flex items-center gap-1">
              <Shield className="w-3 h-3 text-[#0F766E]" /> Assigned System Role
            </span>
            <p className="font-mono font-bold text-[#0B192C] text-sm">{user.role}</p>
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-[#E2E8F0]">
          <h4 className="text-xs font-bold text-[#0B192C] uppercase tracking-wider">
            Assigned Security Rights & Responsibilities
          </h4>
          <p className="text-xs text-[#64748B] leading-relaxed">
            {roleMeta.description}
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {userPermissions.map((perm) => (
              <span
                key={perm}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 border border-slate-200 text-[#0F172A] rounded-lg text-xs font-mono font-semibold"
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
