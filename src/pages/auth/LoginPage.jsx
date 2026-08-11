import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Shield, Eye, EyeOff, Lock, AlertCircle, Info, CheckCircle2, Building2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { DEMO_USERS } from '../../context/AuthContext.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { ROLE_CONFIG } from '../../config/roles.js';

export function LoginPage() {
  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Validation & Error states
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Forgot password modal
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);

  // Redirect if already authenticated
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const validateForm = () => {
    const errors = {};
    if (!email.trim()) {
      errors.email = 'Employee ID or Email is required.';
    }
    if (!password.trim()) {
      errors.password = 'Password is required.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      await login({ email, password, rememberMe });
      navigate('/', { replace: true });
    } catch (err) {
      setSubmitError(err.message || 'Invalid employee ID or password. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickFill = (user) => {
    setEmail(user.email);
    setPassword(user.password);
    setFieldErrors({});
    setSubmitError('');
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col justify-between p-4 sm:p-6 md:p-8">
      {/* Top Bar / Header Branding */}
      <div className="w-full max-w-6xl mx-auto flex items-center justify-between py-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#1E3A5F] text-white flex items-center justify-center font-bold shadow-xs">
            <Building2 className="w-5 h-5 text-[#0F766E]" />
          </div>
          <div>
            <h1 className="font-bold text-[#1E3A5F] text-sm tracking-wide">ITSS</h1>
            <p className="text-[10px] text-[#6B7280] font-medium uppercase tracking-wider">Internal Operations</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            System Online
          </span>
        </div>
      </div>

      {/* Main Container */}
      <div className="w-full max-w-md mx-auto my-auto py-8 space-y-6">
        {/* Console Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#1E3A5F]/5 border border-[#1E3A5F]/15 rounded-full text-xs font-semibold text-[#1E3A5F]">
            <Shield className="w-3.5 h-3.5 text-[#0F766E]" />
            Enterprise Security Portal
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
            ITSS Banking Operations Console
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-[#0F766E]">
            AI-Assisted Banking Operations & Compliance
          </p>
          <p className="text-xs text-[#6B7280]">
            Secure access for authorized banking operations personnel.
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-xl border border-[#E2E5EA] shadow-sm p-6 sm:p-8 space-y-6">
          {/* Global Submit Error */}
          {submitError && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2.5 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold">{submitError}</p>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Employee ID / Email */}
            <div className="space-y-1.5 text-left">
              <label htmlFor="email-input" className="block text-xs font-bold text-[#111827]">
                Employee ID / Email <span className="text-red-500">*</span>
              </label>
              <input
                id="email-input"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: null });
                }}
                placeholder="e.g. admin@itss.com or EMP-001"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                className={`w-full px-3.5 py-2.5 bg-[#F7F8FA] border rounded-lg text-xs text-[#111827] placeholder:text-[#9CA3AF] focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                  fieldErrors.email
                    ? 'border-red-500 focus:ring-red-400'
                    : 'border-[#E2E5EA] focus:ring-[#1E3A5F] focus:border-[#1E3A5F]'
                }`}
              />
              {fieldErrors.email && (
                <p id="email-error" className="text-[11px] font-medium text-red-600 flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3" />
                  {fieldErrors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5 text-left">
              <div className="flex items-center justify-between">
                <label htmlFor="password-input" className="block text-xs font-bold text-[#111827]">
                  Password <span className="text-red-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotPasswordModal(true)}
                  className="text-xs font-semibold text-[#1E3A5F] hover:text-[#16293F] hover:underline focus:outline-none"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="password-input"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors({ ...fieldErrors, password: null });
                  }}
                  placeholder="Enter your security password"
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? 'password-error' : undefined}
                  className={`w-full pl-3.5 pr-10 py-2.5 bg-[#F7F8FA] border rounded-lg text-xs text-[#111827] placeholder:text-[#9CA3AF] focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                    fieldErrors.password
                      ? 'border-red-500 focus:ring-red-400'
                      : 'border-[#E2E5EA] focus:ring-[#1E3A5F] focus:border-[#1E3A5F]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#111827] focus:outline-none p-1 rounded transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p id="password-error" className="text-[11px] font-medium text-red-600 flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3" />
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-[#1E3A5F] border-[#E2E5EA] rounded focus:ring-[#1E3A5F] cursor-pointer"
                />
                <span className="text-xs text-[#6B7280] font-medium">Remember Me on this workstation</span>
              </label>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 bg-[#1E3A5F] hover:bg-[#16293F] text-white text-xs font-bold rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F] focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          {/* Quick Fill Demo Credentials */}
          <div className="pt-4 border-t border-[#E2E5EA] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                Demo Role Credentials
              </span>
              <span className="text-[10px] text-[#0F766E] font-semibold bg-teal-50 px-1.5 py-0.5 rounded border border-teal-100">
                Stage 2 Testing
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {DEMO_USERS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleQuickFill(u)}
                  className="p-2 text-left bg-[#F7F8FA] hover:bg-slate-100 border border-[#E2E5EA] hover:border-[#1E3A5F]/30 rounded-lg transition-all text-xs group"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#111827] text-[11px] group-hover:text-[#1E3A5F]">
                      {ROLE_CONFIG[u.role]?.name || u.role}
                    </span>
                    <span className="text-[9px] font-mono text-[#6B7280]">{u.email.split('@')[0]}</span>
                  </div>
                  <p className="text-[10px] text-[#6B7280] truncate mt-0.5">{u.name}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Security Notice Box */}
        <div className="p-3.5 bg-slate-100/80 border border-[#E2E5EA] rounded-lg text-center space-y-1">
          <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#1E3A5F]">
            <Shield className="w-3.5 h-3.5 text-[#0F766E]" />
            Security Notice
          </div>
          <p className="text-[11px] text-[#6B7280] leading-normal">
            Authorized personnel only. All activities may be monitored and recorded.
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="w-full max-w-6xl mx-auto text-center py-2 text-[11px] text-[#9CA3AF]">
        ITSS Banking Operations Console &bull; Stage 2 Mock Authentication & RBAC Foundation &bull; Internal Use Only
      </div>

      {/* Forgot Password Information Modal */}
      <Modal
        isOpen={showForgotPasswordModal}
        onClose={() => setShowForgotPasswordModal(false)}
        title="Password Recovery Notice"
        subtitle="Internal Identity Management System"
      >
        <div className="space-y-4 py-1 text-xs">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 flex items-start gap-2">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Password recovery will be available through the bank's identity management system.
            </p>
          </div>

          <p className="text-[#6B7280] leading-relaxed">
            For password resets or access requests, please contact your department IT Administrator or submit an internal ticket to <strong className="text-[#111827]">compliance-ops@itss-bank.internal</strong>.
          </p>

          <div className="flex justify-end pt-3 border-t border-[#E2E5EA]">
            <Button variant="primary" onClick={() => setShowForgotPasswordModal(false)}>
              Acknowledge & Close
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
