import React, { useState } from 'react';
import {
  Users,
  DollarSign,
  TrendingUp,
  TrendingDown,
  UserPlus,
  MessageSquare,
  Search,
  Filter,
  ArrowRight,
  AlertCircle,
  Plus,
  Sparkles,
  PieChart as PieChartIcon,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, PieChart, Pie } from 'recharts';
import { Customer, Transaction, ShopSettings } from '../types';
import { calculateCustomerBalance, calculateShopTotals, getTodayStats } from '../lib/storage';
import { CustomerCard } from './CustomerCard';

interface DashboardViewProps {
  customers: Customer[];
  transactions: Transaction[];
  settings: ShopSettings;
  onSelectCustomer: (customer: Customer) => void;
  onAddCustomer: () => void;
  onAddTransaction: (customer?: Customer) => void;
  onOpenWhatsapp: (customer: Customer, dueAmount: number) => void;
  onViewAllCustomers: () => void;
  isBn: boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  customers,
  transactions,
  settings,
  onSelectCustomer,
  onAddCustomer,
  onAddTransaction,
  onOpenWhatsapp,
  onViewAllCustomers,
  isBn,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const shopTotals = calculateShopTotals(transactions);
  const todayStats = getTodayStats(transactions);

  // Calculate each customer's real-time balance
  const customersWithBalance = customers.map((cust) => ({
    ...cust,
    dueBalance: calculateCustomerBalance(cust.id, transactions),
  }));

  const debtors = customersWithBalance.filter((c) => c.dueBalance > 0);
  const totalDebtorsCount = debtors.length;

  // Top 5 debtors with highest due
  const topDebtors = [...debtors].sort((a, b) => b.dueBalance - a.dueBalance).slice(0, 5);

