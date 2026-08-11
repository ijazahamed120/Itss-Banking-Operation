import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { DEMO_CREDENTIALS, BRAND_CONFIG } from '../../utils/constants.js';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import {
  Building2,
  Lock,
  Mail,
  Shield,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  UserCheck,
  ShieldAlert,
} from 'lucide-react';

export function LoginPage() {
  const navigate = useNavigate();
  const { login, user } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [selectedDemoRole, setSelectedDemoRole] = useState(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState(null);

  // Redirect if already logged in
  if (user) {
    navigate('/', { replace: true });
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsAuthenticating(true);
    setAuthError(null);

    try {
      const authenticatedUser = await login({ email, password, rememberMe });
      if (authenticatedUser) {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setAuthError(err.message || 'Invalid employee ID or password. Please try again.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleDemoSelect = (demoKey) => {
    const demo = DEMO_CREDENTIALS[demoKey];
    if (demo) {
      setEmail(demo.email);
      setPassword(demo.password);
      setSelectedDemoRole(demoKey);
    }
  };

  const demoRolesList = [
    {
      key: 'COMPLIANCE_OFFICER',
      name: 'Compliance Officer',
      email: DEMO_CREDENTIALS.COMPLIANCE_OFFICER.email,
      desc: 'Investigate flagged transfers, execute case actions, and write notes.',
      badge: 'Operational Focus',
    },
    {
      key: 'RISK_ANALYST',
      name: 'Risk Analyst',
      email: DEMO_CREDENTIALS.RISK_ANALYST.email,
      desc: 'Evaluate risk metrics, baseline ratios, and credit applications.',
      badge: 'Risk Analytics',
    },
    {
      key: 'AUDITOR',
      name: 'Auditor',
      email: DEMO_CREDENTIALS.AUDITOR.email,
      desc: 'Read-only access to compliance evidence, logs, and ledger reports.',
      badge: 'Read-Only',
    },
    {
      key: 'ADMIN',
      name: 'Administrator',
      email: DEMO_CREDENTIALS.ADMIN.email,
      desc: 'System governance, user roles, security, and global policies.',
      badge: 'System Admin',
    },
  ];

  return (
    <div className="min-h-screen w-full flex bg-[#F8FAFC]">
      {/* LEFT PANEL: Deep Corporate Navy Visual Hero (50% on Desktop) */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#0B192C] text-white p-12 flex-col justify-between relative overflow-hidden corporate-banner-glow">
        {/* Subtle Geometric Overlay Patterns */}
        <div className="absolute inset-0 bg-[radial-gradient(#1E3A5F_1px,transparent_1px)] [background-size:24px_24px] opacity-20 pointer-events-none" />
        
        {/* Brand Header */}
        <div className="flex items-center gap-3 z-10">
          <div className="p-2.5 bg-[#0F766E] rounded-lg text-white shadow-md">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-white leading-none">
              ITSS BANKING
            </h1>
            <p className="text-xs text-teal-300 font-bold tracking-widest uppercase mt-0.5">
              Operations & Compliance
            </p>
          </div>
        </div>

        {/* Center Hero Message */}
        <div className="max-w-md space-y-6 z-10">
          <Badge variant="teal" className="bg-teal-900/60 text-teal-300 border-teal-700 font-mono text-[11px] px-3 py-1">
            Enterprise Banking Portal
          </Badge>

          <h2 className="text-3xl font-extrabold tracking-tight leading-tight text-white">
            Intelligent control for modern banking operations.
          </h2>

          <p className="text-sm text-slate-300 leading-relaxed">
            Monitor suspicious transfers, review real dataset evidence, draft AI-assisted compliance notes, and maintain audit visibility across all operations.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
              <span>Real Ledger Evidence</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
              <span>Grounded AI Explainer</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
              <span>Role-Based Security</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
              <span>INR Currency Format</span>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="text-xs text-slate-400 z-10 flex items-center justify-between border-t border-white/10 pt-4">
          <span>Internal Bank Security Standard</span>
          <span className="font-mono text-[11px] text-teal-300">{BRAND_CONFIG.version}</span>
        </div>
      </div>

      {/* RIGHT PANEL: Clean White Corporate Login Form (50% on Desktop) */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 overflow-y-auto">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile Brand Header */}
          <div className="lg:hidden flex items-center gap-3">
            <div className="p-2 bg-[#0B192C] rounded-lg text-white">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-[#0B192C]">
                ITSS BANKING
              </h1>
              <p className="text-[10px] text-[#0F766E] font-bold tracking-wider uppercase">
                Ops & Compliance
              </p>
            </div>
          </div>

          {/* Title Header */}
          <div className="space-y-1">
            <h2 className="text-2xl font-extrabold text-[#0F172A] tracking-tight">
              Welcome back
            </h2>
            <p className="text-xs text-[#64748B]">
              Sign in to access the ITSS Banking Operations Console.
            </p>
          </div>

          {/* Authentication Error Banner */}
          {authError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2.5 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#0F172A]">Employee Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@itss.com"
                  className="w-full bg-white border border-[#E2E8F0] rounded-lg pl-9 pr-3 py-2 text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0B192C] transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#0F172A]">Password</label>
                <span className="text-[11px] text-[#64748B] hover:text-[#0B192C] cursor-pointer">Forgot password?</span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-white border border-[#E2E8F0] rounded-lg pl-9 pr-10 py-2 text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0B192C] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-[#475569] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-[#E2E8F0] text-[#0B192C] focus:ring-[#0B192C]"
                />
                Remember me on this browser
              </label>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isAuthenticating}
              className="w-full text-xs font-bold py-2.5 shadow-xs"
            >
              {isAuthenticating ? 'Signing In...' : 'Sign In'} <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </form>

          {/* Quick Demo Role Cards Section */}
          <div className="space-y-3 pt-4 border-t border-[#E2E8F0]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0F172A]">Demo Role Credentials</span>
              <span className="text-[10px] text-[#64748B]">Click to quick-fill credentials</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {demoRolesList.map((role) => {
                const isSelected = selectedDemoRole === role.key || email === role.email;
                return (
                  <button
                    key={role.key}
                    type="button"
                    onClick={() => handleDemoSelect(role.key)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:border-[#0B192C] hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">{role.name}</span>
                      <span
                        className={`text-[9px] font-semibold px-1.5 py-0.2 rounded ${
                          isSelected ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {role.badge}
                      </span>
                    </div>
                    <p className={`text-[10px] mt-1 line-clamp-2 leading-relaxed ${isSelected ? 'text-slate-300' : 'text-[#64748B]'}`}>
                      {role.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
