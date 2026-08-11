import React from 'react';
import { cn } from '../../utils/cn.js';

export function Card({ children, className = '', ...props }) {
  return (
    <div
      className={cn('bg-white border border-[#E2E5EA] rounded-lg shadow-sm overflow-hidden', className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '', ...props }) {
  return (
    <div className={cn('px-5 py-4 border-b border-[#E2E5EA]', className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className = '', ...props }) {
  return (
    <h3 className={cn('text-base font-semibold text-[#111827]', className)} {...props}>
      {children}
    </h3>
  );
}

export function CardDescription({ children, className = '', ...props }) {
  return (
    <p className={cn('text-xs text-[#6B7280] mt-0.5', className)} {...props}>
      {children}
    </p>
  );
}

export function CardContent({ children, className = '', ...props }) {
  return (
    <div className={cn('p-5', className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '', ...props }) {
  return (
    <div className={cn('px-5 py-3 bg-[#F7F8FA] border-t border-[#E2E5EA] flex items-center justify-between', className)} {...props}>
      {children}
    </div>
  );
}
