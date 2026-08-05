import React from 'react';
import { X, Printer, MessageSquare, Store, CheckCircle2, AlertCircle } from 'lucide-react';
import { Customer, Transaction, ShopSettings } from '../types';
import { calculateCustomerBalance } from '../lib/storage';
import { openWhatsapp } from '../lib/whatsapp';

interface StatementReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: Customer | null;
  transactions: Transaction[];
  settings: ShopSettings;
  isBn: boolean;
}

export const StatementReceiptModal: React.FC<StatementReceiptModalProps> = ({
  isOpen,
  onClose,
  customer,
  transactions,
  settings,
  isBn,
}) => {
  if (!isOpen || !customer) return null;

  const customerTxs = transactions
    .filter((tx) => tx.customerId === customer.id)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const dueBalance = calculateCustomerBalance(customer.id, transactions);

  const totalCredit = customerTxs
    .filter((tx) => tx.type === 'credit')
    .reduce((s, tx) => s + tx.amount, 0);

  const totalDebit = customerTxs
    .filter((tx) => tx.type === 'debit')
    .reduce((s, tx) => s + tx.amount, 0);

  const handlePrint = () => {
    window.print();
  };

  const handleShareWhatsapp = () => {
    const text = isBn
      ? `মেমো/স্টেটমেন্ট (${settings.shopName})\nগ্রাহক: ${customer.name}\nমোট বিক্রি: ৳${totalCredit}\nমোট জমা: ৳${totalDebit}\nবর্তমান নিট বকেয়া: ৳${dueBalance}\nধন্যবাদ!`
      : `Statement from ${settings.shopName}\nCustomer: ${customer.name}\nTotal Due: ৳${dueBalance}`;

    openWhatsapp(customer.phone, text);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2d0b3b]/80 backdrop-blur-md animate-fadeIn print:p-0 print:bg-white print:static">
      <div className="bg-[#2d0b3b]/95 backdrop-blur-2xl rounded-3xl w-full max-w-lg shadow-2xl border border-white/20 text-white overflow-hidden flex flex-col max-h-[92vh] print:shadow-none print:border-none print:max-h-none print:w-full print:bg-white print:text-slate-800">
        {/* Header - Hidden on Print */}
        <div className="bg-white/10 p-4 text-white flex items-center justify-between border-b border-white/10 print:hidden">
          <div className="flex items-center gap-2">
            <Store className="w-5 h-5 text-pink-300" />
            <h2 className="text-base font-bold">
              {isBn ? 'বাকির মেমো / ডিজিটাল স্টেটমেন্ট' : 'Digital Credit Memo'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Memo Content */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1 font-sans text-white print:text-slate-800 print:p-2">
          {/* Shop Header Banner */}
          <div className="text-center pb-4 border-b border-white/10 print:border-purple-200 space-y-1">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-700 text-white font-bold text-xl mb-1 shadow-sm">
              {settings.shopName.charAt(0)}
            </div>
            <h1 className="text-xl font-black text-white print:text-purple-950">{settings.shopName}</h1>
            <p className="text-xs text-white/70 print:text-slate-600 font-medium">
              {settings.address} • মোবা: {settings.phone}
            </p>
            <p className="text-[11px] text-pink-300 print:text-purple-700 font-bold uppercase tracking-wider">
              {isBn ? 'বাকির কাস্টমার মেমো' : 'CUSTOMER CREDIT MEMO'}
            </p>
          </div>

          {/* Customer & Date Info */}
          <div className="p-3.5 rounded-2xl bg-white/10 border border-white/15 print:bg-purple-50 print:border-purple-100 flex items-center justify-between text-xs text-white print:text-slate-800">
            <div>
              <p className="text-white/60 print:text-slate-500">{isBn ? 'গ্রাহকের নাম:' : 'Customer Name:'}</p>
              <h3 className="font-bold text-white print:text-slate-900 text-sm">{customer.name}</h3>
              <p className="text-white/60 print:text-slate-500 mt-0.5">{customer.phone} {customer.address ? `• ${customer.address}` : ''}</p>
            </div>
            <div className="text-right">
              <p className="text-white/60 print:text-slate-500">{isBn ? 'তারিখ:' : 'Date:'}</p>
              <p className="font-bold text-white print:text-slate-800">
                {new Date().toLocaleDateString(isBn ? 'bn-BD' : 'en-US', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>

          {/* Ledger Table */}
          <div className="space-y-2">
            <div className="grid grid-cols-12 gap-2 text-[11px] font-bold text-pink-200 print:text-purple-900 border-b border-white/10 print:border-purple-200 pb-1.5 px-2">
              <span className="col-span-3">{isBn ? 'তারিখ' : 'Date'}</span>
              <span className="col-span-5">{isBn ? 'বিবরণ / পণ্য' : 'Item Description'}</span>
              <span className="col-span-2 text-center">{isBn ? 'টাইপ' : 'Type'}</span>
              <span className="col-span-2 text-right">{isBn ? 'টাকা (৳)' : 'Amount'}</span>
            </div>

            {customerTxs.length === 0 ? (
              <p className="text-center text-xs text-white/40 print:text-slate-400 py-4">
                {isBn ? 'কোনো লেনদেন রেকর্ড নেই' : 'No transactions.'}
              </p>
            ) : (
              <div className="space-y-1.5 text-xs">
                {customerTxs.map((tx) => {
                  const isCredit = tx.type === 'credit';
                  return (
                    <div
                      key={tx.id}
                      className={`grid grid-cols-12 gap-2 p-2 rounded-xl border text-[11px] ${
                        isCredit ? 'bg-pink-500/10 border-pink-400/20 text-white' : 'bg-green-500/10 border-green-500/20 text-white'
                      }`}
                    >
                      <span className="col-span-3 text-white/60 print:text-slate-500 truncate">
                        {new Date(tx.date).toLocaleDateString(isBn ? 'bn-BD' : 'en-US', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </span>
                      <span className="col-span-5 font-semibold text-white print:text-slate-800 truncate">
                        {tx.description}
                      </span>
                      <span
                        className={`col-span-2 text-center font-bold text-[10px] ${
                          isCredit ? 'text-pink-300' : 'text-green-300'
                        }`}
                      >
                        {isCredit ? (isBn ? 'বাকি' : 'Due') : (isBn ? 'জমা' : 'Paid')}
                      </span>
                      <span
                        className={`col-span-2 text-right font-extrabold ${
                          isCredit ? 'text-pink-300' : 'text-green-300'
                        }`}
                      >
                        ৳{tx.amount}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Statement Calculations Summary */}
          <div className="pt-3 border-t-2 border-white/10 print:border-purple-200 space-y-1 text-xs">
            <div className="flex justify-between text-white/70 print:text-slate-600">
              <span>{isBn ? 'মোট বিক্রি (বাকি):' : 'Total Credit Given:'}</span>
              <span className="font-bold text-white print:text-slate-900">৳{totalCredit.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-white/70 print:text-slate-600">
              <span>{isBn ? 'মোট জমা পাওয়া:' : 'Total Cash Received:'}</span>
              <span className="font-bold text-green-300 print:text-emerald-700">৳{totalDebit.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold pt-2 border-t border-white/10 print:border-purple-100 text-white print:text-purple-950">
              <span>{isBn ? 'বর্তমান নিট বকেয়া:' : 'Net Due Balance:'}</span>
              <span className="text-base font-black text-pink-300 print:text-rose-700">
                ৳{dueBalance.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <p className="text-center text-[10px] text-white/40 print:text-slate-400 pt-4 border-t border-white/10 print:border-slate-100 italic">
            {isBn
              ? 'ধন্যবাদ আবার আসবেন। বাকির হিসাব অ্যাপ দ্বারা প্রস্তুতকৃত।'
              : 'Thank you for your business. Generated via Baki Khata App.'}
          </p>
        </div>

        {/* Footer Actions - Hidden on Print */}
        <div className="p-4 bg-white/5 border-t border-white/10 flex items-center justify-between gap-2 print:hidden">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-2xl text-xs font-bold bg-white/10 hover:bg-white/20 border border-white/15 text-white/80 transition"
          >
            {isBn ? 'বন্ধ করুন' : 'Close'}
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShareWhatsapp}
              className="px-4 py-2.5 rounded-2xl bg-green-600 hover:bg-green-500 text-white font-bold text-xs flex items-center gap-1.5 transition active:scale-95 shadow-md"
            >
              <MessageSquare className="w-3.5 h-3.5 fill-current" />
              <span>{isBn ? 'হোয়াটসঅ্যাপ শেয়ার' : 'WhatsApp Share'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-5 py-2.5 rounded-2xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs flex items-center gap-1.5 transition active:scale-95 shadow-md"
            >
              <Printer className="w-4 h-4 text-pink-200" />
              <span>{isBn ? 'মেমো প্রিন্ট করুন' : 'Print Receipt'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