  // Search filter
  const filteredCustomers = customersWithBalance.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    return (
      c.name.toLowerCase().includes(q) ||
      c.phone.includes(q) ||
      (c.address && c.address.toLowerCase().includes(q))
    );
  });

  // Recharts Data for top debtors
  const chartData = topDebtors.map((c) => ({
    name: c.name.split(' ')[0], // short name
    due: c.dueBalance,
  }));

  const BAR_COLORS = ['#ec4899', '#a855f7', '#8b5cf6', '#d946ef', '#f43f5e'];

  return (
    <div className="space-y-5 pb-20 animate-fadeIn">
      {/* Welcome Banner */}
      <div className="bg-white/10 backdrop-blur-2xl rounded-3xl p-5 sm:p-6 text-white shadow-2xl border border-white/20 relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-pink-500/30 text-pink-200 border border-pink-400/40">
                {isBn ? 'স্বাগতম!' : 'Welcome!'}
              </span>
              <span className="text-xs text-white/70">
                {new Date().toLocaleDateString(isBn ? 'bn-BD' : 'en-US', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                })}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-pink-200 to-white bg-clip-text text-transparent">
              {settings.shopName}
            </h2>
            <p className="text-xs sm:text-sm text-pink-100/70 mt-1">
              {isBn
                ? 'আপনার দোকানের ডিজিটাল বাকির হিসাব খাতা ও হোয়াটসঅ্যাপ নোটিফিকেশন'
                : 'Digital Credit Ledger & Instant WhatsApp Reminders'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onAddCustomer}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-2xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs shadow-lg transition active:scale-95 flex items-center justify-center gap-1.5"
              id="dash-add-cust-btn"
            >
              <UserPlus className="w-4 h-4" />
              <span>{isBn ? '+ নতুন গ্রাহক' : '+ New Customer'}</span>
            </button>
            <button
              onClick={() => onAddTransaction()}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs shadow-lg transition active:scale-95 flex items-center justify-center gap-1.5 backdrop-blur-md"
              id="dash-add-tx-btn"
            >
              <Plus className="w-4 h-4 text-pink-300" />
              <span>{isBn ? '+ হিসাব যোগ' : '+ Add Entry'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top Key Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Total Due Balance Card */}
        <div className="col-span-2 sm:col-span-1 bg-white/10 backdrop-blur-xl text-white p-5 rounded-3xl shadow-xl border border-white/20 relative overflow-hidden flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-pink-100/80">
                {isBn ? 'মোট বকেয়া (বাকি)' : 'Total Active Due'}
              </span>
              <div className="w-8 h-8 rounded-xl bg-pink-500/30 flex items-center justify-center text-pink-200 border border-pink-400/30">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <h3 className="text-2xl font-black tracking-tight text-white">
              ৳{shopTotals.totalCurrentDue.toLocaleString('en-IN')}
            </h3>
          </div>
          <p className="text-[11px] text-pink-200/60 mt-3 pt-2 border-t border-white/10 flex items-center justify-between">
            <span>{totalDebtorsCount} {isBn ? 'জন বাকিদার গ্রাহক' : 'debtor customers'}</span>
            <AlertCircle className="w-3.5 h-3.5 text-pink-400" />
          </p>
        </div>

        {/* Today's Credit Given */}
        <div className="bg-white/10 backdrop-blur-xl p-5 rounded-3xl border border-white/15 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-pink-100/80">
              {isBn ? 'আজকের বিক্রি (বাকি)' : "Today's Credit"}
            </span>
            <div className="w-8 h-8 rounded-xl bg-pink-500/20 text-pink-300 flex items-center justify-center border border-pink-400/30">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-xl font-extrabold text-pink-200">
            ৳{todayStats.todayCredit.toLocaleString('en-IN')}
          </h3>
          <p className="text-[11px] text-white/50 mt-2">
            {isBn ? 'আজকে বাকিতে বিক্রি' : 'Credit given today'}
          </p>
        </div>

        {/* Today's Cash Collected */}
        <div className="bg-white/10 backdrop-blur-xl p-5 rounded-3xl border border-white/15 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-pink-100/80">
              {isBn ? 'আজকের জমা' : "Today's Collection"}
            </span>
            <div className="w-8 h-8 rounded-xl bg-green-500/20 text-green-300 flex items-center justify-center border border-green-500/40">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-xl font-extrabold text-green-300">
            ৳{todayStats.todayDebit.toLocaleString('en-IN')}
          </h3>
          <p className="text-[11px] text-white/50 mt-2">
            {isBn ? 'আজকে আদায়কৃত ক্যাশ' : 'Cash collected today'}
          </p>
        </div>

        {/* Total Customers Count */}
        <div className="bg-white/10 backdrop-blur-xl p-5 rounded-3xl border border-white/15 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-pink-100/80">
              {isBn ? 'মোট গ্রাহক' : 'Total Customers'}
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-200 flex items-center justify-center border border-purple-400/30">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-xl font-extrabold text-white">{customers.length}</h3>
          <p className="text-[11px] text-white/50 mt-2">
            {isBn ? 'তালিকায় সংরক্ষিত' : 'Profiles saved'}
          </p>
        </div>
      </div>

      {/* Top Debtors Chart & Urgent List */}
      {topDebtors.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Recharts Top Debtors Visual Bar Chart */}
          <div className="bg-white/10 backdrop-blur-xl p-5 rounded-3xl border border-white/15 shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-pink-100 text-sm flex items-center gap-2">
                <PieChartIcon className="w-4 h-4 text-pink-400" />
                <span>{isBn ? 'সর্বোচ্চ বাকিদার গ্রাহক' : 'Top Due Customers'}</span>
              </h3>
              <span className="text-xs text-white/40 font-medium">
                {isBn ? 'টাকার পরিমাণ (৳)' : 'Amount (৳)'}
              </span>
            </div>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.7)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.5)' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(val: any) => [`৳${val.toLocaleString('en-IN')}`, isBn ? 'বাকির পরিমাণ' : 'Due Balance']}
                    contentStyle={{ borderRadius: '16px', border: '1px solid rgba(255,255,255,0.2)', background: '#2d0b3b', color: '#fff' }}
                  />
                  <Bar dataKey="due" radius={[12, 12, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Top Debtors Quick WhatsApp Reminders */}
          <div className="bg-white/10 backdrop-blur-xl p-5 rounded-3xl border border-white/15 shadow-xl flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <h3 className="font-bold text-pink-100 text-sm flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-pink-400" />
                <span>{isBn ? 'জরুরি বাকির নোটিশ কেন্দ্র' : 'Urgent Reminder Center'}</span>
              </h3>
              <button
                onClick={onViewAllCustomers}
                className="text-xs font-bold text-pink-300 hover:text-pink-200 flex items-center gap-1"
              >
                <span>{isBn ? 'সবাইকে দেখুন' : 'View All'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2">
              {topDebtors.map((cust) => (
                <div
                  key={cust.id}
                  className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-2 hover:bg-white/10 transition"
                >
                  <div className="min-w-0 flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-xl bg-gradient-to-br ${cust.avatarColor || 'from-pink-500 to-purple-600'} text-white font-bold text-xs flex items-center justify-center shrink-0 border border-white/20`}
                    >
                      {cust.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-white text-xs truncate">{cust.name}</h4>
                      <p className="text-[11px] text-white/50">{cust.phone}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-extrabold text-xs text-pink-300">
                      ৳{cust.dueBalance.toLocaleString('en-IN')}
                    </span>
                    <button
                      onClick={() => onOpenWhatsapp(cust, cust.dueBalance)}
                      className="p-2 rounded-xl bg-green-600 hover:bg-green-500 text-white shadow-md transition active:scale-95"
                      title={isBn ? 'হোয়াটসঅ্যাপে পাঠান' : 'Send WhatsApp'}
                    >
                      <MessageSquare className="w-3.5 h-3.5 fill-current" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Customer Directory Search & Cards Grid */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <Users className="w-5 h-5 text-pink-400" />
            <span>{isBn ? 'গ্রাহক তালিকা' : 'Customer Directory'}</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-pink-500/20 text-pink-200 border border-pink-400/30">
              {filteredCustomers.length} {isBn ? 'জন' : 'profiles'}
            </span>
          </h3>

          {/* Search Box */}
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isBn ? 'নাম, মোবাইল নম্বর বা এলাকা খুঁজুন...' : 'Search name, phone or address...'}
              className="w-full pl-9 pr-4 py-2 rounded-2xl border border-white/20 focus:border-pink-400 focus:ring-2 focus:ring-pink-500/50 outline-none text-xs bg-white/10 text-white placeholder-white/40 transition shadow-inner backdrop-blur-md"
            />
          </div>
        </div>

        {/* Customer Cards Grid */}
        {filteredCustomers.length === 0 ? (
          <div className="p-8 text-center bg-white/10 backdrop-blur-xl rounded-3xl border border-white/15 space-y-3">
            <Users className="w-10 h-10 text-white/40 mx-auto" />
            <p className="text-sm font-semibold text-white/70">
              {isBn ? 'কোনো নম্বর বা নামের মিল পাওয়া যায়নি' : 'No customers match your search.'}
            </p>
            <button
              onClick={onAddCustomer}
              className="px-4 py-2 rounded-2xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-lg"
            >
              <UserPlus className="w-4 h-4" />
              <span>{isBn ? '+ নতুন গ্রাহক যোগ করুন' : '+ Add New Customer'}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredCustomers.slice(0, 6).map((cust) => (
              <CustomerCard
                key={cust.id}
                customer={cust}
                transactions={transactions}
                settings={settings}
                onSelectCustomer={onSelectCustomer}
                onAddTransaction={() => onAddTransaction(cust)}
                onOpenWhatsapp={onOpenWhatsapp}
                isBn={isBn}
              />
            ))}
          </div>
        )}

        {filteredCustomers.length > 6 && (
          <div className="text-center pt-2">
            <button
              onClick={onViewAllCustomers}
              className="px-6 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs transition shadow-lg inline-flex items-center gap-2 backdrop-blur-md"
            >
              <span>{isBn ? 'সকল গ্রাহক দেখতে এখানে ক্লিক করুন' : 'View All Customers'}</span>
              <ArrowRight className="w-4 h-4 text-pink-300" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
