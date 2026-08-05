import React, { useState } from 'react';
import { ArrowLeft, Phone, MapPin, MessageSquare, Plus, ArrowUpRight, ArrowDownRight, Trash2, Edit3, Printer, FileText, CheckCircle2, AlertCircle, Calendar } from 'lucide-react';
import { Customer, Transaction, ShopSettings } from '../types';
import { calculateCustomerBalance } from '../lib/storage';

interface CustomerDetailViewProps {
  customer: Customer;
  transactions: Transaction[];
  settings: ShopSettings;
  onBack: () => void;
  onEditCustomer: (customer: Customer) => void;
  onDeleteCustomer: (customerId: string) => void;
  onAddTransaction: (customer: Customer, defaultType?: 'credit' | 'debit') => void;
  onDeleteTransaction: (transactionId: string) => void;
  onOpenWhatsapp: (customer: Customer, dueAmount: number) => void;
  onOpenStatement: (customer: Customer) => void;
  isBn: boolean;
}

export const CustomerDetailView: React.FC<CustomerDetailViewProps> = ({
  customer,
  transactions,
  settings,
  onBack,
  onEditCustomer,
  onDeleteCustomer,
  onAddTransaction,
  onDeleteTransaction,
  onOpenWhatsapp,
  onOpenStatement,
  isBn,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'credit' | 'debit'>('all');

  const customerTxs = transactions
    .filter((tx) => tx.customerId === customer.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const filteredTxs = customerTxs.filter((tx) => {
    if (filterType === 'credit') return tx.type === 'credit';
    if (filterType === 'debit') return tx.type === 'debit';
    return true;
  });

  const dueBalance = calculateCustomerBalance(customer.id, transactions);

  const totalCreditGiven = customerTxs
    .filter((tx) => tx.type === 'credit')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalCashCollected = customerTxs
    .filter((tx) => tx.type === 'debit')
    .reduce((sum, tx) => sum + tx.amount, 0);

  return (
    <div className="space-y-4 pb-20 animate-fadeIn">
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 shadow-md transition backdrop-blur-md"
        >
          <ArrowLeft className="w-4 h-4 text-pink-300" />
          <span>{isBn ? 'গ্রাহক তালিকায় ফিরুন' : 'Back to Customers'}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onOpenStatement(customer)}
            className="p-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold flex items-center gap-1 transition backdrop-blur-md"
            title={isBn ? 'মেমো / স্টেটমেন্ট প্রিন্ট' : 'Print Statement'}
          >
            <Printer className="w-4 h-4 text-pink-300" />
            <span className="hidden sm:inline">{isBn ? 'মেমো প্রিন্ট' : 'Memo'}</span>
          </button>
          <button
            onClick={() => onEditCustomer(customer)}
            className="p-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white transition backdrop-blur-md"
            title={isBn ? 'প্রোফাইল এডিট' : 'Edit Profile'}
          >
            <Edit3 className="w-4 h-4 text-pink-200" />
          </button>
          <button
            onClick={() => {
              if (
                window.confirm(
                  isBn
                    ? `আপনি কি সত্যি ${customer.name}-এর প্রোফাইল মুছে ফেলতে চান?`
                    : `Delete ${customer.name}?`
                )
              ) {
                onDeleteCustomer(customer.id);
              }
            }}
            className="p-2 rounded-2xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/30 text-rose-300 transition backdrop-blur-md"
            title={isBn ? 'গ্রাহক মুছুন' : 'Delete Customer'}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Profile Banner Header */}
      <div className="bg-white/10 backdrop-blur-2xl rounded-3xl p-5 sm:p-6 text-white shadow-2xl border border-white/20 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Customer Main Info */}
          <div className="flex items-center gap-4">
            <div
              className={`w-16 h-16 rounded-3xl bg-gradient-to-br ${customer.avatarColor || 'from-pink-500 to-purple-600'} text-white font-extrabold text-2xl flex items-center justify-center shadow-lg border-2 border-white/30 shrink-0`}
            >
              {customer.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">{customer.name}</h2>
              <div className="flex flex-wrap items-center gap-3 text-xs text-white/70 mt-1">
                <a href={`tel:${customer.phone}`} className="flex items-center gap-1 hover:text-pink-300 transition">
                  <Phone className="w-3.5 h-3.5 text-pink-400" />
                  <span>{customer.phone}</span>
                </a>
                {customer.address && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-pink-400" />
                    <span>{customer.address}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* WhatsApp Reminder Direct Action */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenWhatsapp(customer, dueBalance)}
              className="w-full md:w-auto px-4 py-2.5 rounded-2xl bg-green-600 hover:bg-green-500 text-white font-bold text-xs shadow-lg flex items-center justify-center gap-2 transition active:scale-95"
              id="detail-wa-btn"
            >
              <MessageSquare className="w-4 h-4 fill-current" />
              <span>{isBn ? 'হোয়াটসঅ্যাপ বাকির নোটিশ' : 'WhatsApp Due Reminder'}</span>
            </button>
          </div>
        </div>

        {/* Due Balance Summary Cards inside banner */}
        <div className="grid grid-cols-3 gap-2.5 mt-5 pt-4 border-t border-white/10">
          <div className="bg-white/5 p-3 rounded-2xl border border-white/10 backdrop-blur-md">
            <span className="text-[11px] font-semibold text-pink-200 block truncate">
              {isBn ? 'মোট বিক্রি/বাকি' : 'Total Credit'}
            </span>
            <span className="text-sm sm:text-base font-bold text-white">
              ৳{totalCreditGiven.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="bg-white/5 p-3 rounded-2xl border border-white/10 backdrop-blur-md">
            <span className="text-[11px] font-semibold text-green-300 block truncate">
              {isBn ? 'মোট জমা পাওয়া' : 'Total Collected'}
            </span>
            <span className="text-sm sm:text-base font-bold text-green-300">
              ৳{totalCashCollected.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="bg-pink-500/25 p-3 rounded-2xl border border-pink-400/40 shadow-lg backdrop-blur-md">
            <span className="text-[11px] font-bold text-pink-100 block truncate">
              {isBn ? 'বর্তমান নিট বাকি' : 'Net Due Balance'}
            </span>
            <span className="text-base sm:text-lg font-black text-white">
              ৳{dueBalance.toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Action Buttons for adding Credit or Debit */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => onAddTransaction(customer, 'credit')}
          className="p-3.5 rounded-2xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs sm:text-sm shadow-xl flex items-center justify-center gap-2 transition active:scale-95"
          id="add-credit-direct-btn"
        >
          <ArrowUpRight className="w-4 h-4 text-pink-200" />
          <span>{isBn ? '+ নতুন বাকি দিলেন (Credit)' : '+ Add Credit Purchase'}</span>
        </button>

        <button
          onClick={() => onAddTransaction(customer, 'debit')}
          className="p-3.5 rounded-2xl bg-green-600 hover:bg-green-500 text-white font-bold text-xs sm:text-sm shadow-xl flex items-center justify-center gap-2 transition active:scale-95"
          id="add-debit-direct-btn"
        >
          <ArrowDownRight className="w-4 h-4 text-green-200" />
          <span>{isBn ? '+ টাকা জমা নিলেন (Debit)' : '+ Receive Cash Payment'}</span>
        </button>
      </div>

      {/* Transaction Ledger Section */}
      <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-4 sm:p-6 border border-white/15 shadow-xl space-y-4">
        {/* Header & Filter Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <FileText className="w-5 h-5 text-pink-400" />
            <span>{isBn ? 'লেনদেন ইতিহাস ও খাতা' : 'Transaction History'}</span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-pink-500/20 text-pink-200 border border-pink-400/30">
              {customerTxs.length} {isBn ? 'টি এন্ট্রি' : 'entries'}
            </span>
          </h3>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 p-1 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 text-xs font-semibold self-start sm:self-auto">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 rounded-xl transition ${
                filterType === 'all'
                  ? 'bg-pink-600 text-white shadow-md font-bold'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              {isBn ? 'সকল লেনদেন' : 'All'}
            </button>
            <button
              onClick={() => setFilterType('credit')}
              className={`px-3 py-1.5 rounded-xl transition ${
                filterType === 'credit'
                  ? 'bg-pink-500/40 text-pink-200 border border-pink-400/40 shadow-md font-bold'
                  : 'text-pink-300 hover:bg-white/10'
              }`}
            >
              {isBn ? 'বাকি এন্ট্রি' : 'Credit'}
            </button>
            <button
              onClick={() => setFilterType('debit')}
              className={`px-3 py-1.5 rounded-xl transition ${
                filterType === 'debit'
                  ? 'bg-green-500/30 text-green-300 border border-green-500/40 shadow-md font-bold'
                  : 'text-green-300 hover:bg-white/10'
              }`}
            >
              {isBn ? 'জমা এন্ট্রি' : 'Debit'}
            </button>
          </div>
        </div>

        {/* Ledger List */}
        {filteredTxs.length === 0 ? (
          <div className="py-12 text-center text-white/40 text-xs">
            {isBn ? 'এই ফিল্টারে কোনো লেনদেন পাওয়া যায়নি' : 'No transactions found.'}
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredTxs.map((tx) => {
              const isCredit = tx.type === 'credit';
              const formattedDate = new Date(tx.date).toLocaleString(isBn ? 'bn-BD' : 'en-US', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <div
                  key={tx.id}
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                    isCredit
                      ? 'bg-pink-500/10 border-pink-400/20 hover:border-pink-400/40'
                      : 'bg-green-500/10 border-green-500/20 hover:border-green-500/40'
                  }`}
                >
                  {/* Left Icon & Details */}
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isCredit
                          ? 'bg-pink-500/20 text-pink-300 border border-pink-400/30'
                          : 'bg-green-500/20 text-green-300 border border-green-500/30'
                      }`}
                    >
                      {isCredit ? (
                        <ArrowUpRight className="w-5 h-5" />
                      ) : (
                        <ArrowDownRight className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-bold text-xs px-2 py-0.5 rounded-md ${
                            isCredit
                              ? 'bg-pink-500/30 text-pink-200 border border-pink-400/30'
                              : 'bg-green-500/30 text-green-200 border border-green-500/30'
                          }`}
                        >
                          {isCredit ? (isBn ? 'বাকি (Credit)' : 'Credit') : (isBn ? 'জমা (Paid)' : 'Payment')}
                        </span>
                        <span className="text-[11px] text-white/50 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-white/40" />
                          <span>{formattedDate}</span>
                        </span>
                      </div>

                      <p className="font-semibold text-white text-xs sm:text-sm mt-1 truncate">
                        {tx.description}
                      </p>

                      {tx.note && (
                        <p className="text-[11px] text-white/50 italic mt-0.5">
                          নোট: {tx.note}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right Amount & Delete Button */}
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <span
                        className={`text-base sm:text-lg font-black ${
                          isCredit ? 'text-pink-300' : 'text-green-300'
                        }`}
                      >
                        {isCredit ? '+' : '-'}৳{tx.amount.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        if (
                          window.confirm(
                            isBn ? 'আপনি কি এই লেনদেন এন্ট্রিটি মুছে ফেলতে চান?' : 'Delete transaction entry?'
                          )
                        ) {
                          onDeleteTransaction(tx.id);
                        }
                      }}
                      className="p-1.5 rounded-xl text-white/30 hover:text-rose-400 hover:bg-rose-500/20 transition"
                      title={isBn ? 'এন্ট্রি মুছুন' : 'Delete entry'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
