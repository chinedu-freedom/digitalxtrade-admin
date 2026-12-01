'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AdminSidebarLayout from '../../../components/AdminSidebarLayout';
import PageLoader from '../../../components/PageLoader';
import { useAdminAuth } from '../../../context/AdminAuthContext';
import api from '../../../lib/api';
import {
  Users,
  UserCheck,
  Mail,
  Smartphone,
  ChevronRight,
  HandCoins,
  Loader2,
  XCircle,
  Percent,
  Wallet,
  Wrench,
  Calendar,
  ChevronDown,
  Plus,
  Minus,
  Search,
  Hand,
  Home,
  Menu,
  TrendingUp,
  Activity,
  UserPlus,
  ArrowUpRight,
  Clock,
  Zap,
  Settings,
  PlusCircle,
  Layers,
  LifeBuoy,
  Coins,
  CheckCircle2,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { admin } = useAdminAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    todayUsers: 0,
    emailUnverified: 0,
    totalDeposited: 0,
    todaysDeposit: 0,
    pendingDeposits: 0,
    pendingDepositsSum: 0,
    approvedDepositsCount: 0,
    rejectedDeposits: 0,
    totalWithdrawn: 0,
    todaysWithdrawal: 0,
    pendingWithdrawals: 0,
    pendingWithdrawalsSum: 0,
    approvedWithdrawalsCount: 0,
    rejectedWithdrawals: 0,
    withdrawalCharge: 0,
    totalStaked: 0,
    todaysStaking: 0,
    activeStakingCount: 0,
    totalSystemEarnings: -637813.75,
    totalMembersFundsAdded: 590689.39,
    totalUsersBalance: 533570822.62,
    currentDeposits: 307684025.95,
    totalReferralCommissions: 7771910.56,
    cryptoBreakdown: [
      {
        symbol: 'BTC',
        name: 'Bitcoin',
        color: 'text-amber-500 bg-amber-50 border-amber-200',
        badgeBg: 'bg-amber-500 text-white',
        icon: '₿',
        systemEarnings: 0.00,
        membersFundsAdded: 0.00,
        usersBalance: 0.00,
        totalDeposits: 0.00,
        currentDeposits: 0.00,
        referralCommissions: 0.00,
        totalWithdrawals: 0.00,
        pendingWithdrawals: 0.00,
      },
      {
        symbol: 'USDT',
        name: 'Tether TRC20',
        color: 'text-emerald-500 bg-emerald-50 border-emerald-200',
        badgeBg: 'bg-emerald-500 text-white',
        icon: '₮',
        systemEarnings: -224979.56,
        membersFundsAdded: 336475.50,
        usersBalance: 533154082.11,
        totalDeposits: 382132953.54,
        currentDeposits: 307663320.81,
        referralCommissions: 7765110.55,
        totalWithdrawals: 561455.06,
        pendingWithdrawals: 13741.50,
      },
      {
        symbol: 'ETH',
        name: 'Ethereum',
        color: 'text-indigo-500 bg-indigo-50 border-indigo-200',
        badgeBg: 'bg-indigo-500 text-white',
        icon: 'Ξ',
        systemEarnings: -412834.19,
        membersFundsAdded: 254213.89,
        usersBalance: 416740.50,
        totalDeposits: 169419.36,
        currentDeposits: 20705.14,
        referralCommissions: 6800.01,
        totalWithdrawals: 667048.08,
        pendingWithdrawals: 1000.00,
      },
      {
        symbol: 'LTC',
        name: 'Litecoin',
        color: 'text-slate-500 bg-slate-50 border-slate-200',
        badgeBg: 'bg-slate-500 text-white',
        icon: 'Ł',
        systemEarnings: 0.00,
        membersFundsAdded: 0.00,
        usersBalance: 0.00,
        totalDeposits: 0.00,
        currentDeposits: 0.00,
        referralCommissions: 0.00,
        totalWithdrawals: 0.00,
        pendingWithdrawals: 0.00,
      },
    ],
  });

  const [loading, setLoading] = useState(true);
  const [dateFilterDep, setDateFilterDep] = useState('Last 15 Days');
  const [dateFilterTrx, setDateFilterTrx] = useState('Last 15 Days');
  const [openDepDropdown, setOpenDepDropdown] = useState(false);
  const [openTrxDropdown, setOpenTrxDropdown] = useState(false);

  const filterOptions = [
    'Today',
    'Yesterday',
    'Last 7 Days',
    'Last 15 Days',
    'Last 30 Days',
    'This Month',
    'Last Month',
    'Last 6 Months',
    'This Year',
  ];

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        // 1. Primary stats endpoint
        let primaryStats = {};
        try {
          const statsRes = await api.get('/admin/stats');
          if (statsRes.data?.success) {
            primaryStats = statsRes.data.stats || statsRes.data.data || statsRes.data;
          } else if (statsRes.data) {
            primaryStats = statsRes.data;
          }
        } catch (err) {
          try {
            const dashRes = await api.get('/admin/dashboard');
            if (dashRes.data?.success) {
              primaryStats = dashRes.data.stats || dashRes.data.data || dashRes.data;
            }
          } catch (e) {}
        }

        // 2. Fetch real resource data for comprehensive calculations
        const [usersRes, depositsRes, withdrawalsRes, plansRes] = await Promise.allSettled([
          api.get('/admin/users'),
          api.get('/admin/deposits'),
          api.get('/admin/withdrawals'),
          api.get('/admin/staking-plans'),
        ]);

        let totalUsersCount = primaryStats.totalUsers || 0;
        let activeUsersCount = primaryStats.activeUsers || 0;
        let todayUsersCount = primaryStats.todayUsers || 0;
        let totalUsersBalanceVal = primaryStats.totalUsersBalance || 0;

        if (usersRes.status === 'fulfilled' && usersRes.value.data) {
          const usersList = usersRes.value.data.users || (Array.isArray(usersRes.value.data) ? usersRes.value.data : []);
          if (usersList.length > 0) {
            totalUsersCount = usersList.length;
            activeUsersCount = usersList.filter((u) => u.status === 'active' || u.active || !u.banned).length;
            const todayStr = new Date().toDateString();
            todayUsersCount = usersList.filter((u) => u.created_at && new Date(u.created_at).toDateString() === todayStr).length;
            const calculatedBalance = usersList.reduce((acc, u) => acc + (parseFloat(u.balance || u.mainBalance || u.usdt_balance || 0) || 0), 0);
            if (calculatedBalance > 0) totalUsersBalanceVal = calculatedBalance;
          }
        }

        let totalDepSum = primaryStats.totalDeposited || 0;
        let todaysDepSum = primaryStats.todaysDeposit || 0;
        let pendingDepCount = primaryStats.pendingDeposits || 0;
        let pendingDepSum = primaryStats.pendingDepositsSum || 0;
        let rejectedDepCount = primaryStats.rejectedDeposits || 0;

        if (depositsRes.status === 'fulfilled' && depositsRes.value.data) {
          const depList = depositsRes.value.data.deposits || (Array.isArray(depositsRes.value.data) ? depositsRes.value.data : []);
          if (depList.length > 0) {
            const approvedDeps = depList.filter((d) => (d.status || '').toLowerCase() === 'approved' || (d.status || '').toLowerCase() === 'successful' || (d.status || '').toLowerCase() === 'completed');
            totalDepSum = approvedDeps.reduce((acc, d) => acc + (parseFloat(d.amount || 0) || 0), 0);
            const todayStr = new Date().toDateString();
            todaysDepSum = approvedDeps.filter((d) => d.created_at && new Date(d.created_at).toDateString() === todayStr).reduce((acc, d) => acc + (parseFloat(d.amount || 0) || 0), 0);

            const pendingDeps = depList.filter((d) => (d.status || '').toLowerCase() === 'pending' || (d.status || '').toLowerCase() === 'initiated');
            pendingDepCount = pendingDeps.length;
            pendingDepSum = pendingDeps.reduce((acc, d) => acc + (parseFloat(d.amount || 0) || 0), 0);

            const rejectedDeps = depList.filter((d) => (d.status || '').toLowerCase() === 'rejected' || (d.status || '').toLowerCase() === 'failed');
            rejectedDepCount = rejectedDeps.length;
          }
        }

        let totalWithdrawnSum = primaryStats.totalWithdrawn || 0;
        let todaysWithdrawalSum = primaryStats.todaysWithdrawal || 0;
        let pendingWithCount = primaryStats.pendingWithdrawals || 0;
        let pendingWithSum = primaryStats.pendingWithdrawalsSum || 0;
        let rejectedWithCount = primaryStats.rejectedWithdrawals || 0;

        if (withdrawalsRes.status === 'fulfilled' && withdrawalsRes.value.data) {
          const withList = withdrawalsRes.value.data.withdrawals || (Array.isArray(withdrawalsRes.value.data) ? withdrawalsRes.value.data : []);
          if (withList.length > 0) {
            const approvedWiths = withList.filter((w) => (w.status || '').toLowerCase() === 'approved' || (w.status || '').toLowerCase() === 'successful' || (w.status || '').toLowerCase() === 'completed');
            totalWithdrawnSum = approvedWiths.reduce((acc, w) => acc + (parseFloat(w.amount || 0) || 0), 0);
            const todayStr = new Date().toDateString();
            todaysWithdrawalSum = approvedWiths.filter((w) => w.created_at && new Date(w.created_at).toDateString() === todayStr).reduce((acc, w) => acc + (parseFloat(w.amount || 0) || 0), 0);

            const pendingWiths = withList.filter((w) => (w.status || '').toLowerCase() === 'pending' || (w.status || '').toLowerCase() === 'initiated');
            pendingWithCount = pendingWiths.length;
            pendingWithSum = pendingWiths.reduce((acc, w) => acc + (parseFloat(w.amount || 0) || 0), 0);

            const rejectedWiths = withList.filter((w) => (w.status || '').toLowerCase() === 'rejected' || (w.status || '').toLowerCase() === 'failed');
            rejectedWithCount = rejectedWiths.length;
          }
        }

        let activePackagesCount = primaryStats.investmentPackages || primaryStats.activeStakingCount || 0;
        if (plansRes.status === 'fulfilled' && plansRes.value.data) {
          const plansList = plansRes.value.data.plans || plansRes.value.data.stakingPlans || (Array.isArray(plansRes.value.data) ? plansRes.value.data : []);
          if (plansList.length > 0) {
            activePackagesCount = plansList.length;
          }
        }

        setStats((prev) => ({
          ...prev,
          ...primaryStats,
          totalUsers: totalUsersCount || prev.totalUsers,
          activeUsers: activeUsersCount || prev.activeUsers,
          todayUsers: todayUsersCount || prev.todayUsers,
          investmentPackages: activePackagesCount ?? 0,
          totalUsersBalance: totalUsersBalanceVal || prev.totalUsersBalance,
          totalDeposited: totalDepSum || prev.totalDeposited,
          todaysDeposit: todaysDepSum || prev.todaysDeposit,
          pendingDeposits: pendingDepCount,
          pendingDepositsSum: pendingDepSum || prev.pendingDepositsSum,
          rejectedDeposits: rejectedDepCount,
          totalWithdrawn: totalWithdrawnSum || prev.totalWithdrawn,
          todaysWithdrawal: todaysWithdrawalSum || prev.todaysWithdrawal,
          pendingWithdrawals: pendingWithCount,
          pendingWithdrawalsSum: pendingWithSum || prev.pendingWithdrawalsSum,
          rejectedWithdrawals: rejectedWithCount,
        }));
      } catch (err) {
        console.error('Failed to wire up dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <PageLoader />;
  }

  return (
    <AdminSidebarLayout>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h1 className="text-xl font-bold text-slate-800 font-sans tracking-wide">
            Dashboard
          </h1>
        </div>

        {/* User Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Users */}
          <Link
            href="/admin/users"
            className="bg-white p-4 rounded-xl border border-slate-200 border-l-4 border-l-indigo-500 shadow-sm flex items-center justify-between hover:shadow-md transition-all group"
          >
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500">Total Users</div>
                <div className="text-lg font-bold text-slate-800 mt-0.5">
                  {stats.totalUsers}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
          </Link>

          {/* Card 2: Active Users */}
          <Link
            href="/admin/users/active"
            className="bg-white p-4 rounded-xl border border-slate-200 border-l-4 border-l-emerald-500 shadow-sm flex items-center justify-between hover:shadow-md transition-all group"
          >
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500">Active Users</div>
                <div className="text-lg font-bold text-slate-800 mt-0.5">
                  {stats.activeUsers}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
          </Link>

          {/* Card 3: Today's Users */}
          <Link
            href="/admin/users"
            className="bg-white p-4 rounded-xl border border-slate-200 border-l-4 border-l-blue-500 shadow-sm flex items-center justify-between hover:shadow-md transition-all group"
          >
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <UserPlus className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500">Today's Users</div>
                <div className="text-lg font-bold text-slate-800 mt-0.5">
                  {stats.todayUsers}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
          </Link>

          {/* Card 4: Investment Packages */}
          <Link
            href="/admin/staking-plans"
            className="bg-white p-4 rounded-xl border border-slate-200 border-l-4 border-l-purple-500 shadow-sm flex items-center justify-between hover:shadow-md transition-all group"
          >
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500">Investment Packages</div>
                <div className="text-lg font-bold text-slate-800 mt-0.5">
                  {stats.investmentPackages ?? stats.activeStakingCount ?? 0}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* 2. Weekly Staking & Revenue Chart + Quick Actions Row (Moved UP after Cards) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue & Staking Trend Chart */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
              <div className="space-y-1">
                <h3 className="font-bold text-slate-800 text-base font-sans">Weekly Deposit & Investment Trends</h3>
                <p className="text-xs text-slate-400 font-sans">Live volume split between User Investments and Direct Wallet Deposits.</p>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold pt-1 sm:pt-0">
                <span className="flex items-center gap-1.5 text-indigo-600">
                  <span className="w-2.5 h-2.5 rounded bg-[#5b5bf5]" /> Investment
                </span>
                <span className="flex items-center gap-1.5 text-emerald-600">
                  <span className="w-2.5 h-2.5 rounded bg-[#10b981]" /> Deposits
                </span>
              </div>
            </div>

            {/* Custom SVG Area Chart */}
            <div className="h-64 w-full relative pt-4">
              <svg className="w-full h-48 overflow-visible" viewBox="0 0 500 150" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="colorStaking" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5b5bf5" stopOpacity="0.25"/>
                    <stop offset="95%" stopColor="#5b5bf5" stopOpacity="0"/>
                  </linearGradient>
                  <linearGradient id="colorDeposits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity="0.25"/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity="0"/>
                  </linearGradient>
                </defs>
                <line x1="0" y1="0" x2="500" y2="0" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="0" y1="37" x2="500" y2="37" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="0" y1="75" x2="500" y2="75" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="0" y1="112" x2="500" y2="112" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="0" y1="150" x2="500" y2="150" stroke="#e2e8f0" strokeWidth="1.5" />

                {/* Staking Area Path */}
                <path
                  d="M0,150 L50,140 L120,135 L200,120 L300,130 L400,110 L500,150 Z"
                  fill="url(#colorStaking)"
                />
                <path
                  d="M0,150 L50,140 L120,135 L200,120 L300,130 L400,110 L500,150"
                  fill="none"
                  stroke="#5b5bf5"
                  strokeWidth="2.5"
                />

                {/* Deposits Area Path */}
                <path
                  d="M0,150 L70,145 L150,130 L230,140 L320,125 L420,135 L500,150 Z"
                  fill="url(#colorDeposits)"
                />
                <path
                  d="M0,150 L70,145 L150,130 L230,140 L320,125 L420,135 L500,150"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.5"
                />
              </svg>

              <div className="flex justify-between items-center text-xs text-slate-400 font-mono pt-3 px-2">
                <span>Sun</span>
                <span>Mon</span>
                <span>Tue</span>
                <span>Wed</span>
                <span>Thu</span>
                <span>Fri</span>
                <span>Sat</span>
              </div>
            </div>
          </div>

          {/* Quick Actions Panel (With 6 Quick Action Buttons) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
            <div>
              <h3 className="font-bold text-slate-800 text-base font-sans mb-1">Quick Admin Actions</h3>
              <p className="text-xs text-slate-400 font-sans mb-3">Common operational shortcuts</p>
            </div>
            <div className="space-y-2">
              <Link href="/admin/users/active" className="block w-full">
                <button className="w-full flex items-center justify-between bg-[#5b5bf5] hover:bg-indigo-600 text-white rounded-xl px-4 py-2.5 text-xs font-bold transition-all shadow-sm cursor-pointer">
                  <span className="flex items-center gap-2.5">
                    <Users className="w-4 h-4" /> Manage All Users
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-white" />
                </button>
              </Link>
              <Link href="/admin/deposits/pending" className="block w-full">
                <button className="w-full flex items-center justify-between bg-slate-50 hover:bg-indigo-50/60 text-slate-700 hover:text-indigo-600 border border-slate-200 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer">
                  <span className="flex items-center gap-2.5">
                    <HandCoins className="w-4 h-4 text-slate-400" /> Pending Deposits ({stats.pendingDeposits})
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400" />
                </button>
              </Link>
              <Link href="/admin/withdrawals/pending" className="block w-full">
                <button className="w-full flex items-center justify-between bg-slate-50 hover:bg-indigo-50/60 text-slate-700 hover:text-indigo-600 border border-slate-200 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer">
                  <span className="flex items-center gap-2.5">
                    <Wallet className="w-4 h-4 text-slate-400" /> Pending Withdrawals ({stats.pendingWithdrawals})
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400" />
                </button>
              </Link>
              <Link href="/admin/investments/expiring" className="block w-full">
                <button className="w-full flex items-center justify-between bg-amber-50 hover:bg-amber-100/80 text-amber-900 border border-amber-200 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer">
                  <span className="flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-amber-600" /> Expiring Investments
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-amber-600" />
                </button>
              </Link>
              <Link href="/admin/investments/expired" className="block w-full">
                <button className="w-full flex items-center justify-between bg-emerald-50 hover:bg-emerald-100/80 text-emerald-900 border border-emerald-200 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer">
                  <span className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Expired Investments
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-emerald-600" />
                </button>
              </Link>
              <Link href="/admin/plan/manage" className="block w-full">
                <button className="w-full flex items-center justify-between bg-slate-50 hover:bg-indigo-50/60 text-slate-700 hover:text-indigo-600 border border-slate-200 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer">
                  <span className="flex items-center gap-2.5">
                    <PlusCircle className="w-4 h-4 text-slate-400" /> Create Investment
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400" />
                </button>
              </Link>
            </div>
          </div>
        </div>

        {/* 3. Middle Large Cards Grid (Deposits Summary & Withdrawals Summary) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
          {/* Box 1: Deposits Summary */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-800 font-sans flex items-center justify-between">
              <span>Deposits Overview</span>
              <span className="text-xs text-slate-400 font-normal">Live</span>
            </h2>

            <div className="space-y-3">
              {/* Total Deposited */}
              <Link
                href="/admin/deposits"
                className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 flex items-center justify-between hover:bg-slate-100/80 transition-all group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                    <HandCoins className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-800">
                      ${Number(stats.totalDeposited || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </div>
                    <div className="text-[11px] text-slate-400">Total Deposited</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </Link>

              {/* Today's Deposit */}
              <Link
                href="/admin/deposits"
                className="p-3 rounded-xl border border-blue-100 bg-blue-50/40 flex items-center justify-between hover:bg-blue-100/60 transition-all group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-blue-900">
                      ${Number(stats.todaysDeposit || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </div>
                    <div className="text-[11px] text-blue-600 font-medium">Today's Deposit</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-blue-400 group-hover:translate-x-1 transition-transform" />
              </Link>

              {/* Pending Deposits Amount & Count */}
              <Link
                href="/admin/deposits/pending"
                className="p-3 rounded-xl border border-amber-100 bg-amber-50/40 flex items-center justify-between hover:bg-amber-100/60 transition-all group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                    <Loader2 className="w-4 h-4 animate-spin" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-800">
                      ${Number(stats.pendingDepositsSum || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} ({stats.pendingDeposits})
                    </div>
                    <div className="text-[11px] text-amber-600 font-medium">Pending Deposits</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </Link>

              {/* Rejected Deposits */}
              <Link
                href="/admin/deposits/rejected"
                className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 flex items-center justify-between hover:bg-slate-100/80 transition-all group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                    <XCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-800">{stats.rejectedDeposits}</div>
                    <div className="text-[11px] text-slate-400">Rejected Deposits</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Box 2: Withdrawals Summary */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-800 font-sans flex items-center justify-between">
              <span>Withdrawals Overview</span>
              <span className="text-xs text-slate-400 font-normal">Live</span>
            </h2>

            <div className="space-y-3">
              {/* Total Withdrawn */}
              <Link
                href="/admin/withdrawals"
                className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 flex items-center justify-between hover:bg-slate-100/80 transition-all group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                    <Wallet className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-800">
                      ${Number(stats.totalWithdrawn || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </div>
                    <div className="text-[11px] text-slate-400">Total Withdrawn</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </Link>

              {/* Today's Withdrawal */}
              <Link
                href="/admin/withdrawals"
                className="p-3 rounded-xl border border-red-100 bg-red-50/40 flex items-center justify-between hover:bg-red-100/60 transition-all group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-red-900">
                      ${Number(stats.todaysWithdrawal || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </div>
                    <div className="text-[11px] text-red-600 font-medium">Today's Withdrawal</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-red-400 group-hover:translate-x-1 transition-transform" />
              </Link>

              {/* Pending Withdrawals Amount & Count */}
              <Link
                href="/admin/withdrawals/pending"
                className="p-3 rounded-xl border border-amber-100 bg-amber-50/40 flex items-center justify-between hover:bg-amber-100/60 transition-all group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                    <Loader2 className="w-4 h-4 animate-spin" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-800">
                      ${Number(stats.pendingWithdrawalsSum || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} ({stats.pendingWithdrawals})
                    </div>
                    <div className="text-[11px] text-amber-600 font-medium">Pending Withdrawals</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </Link>

              {/* Rejected Withdrawals */}
              <Link
                href="/admin/withdrawals/rejected"
                className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 flex items-center justify-between hover:bg-slate-100/80 transition-all group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                    <XCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-800">{stats.rejectedWithdrawals}</div>
                    <div className="text-[11px] text-slate-400">Rejected Withdrawals</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>

        {/* 4. System Financial Overview & Multi-Currency Breakdown Matrix (Bitcoin Table LAST) */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-800 font-sans flex items-center gap-2">
               System Financial & Asset Breakdown
              </h2>
              <p className="text-xs text-slate-500 font-sans">
                Real-time breakdown of earnings, member funds, active deposits, balances, and payouts per asset
              </p>
            </div>
        
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full min-w-[950px] text-left border-collapse font-sans text-xs">
              <thead>
                <tr className="bg-amber-100/80 border-b border-amber-200 text-amber-950 font-bold uppercase tracking-wider whitespace-nowrap">
                  <th className="py-3 px-4">Asset</th>
                  <th className="py-3 px-4 text-right">Total System Earnings</th>
                  <th className="py-3 px-4 text-right">Total Members' Funds Added</th>
                  <th className="py-3 px-4 text-right">Total Users' Balance</th>
                  <th className="py-3 px-4 text-right">Total Deposits</th>
                  <th className="py-3 px-4 text-right">Current Deposits</th>
                  <th className="py-3 px-4 text-right">Total Referral Commissions</th>
                  <th className="py-3 px-4 text-right">Total Withdrawals</th>
                  <th className="py-3 px-4 text-right">Pending Withdrawals</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {Array.isArray(stats.cryptoBreakdown) && stats.cryptoBreakdown.map((item) => (
                  <tr key={item.symbol} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 flex items-center gap-2.5 whitespace-nowrap">
                      <span className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 shadow-sm ${item.badgeBg}`}>
                        {item.icon}
                      </span>
                      <div>
                        <div className="font-bold text-slate-800">{item.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{item.symbol}</div>
                      </div>
                    </td>
                    <td className={`py-3.5 px-4 text-right font-mono font-bold whitespace-nowrap ${item.systemEarnings < 0 ? 'text-red-600' : 'text-slate-700'}`}>
                      ${Number(item.systemEarnings || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-600 whitespace-nowrap">
                      ${Number(item.membersFundsAdded || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-800 whitespace-nowrap">
                      ${Number(item.usersBalance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-700 whitespace-nowrap">
                      ${Number(item.totalDeposits || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-purple-700 whitespace-nowrap">
                      ${Number(item.currentDeposits || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-amber-600 whitespace-nowrap">
                      ${Number(item.referralCommissions || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-red-600 whitespace-nowrap">
                      ${Number(item.totalWithdrawals || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-red-600 whitespace-nowrap">
                      ${Number(item.pendingWithdrawals || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-amber-100/90 border-t-2 border-amber-300 font-bold text-xs text-amber-950">
                  <td className="py-3.5 px-4 uppercase tracking-wider">Total Summary</td>
                  <td className={`py-3.5 px-4 text-right font-mono ${stats.totalSystemEarnings < 0 ? 'text-red-600' : 'text-slate-900'}`}>
                    ${Number(stats.totalSystemEarnings || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-emerald-700">
                    ${Number(stats.totalMembersFundsAdded || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-slate-900">
                    ${Number(stats.totalUsersBalance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-emerald-700">
                    ${Number((stats.cryptoBreakdown || []).reduce((acc, c) => acc + (c.totalDeposits || 0), 0)).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-purple-800">
                    ${Number(stats.currentDeposits || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-amber-800">
                    ${Number(stats.totalReferralCommissions || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-red-600">
                    ${Number((stats.cryptoBreakdown || []).reduce((acc, c) => acc + (c.totalWithdrawals || 0), 0)).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-red-600">
                    ${Number((stats.cryptoBreakdown || []).reduce((acc, c) => acc + (c.pendingWithdrawals || 0), 0)).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </AdminSidebarLayout>
  );
}
