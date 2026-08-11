import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { Card, CardContent } from '../ui/Card.jsx';
import { cn } from '../../utils/cn.js';

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendDirection = 'up',
  trendIsPositive = true,
  className = '',
}) {
  return (
    <Card className={cn('hover:border-slate-300 transition-colors', className)}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">
            {title}
          </span>
          {Icon && (
            <div className="p-2 bg-slate-100 rounded-md text-[#1E3A5F]">
              <Icon className="w-4 h-4" />
            </div>
          )}
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-2xl font-bold text-[#111827] tracking-tight">{value}</span>
          {trend && (
            <span
              className={cn(
                'inline-flex items-center text-xs font-medium gap-0.5',
                trendIsPositive ? 'text-emerald-600' : 'text-red-600'
              )}
            >
              {trendDirection === 'up' ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
              {trend}
            </span>
          )}
        </div>
        {subtitle && <p className="text-xs text-[#9CA3AF] mt-1.5">{subtitle}</p>}
      </CardContent>
    </Card>
  );
}
