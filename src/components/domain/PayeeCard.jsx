import React from 'react';
import { Building2, Globe, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../ui/Card.jsx';
import { RiskBadge } from '../common/RiskBadge.jsx';
import { maskAccountNumber } from '../../utils/formatters.js';
import { cn } from '../../utils/cn.js';

export function PayeeCard({ payee, className = '' }) {
  if (!payee) return null;

  const {
    payeeId,
    payeeName,
    accountNumber,
    bankName,
    swiftCode,
    country,
    riskScore,
    riskLevel,
    firstTimeTransfer,
    watchlistMatch,
  } = payee;

  return (
    <Card className={cn('hover:shadow-md transition-shadow', className)}>
      <CardHeader className="bg-slate-50/50 flex items-center justify-between py-3">
        <div>
          <span className="font-mono text-[10px] text-[#6B7280]">{payeeId}</span>
          <h4 className="text-xs font-bold text-[#111827]">{payeeName}</h4>
        </div>
        <RiskBadge level={riskLevel} score={riskScore} />
      </CardHeader>
      <CardContent className="p-4 space-y-2.5 text-xs">
        <div className="flex items-center justify-between bg-[#F7F8FA] p-2 rounded border border-[#E2E5EA]">
          <div>
            <span className="text-[10px] text-[#6B7280]">Bank: {bankName}</span>
            <p className="font-mono text-[11px] font-semibold text-[#111827]">{maskAccountNumber(accountNumber)}</p>
          </div>
          <span className="font-mono text-[10px] bg-slate-200 px-1.5 py-0.5 rounded font-bold text-slate-800">
            {swiftCode}
          </span>
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] text-[#6B7280] flex items-center gap-1">
            <Globe className="w-3.5 h-3.5 text-[#0F766E]" /> {country}
          </span>

          {firstTimeTransfer && (
            <span className="bg-amber-100 text-amber-900 font-bold text-[10px] px-2 py-0.5 rounded border border-amber-200">
              1st Time Payee
            </span>
          )}
        </div>

        {watchlistMatch && (
          <div className="flex items-center gap-1.5 text-[11px] text-red-700 bg-red-50 p-2 rounded border border-red-200">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span className="font-semibold">Watchlist Match Detected</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
