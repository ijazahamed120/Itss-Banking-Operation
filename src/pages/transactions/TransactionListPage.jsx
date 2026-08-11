import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  Search,
  Filter,
  ArrowUpRight,
  TrendingUp,
  FileText,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import {
  getAllTransactions,
  filterTransactions,
  getCustomerById,
} from '../../services/data/csvLoader.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { formatDate } from '../../utils/formatters.js';
import { PageHeader } from '../../components/layout/PageHeader.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { SearchBar } from '../../components/common/SearchBar.jsx';
import { FilterBar } from '../../components/common/FilterBar.jsx';
import { StatCard } from '../../components/common/StatCard.jsx';
import { DataTable } from '../../components/common/DataTable.jsx';

export function TransactionListPage() {
  const navigate = useNavigate();

  // Filter state
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'SUSPICIOUS_ONLY' | 'NORMAL_ONLY'
  const [typeFilter, setTypeFilter] = useState('ALL'); // 'ALL' | 'DEBIT' | 'CREDIT'
  const [channelFilter, setChannelFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Total summary metrics
  const allTxns = useMemo(() => getAllTransactions(), []);
  const suspiciousCount = useMemo(
    () => allTxns.filter((t) => t.is_suspicious === 'Y').length,
    [allTxns]
  );
  const totalVolumeINR = useMemo(
    () => allTxns.reduce((acc, t) => acc + Math.abs(t.amount || 0), 0),
    [allTxns]
  );

  // Filtered dataset
  const filteredData = useMemo(() => {
    return filterTransactions({
      status: statusFilter,
      type: typeFilter,
      channel: channelFilter,
      searchQuery: searchQuery,
    });
  }, [statusFilter, typeFilter, channelFilter, searchQuery]);

  // Columns setup
  const columns = [
    {
      header: 'TXN ID',
      key: 'txn_id',
      render: (val, row) => (
        <div className="flex items-center gap-2">
          <span className="font-mono font-bold text-[#1E3A5F] text-xs">{val}</span>
          {row.is_suspicious === 'Y' && (
            <span className="px-1.5 py-0.2 text-[9px] font-extrabold bg-red-100 text-red-800 border border-red-200 rounded uppercase">
              Flagged
            </span>
          )}
        </div>
      ),
    },
    {
      header: 'Date',
      key: 'txn_date',
      render: (val) => <span className="text-xs text-[#6B7280]">{formatDate(val, false)}</span>,
    },
    {
      header: 'Customer',
      key: 'customer_id',
      render: (val) => {
        const customer = getCustomerById(val);
        return (
          <div className="flex flex-col">
            <span className="text-xs font-bold text-[#111827]">{customer ? customer.name_1 : val}</span>
            <span className="text-[10px] font-mono text-[#6B7280]">ID: {val}</span>
          </div>
        );
      },
    },
    {
      header: 'Counterparty',
      key: 'counterparty',
      render: (val, row) => (
        <div className="flex flex-col max-w-[160px]">
          <span className="text-xs font-medium text-[#111827] truncate">{val || 'N/A'}</span>
          <span className="text-[10px] text-[#6B7280] truncate">{row.narrative}</span>
        </div>
      ),
    },
    {
      header: 'Channel',
      key: 'channel',
      render: (val) => (
        <span className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-slate-100 text-slate-800 border border-slate-200 rounded">
          {val}
        </span>
      ),
    },
    {
      header: 'Type',
      key: 'txn_type',
      render: (val) => (
        <Badge variant={val === 'DEBIT' ? 'secondary' : 'teal'}>
          {val}
        </Badge>
      ),
    },
    {
      header: 'Amount (INR)',
      key: 'amount',
      render: (val, row) => {
        const formatted = formatCurrency(Math.abs(val));
        const isDebit = row.txn_type === 'DEBIT' || val < 0;
        return (
          <span className={`text-xs font-bold font-mono ${isDebit ? 'text-slate-900' : 'text-emerald-700'}`}>
            {isDebit ? '-' : '+'}{formatted}
          </span>
        );
      },
    },
    {
      header: 'Action',
      key: 'txn_id',
      render: (val) => (
        <Button
          variant="primary"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/transactions/${val}`);
          }}
          className="text-xs py-1 px-2.5"
        >
          Investigate <ArrowUpRight className="w-3 h-3 ml-1" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="E1 — Suspicious Transfer Explainer"
        subtitle="Operational transaction ledger populated from official company dataset (transactions.csv)."
        badge={<Badge variant="primary">Official ITSS Ledger</Badge>}
      />

      {/* Metric Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Ledger Records"
          value={allTxns.length.toString()}
          subtitle="Processed in system"
          icon={FileText}
        />
        <StatCard
          title="Flagged Suspicious Wires"
          value={suspiciousCount.toString()}
          trend={`${((suspiciousCount / allTxns.length) * 100).toFixed(1)}%`}
          trendDirection="up"
          trendIsPositive={false}
          subtitle="Requires compliance review"
          icon={ShieldAlert}
        />
        <StatCard
          title="Total Transfer Volume"
          value={`₹${(totalVolumeINR / 10000000).toFixed(2)} Cr`}
          subtitle="INR Aggregate Value"
          icon={TrendingUp}
        />
      </div>

      {/* Mode / Preset Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E2E5EA] pb-3">
        <button
          onClick={() => setStatusFilter('ALL')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
            statusFilter === 'ALL'
              ? 'bg-[#1E3A5F] text-white shadow-xs'
              : 'bg-white text-[#6B7280] border border-[#E2E5EA] hover:bg-slate-50'
          }`}
        >
          All Transactions ({allTxns.length})
        </button>

        <button
          onClick={() => setStatusFilter('SUSPICIOUS_ONLY')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
            statusFilter === 'SUSPICIOUS_ONLY'
              ? 'bg-red-700 text-white shadow-xs'
              : 'bg-white text-red-700 border border-red-200 hover:bg-red-50'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          Flagged Suspicious ({suspiciousCount})
        </button>

        <button
          onClick={() => setStatusFilter('NORMAL_ONLY')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
            statusFilter === 'NORMAL_ONLY'
              ? 'bg-[#0F766E] text-white shadow-xs'
              : 'bg-white text-[#6B7280] border border-[#E2E5EA] hover:bg-slate-50'
          }`}
        >
          Normal Transactions ({allTxns.length - suspiciousCount})
        </button>
      </div>

      {/* Filter & Search Controls */}
      <Card className="p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search TXN ID, Customer Name/ID, Counterparty, Narrative..."
          />

          <div className="flex items-center gap-3">
            {/* Type Filter */}
            <div className="flex items-center gap-1.5 text-xs text-[#6B7280]">
              <span className="font-semibold">Type:</span>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="bg-[#F7F8FA] border border-[#E2E5EA] rounded-md px-2 py-1 text-xs text-[#111827] focus:outline-none"
              >
                <option value="ALL">All Types</option>
                <option value="DEBIT">Debit</option>
                <option value="CREDIT">Credit</option>
              </select>
            </div>

            {/* Channel Filter */}
            <div className="flex items-center gap-1.5 text-xs text-[#6B7280]">
              <span className="font-semibold">Channel:</span>
              <select
                value={channelFilter}
                onChange={(e) => setChannelFilter(e.target.value)}
                className="bg-[#F7F8FA] border border-[#E2E5EA] rounded-md px-2 py-1 text-xs text-[#111827] focus:outline-none"
              >
                <option value="ALL">All Channels</option>
                <option value="IB">Internet Banking (IB)</option>
                <option value="UPI">UPI</option>
                <option value="NEFT">NEFT</option>
                <option value="ACH">ACH</option>
                <option value="SWIFT">SWIFT</option>
                <option value="ATM">ATM</option>
                <option value="RTGS">RTGS</option>
              </select>
            </div>

            {/* Reset */}
            {(typeFilter !== 'ALL' || channelFilter !== 'ALL' || searchQuery !== '' || statusFilter !== 'ALL') && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setStatusFilter('ALL');
                  setTypeFilter('ALL');
                  setChannelFilter('ALL');
                  setSearchQuery('');
                }}
                className="text-xs"
              >
                Reset Filters
              </Button>
            )}
          </div>
        </div>

        {/* Data Table */}
        <DataTable
          columns={columns}
          data={filteredData}
          onRowClick={(row) => navigate(`/transactions/${row.txn_id}`)}
        />
      </Card>
    </div>
  );
}
