import React from 'react';
import { Phone, MapPin, MessageSquare, Plus, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { Customer, Transaction, ShopSettings } from '../types';
import { calculateCustomerBalance } from '../lib/storage';

interface CustomerCardProps {
  customer: Customer;
  transactions: Transaction[];
  settings: ShopSettings;
  onSelectCustomer: (customer: Customer) => void;
  onAddTransaction: (customer: Customer) => void;
  onOpenWhatsapp: (customer: Customer, dueAmount: number) => void;
  isBn: boolean;
}

export const CustomerCard: React.FC<CustomerCardProps> = ({
  customer,
  transactions,
  settings,
  onSelectCustomer,
  onAddTransaction,
  onOpenWhatsapp,
  isBn,
}) => {
  const dueBalance = calculateCustomerBalance(customer.id, transactions);
  const initials = customer.name.slice(0, 2).toUpperCase();

  return (
    <div className="group relative bg-white/10 backdrop-blur-xl rounded-3xl p-4 sm:p-5 border border-white/15 shadow-xl hover:bg-white/15 hover:border-pink-400/40 transition-all duration-200 flex flex-col justify-between gap-3">
      {/* Top Details */}
      <div className="flex items-start justify-between gap-3">
        {/* Left Info */}
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${customer.avatarColor || 'from-pink-500 to-purple-600'} text-white font-bold text-base flex items-center justify-center shadow-lg border border-white/20 shrink-0`}
          >
            {initials}
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-white text-base group-hover:text-pink-200 transition-colors truncate">
              {customer.name}
            </h3>
            <div className="flex items-center gap-2 text-xs text-white/70 mt-0.5">
              <a
                href={`tel:${customer.phone}`}
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-1 text-white/80 hover:text-pink-300 transition"
              >
                <Phone className="w-3 h-3 text-pink-400" />
                <span>{customer.phone}</span>
              </a>
              {customer.address && (
                <>
                  <span className="text-white/30">•</span>
                  <span className="flex items-center gap-1 text-white/70 truncate">
                    <MapPin className="w-3 h-3 text-pink-400 shrink-0" />
                    <span className="truncate">{customer.address}</span>
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Due Status Badge */}
        <div className="text-right shrink-0">
          {dueBalance > 0 ? (
            <div className="inline-flex flex-col items-end">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-pink-500/25 text-pink-200 border border-pink-400/40 shadow-sm">
                <AlertCircle className="w-3 h-3 text-pink-400" />
                <span>{isBn ? 'বাকি:' : 'Due:'} ৳{dueBalance.toLocaleString('en-IN')}</span>
              </span>
            </div>
          ) : dueBalance === 0 ? (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-green-300 border border-green-500/40">
              <CheckCircle2 className="w-3 h-3 text-green-400" />
              <span>{isBn ? 'পরিশোধিত' : 'Zero Due'}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-200 border border-purple-400/40">
              <span>{isBn ? 'অগ্রিম: ' : 'Adv: '}৳{Math.abs(dueBalance).toLocaleString('en-IN')}</span>
            </span>
          )}
        </div>
      </div>

      {customer.notes && (
        <p className="text-xs text-white/70 bg-white/5 p-2 rounded-xl border border-white/10 italic truncate">
          "{customer.notes}"
        </p>
      )}

      {/* Action Buttons Row */}
      <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
        {/* WhatsApp Button */}
        <button
          onClick={() => onOpenWhatsapp(customer, dueBalance)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-green-600 hover:bg-green-500 text-white shadow-md transition active:scale-95"
          title={isBn ? 'হোয়াটসঅ্যাপ রিমাইন্ডার পাঠান' : 'Send WhatsApp Reminder'}
          id={`wa-btn-${customer.id}`}
        >
          <MessageSquare className="w-3.5 h-3.5 fill-current" />
          <span>{isBn ? 'হোয়াটসঅ্যাপ' : 'WhatsApp'}</span>
        </button>

        {/* Add Entry Button */}
        <button
          onClick={() => onAddTransaction(customer)}
          className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-pink-500/20 hover:bg-pink-500/30 text-pink-200 border border-pink-500/40 transition active:scale-95"
          id={`add-tx-btn-${customer.id}`}
        >
          <Plus className="w-3.5 h-3.5 text-pink-300" />
          <span>{isBn ? 'হিসাব যোগ' : '+ Entry'}</span>
        </button>

        {/* Full Ledger Button */}
        <button
          onClick={() => onSelectCustomer(customer)}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 transition active:scale-95"
          title={isBn ? 'সম্পূর্ণ খাতা দেখুন' : 'View Full Ledger'}
          id={`view-ledger-btn-${customer.id}`}
        >
          <ArrowRight className="w-4 h-4 text-pink-200" />
        </button>
      </div>
    </div>
  );
};
