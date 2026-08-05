import React, { useState, useEffect } from 'react';
import { X, ArrowDownRight, ArrowUpRight, Calendar, DollarSign, Tag, FileText, CheckCircle2 } from 'lucide-react';
import { Customer, Transaction, TransactionType } from '../types';
import { calculateCustomerBalance } from '../lib/storage';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (txData: {
    customerId: string;
    type: TransactionType;
    amount: number;
    date: string;
    description: string;
    note?: string;
  }) => void;
  customers: Customer[];
  selectedCustomer?: Customer | null;
  transactions: Transaction[];
  isBn: boolean;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  customers,
  selectedCustomer,
  transactions,
  isBn,
}) => {
  const [customerId, setCustomerId] = useState('');
  const [type, setType] = useState<TransactionType>('credit');
  const [amount, setAmount] = useState<number | ''>('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 16));
  const [description, setDescription] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (selectedCustomer) {
      setCustomerId(selectedCustomer.id);
    } else if (customers.length > 0) {
      setCustomerId(customers[0].id);
    }
    setType('credit');
    setAmount('');
    setDate(new Date().toISOString().slice(0, 16));
    setDescription('');
    setNote('');
    setError('');
  }, [selectedCustomer, customers, isOpen]);

  if (!isOpen) return null;

  const currentCustomer = customers.find((c) => c.id === customerId);
  const currentDue = currentCustomer ? calculateCustomerBalance(currentCustomer.id, transactions) : 0;

  const handleSettleAllDue = () => {
    if (currentDue > 0) {
      setType('debit');
      setAmount(currentDue);
      setDescription(isBn ? 'সম্পূর্ণ বকেয়া জমা করলেন' : 'Settled full due balance');
      setNote(isBn ? 'ক্যাশ জমা' : 'Full Payment');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId) {
      setError(isBn ? 'গ্রাহক নির্বাচন করুন' : 'Please select a customer');
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setError(isBn ? 'সঠিক টাকার পরিমাণ লিখুন' : 'Valid amount is required');
      return;
    }

    onSave({
      customerId,
      type,
      amount: Number(amount),
      date: new Date(date).toISOString(),
      description: description.trim() || (type === 'credit' ? (isBn ? 'পণ্য বাকি ক্রয়' : 'Credit purchase') : (isBn ? 'টাকা জমা প্রদান' : 'Payment received')),
      note: note.trim(),
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2d0b3b]/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#2d0b3b]/95 backdrop-blur-2xl rounded-3xl w-full max-w-lg shadow-2xl border border-white/20 text-white overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-white/10 p-5 text-white flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
              {type === 'credit' ? (
                <ArrowUpRight className="w-6 h-6 text-pink-300" />
              ) : (
                <ArrowDownRight className="w-6 h-6 text-green-300" />
              )}
            </div>
            <div>
              <h2 className="text-lg font-bold">
                {type === 'credit'
                  ? isBn
                    ? 'নতুন বাকি হিসাব (Credit Give)'
                    : 'Add Credit (Goods Sold)'
                  : isBn
                  ? 'টাকা জমা হিসাব (Cash Receive)'
                  : 'Add Payment Received'}
              </h2>
              <p className="text-xs text-white/60">
                {isBn ? 'দৈনিক লেনদেন খাতায় ইন্ট্রি দিন' : 'Log daily ledger entry'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {error && (
            <div className="p-3 bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-semibold rounded-2xl">
              {error}
            </div>
          )}

          {/* Type Toggle Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1.5 bg-white/10 rounded-2xl border border-white/20 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setType('credit')}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-xs transition ${
                type === 'credit'
                  ? 'bg-pink-600 text-white shadow-md'
                  : 'text-pink-300 hover:bg-white/10'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>{isBn ? 'বাকি দিলাম (বাকি)' : 'Credit (Baki Give)'}</span>
            </button>
            <button
              type="button"
              onClick={() => setType('debit')}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-xs transition ${
                type === 'debit'
                  ? 'bg-green-600 text-white shadow-md'
                  : 'text-green-300 hover:bg-white/10'
              }`}
            >
              <ArrowDownRight className="w-4 h-4" />
              <span>{isBn ? 'জমা পেলাম (জমা)' : 'Debit (Cash Paid)'}</span>
            </button>
          </div>

          {/* Customer Selection */}
          <div>
            <label className="block text-xs font-bold text-pink-100 mb-1">
              {isBn ? 'গ্রাহক নির্বাচন করুন *' : 'Select Customer *'}
            </label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-white/20 focus:border-pink-400 focus:ring-2 focus:ring-pink-500/40 outline-none text-sm transition bg-[#2d0b3b] text-white font-semibold"
              required
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#2d0b3b] text-white">
                  {c.name} ({c.phone}) - {isBn ? 'বাকি: ' : 'Due: '}৳
                  {calculateCustomerBalance(c.id, transactions).toLocaleString('en-IN')}
                </option>
              ))}
            </select>
          </div>

          {/* Customer Current Due Notice */}
          {currentCustomer && (
            <div className="flex items-center justify-between p-3 rounded-2xl bg-white/10 border border-white/15 text-xs text-white">
              <span className="text-white/80 font-medium">
                {currentCustomer.name} - {isBn ? 'বর্তমান বকেয়া:' : 'Current Due:'}
              </span>
              <div className="flex items-center gap-2">
                <span className="font-bold text-pink-300 text-sm">
                  ৳{currentDue.toLocaleString('en-IN')}
                </span>
                {currentDue > 0 && type === 'debit' && (
                  <button
                    type="button"
                    onClick={handleSettleAllDue}
                    className="px-2 py-1 rounded-lg bg-green-600 text-white font-bold text-[10px] hover:bg-green-500 transition"
                  >
                    {isBn ? 'সব পরিশোধ করুন' : 'Full Settle'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Amount Field */}
          <div>
            <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-pink-400" />
              <span>{isBn ? 'টাকার পরিমাণ (৳) *' : 'Amount (৳) *'}</span>
            </label>
            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value ? Number(e.target.value) : '')}
              placeholder="0.00"
              className="w-full px-4 py-3 rounded-2xl border border-white/20 focus:border-pink-400 focus:ring-2 focus:ring-pink-500/40 outline-none text-xl font-bold text-white transition bg-white/10 placeholder-white/40"
              required
            />
            {/* Quick Amount Chips */}
            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              {[100, 200, 500, 1000, 2000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setAmount((prev) => (Number(prev) || 0) + amt)}
                  className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-white/10 text-pink-200 border border-white/15 hover:bg-white/20 transition"
                >
                  +৳{amt}
                </button>
              ))}
            </div>
          </div>

          {/* Description / Item Names */}
          <div>
            <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-pink-400" />
              <span>
                {type === 'credit'
                  ? isBn
                    ? 'পণ্যের বিবরণ (যেমন: চাল ৫কেজি, চিনি ২কেজি)'
                    : 'Items Purchased'
                  : isBn
                  ? 'জমার বিবরণ (যেমন: নগদ ক্যাশ, বিকাশ जमा)'
                  : 'Payment Method / Notes'}
              </span>
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                type === 'credit'
                  ? isBn
                    ? 'যেমন: মিনিকেট চাল ৫ কেজি, সয়াবিন তেল ১ লিটার'
                    : 'e.g., Rice 5kg, Oil 1L'
                  : isBn
                  ? 'যেমন: নগদ ক্যাশ পরিশোধ বা বিকাশ'
                  : 'e.g., Cash or bKash'
              }
              className="w-full px-4 py-2.5 rounded-2xl border border-white/20 focus:border-pink-400 focus:ring-2 focus:ring-pink-500/40 outline-none text-sm transition bg-white/10 text-white placeholder-white/40"
            />
          </div>

          {/* Date Picker */}
          <div>
            <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-pink-400" />
              <span>{isBn ? 'তারিখ ও সময়' : 'Date & Time'}</span>
            </label>
            <input
              type="datetime-local"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-white/20 focus:border-pink-400 outline-none text-sm bg-white/10 text-white"
            />
          </div>

          {/* Extra Note */}
          <div>
            <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-pink-400" />
              <span>{isBn ? 'অতিরিক্ত মেমো নোট (ঐচ্ছিক)' : 'Receipt / Memo Note (Optional)'}</span>
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={isBn ? 'যেমন: বিল নং #১০৪, জরুরী খাতা' : 'Optional memo note'}
              className="w-full px-4 py-2.5 rounded-2xl border border-white/20 focus:border-pink-400 outline-none text-sm bg-white/10 text-white placeholder-white/40"
            />
          </div>

          {/* Submit Action */}
          <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-2xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white/80 transition border border-white/10"
            >
              {isBn ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              className={`px-6 py-2.5 rounded-2xl text-xs font-bold text-white shadow-lg transition active:scale-95 ${
                type === 'credit'
                  ? 'bg-pink-600 hover:bg-pink-500'
                  : 'bg-green-600 hover:bg-green-500'
              }`}
            >
              {type === 'credit'
                ? isBn
                  ? 'বাকি এন্টি সংরক্ষণ'
                  : 'Save Credit'
                : isBn
                ? 'জমা এন্টি সংরক্ষণ'
                : 'Save Payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
