import React from 'react';
import { cn } from '../../utils/cn.js';

/**
 * Enterprise standard Button component
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  icon: Icon,
  onClick,
  type = 'button',
  ...props
}) {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-[#1E3A5F] disabled:opacity-50 disabled:cursor-not-allowed text-sm';

  const variants = {
    primary: 'bg-[#1E3A5F] hover:bg-[#16293F] text-white shadow-sm',
    secondary: 'bg-white hover:bg-slate-100 text-[#111827] border border-[#E2E5EA] shadow-sm',
    outline: 'border border-[#1E3A5F] text-[#1E3A5F] hover:bg-[#1E3A5F]/10',
    ghost: 'text-[#6B7280] hover:bg-slate-100 hover:text-[#111827]',
    danger: 'bg-red-600 hover:bg-red-700 text-white shadow-sm',
    success: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm',
    teal: 'bg-[#0F766E] hover:bg-[#0D645E] text-white shadow-sm',
  };

  const sizes = {
    sm: 'px-2.5 py-1.5 text-xs gap-1.5',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-5 py-2.5 text-base gap-2.5',
    icon: 'p-2 aspect-square',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {Icon && <Icon className="w-4 h-4 shrink-0" />}
      {children}
    </button>
  );
}
