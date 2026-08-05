import React, { useState, useEffect } from 'react';
import { X, User, Phone, MapPin, FileText, Sparkles, Check } from 'lucide-react';
import { Customer } from '../types';

interface CustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (customerData: Partial<Customer>, initialDue?: number) => void;
  existingCustomer?: Customer | null;
  isBn: boolean;
}

const AVATAR_COLORS = [
  'from-pink-500 to-purple-600',
  'from-purple-500 to-indigo-600',
  'from-rose-500 to-pink-600',
  'from-fuchsia-500 to-purple-600',
  'from-violet-500 to-purple-500',
  'from-pink-600 to-rose-700',
];

export const CustomerModal: React.FC<CustomerModalProps> = ({
  isOpen,
  onClose,
  onSave,
  existingCustomer,
  isBn,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0]);
  const [initialDue, setInitialDue] = useState<number | ''>('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (existingCustomer) {
      setName(existingCustomer.name);
      setPhone(existingCustomer.phone);
      setAddress(existingCustomer.address || '');
      setNotes(existingCustomer.notes || '');
      setAvatarColor(existingCustomer.avatarColor || AVATAR_COLORS[0]);
      setInitialDue('');
    } else {
      setName('');
      setPhone('');
      setAddress('');
      setNotes('');
      setAvatarColor(AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]);
      setInitialDue('');
    }
    setError('');
  }, [existingCustomer, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(isBn ? 'অনুগ্রহ করে গ্রাহকের নাম লিখুন' : 'Customer name is required');
      return;
    }
    if (!phone.trim()) {
      setError(isBn ? 'অনুগ্রহ করে সঠিক মোবাইল নম্বর লিখুন' : 'Phone number is required');
      return;
    }

    onSave(
      {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        notes: notes.trim(),
        avatarColor,
      },
      typeof initialDue === 'number' && initialDue > 0 ? initialDue : undefined
    );

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2d0b3b]/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#2d0b3b]/95 backdrop-blur-2xl rounded-3xl w-full max-w-lg shadow-2xl border border-white/20 text-white overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-white/10 p-5 text-white flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
              <User className="w-5 h-5 text-pink-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold">
                {existingCustomer
                  ? isBn
                    ? 'গ্রাহক তথ্য এডিট করুন'
                    : 'Edit Customer'
                  : isBn
                  ? 'নতুন গ্রাহক যোগ করুন'
                  : 'Add New Customer'}
              </h2>
              <p className="text-xs text-white/60">
                {isBn ? 'গ্রাহকের নাম, ফোন নম্বর ও বিস্তারিত প্রোফাইল' : 'Customer profile details'}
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {error && (
            <div className="p-3 bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-semibold rounded-2xl">
              {error}
            </div>
          )}

          {/* Name Field */}
          <div>
            <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-pink-400" />
              <span>{isBn ? 'গ্রাহকের নাম *' : 'Customer Name *'}</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isBn ? 'যেমন: মো: রফিকুল ইসলাম' : 'e.g., Rafiqul Islam'}
              className="w-full px-4 py-2.5 rounded-2xl border border-white/20 focus:border-pink-400 focus:ring-2 focus:ring-pink-500/40 outline-none text-sm transition bg-white/10 text-white placeholder-white/40"
              required
            />
          </div>

          {/* Phone Field */}
          <div>
            <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-pink-400" />
              <span>{isBn ? 'মোবাইল নম্বর *' : 'Phone Number *'}</span>
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={isBn ? 'যেমন: 01711223344' : 'e.g., 01711223344'}
              className="w-full px-4 py-2.5 rounded-2xl border border-white/20 focus:border-pink-400 focus:ring-2 focus:ring-pink-500/40 outline-none text-sm transition bg-white/10 text-white placeholder-white/40"
              required
            />
          </div>

          {/* Address Field */}
          <div>
            <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-pink-400" />
              <span>{isBn ? 'ঠিকানা / এলাকা' : 'Address / Area'}</span>
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={isBn ? 'যেমন: বাসা ১২, রোড ৪, ব্লক সি' : 'e.g., Block C, House 12'}
              className="w-full px-4 py-2.5 rounded-2xl border border-white/20 focus:border-pink-400 focus:ring-2 focus:ring-pink-500/40 outline-none text-sm transition bg-white/10 text-white placeholder-white/40"
            />
          </div>

          {/* Initial Due (Only for new customer) */}
          {!existingCustomer && (
            <div>
              <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                <span>{isBn ? 'পূর্বের কোনো বাকি থাকলে (টাকা)' : 'Initial Previous Due (Optional)'}</span>
              </label>
              <input
                type="number"
                min="0"
                value={initialDue}
                onChange={(e) => setInitialDue(e.target.value ? Number(e.target.value) : '')}
                placeholder={isBn ? 'যেমন: 500 (যদি আগেই বাকি থাকে)' : 'e.g. 500'}
                className="w-full px-4 py-2.5 rounded-2xl border border-white/20 focus:border-pink-400 focus:ring-2 focus:ring-pink-500/40 outline-none text-sm transition bg-white/10 text-white placeholder-white/40"
              />
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-pink-400" />
              <span>{isBn ? 'নোট / বিবরণ' : 'Notes'}</span>
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isBn ? 'যেমন: নিয়মিত খরিদ্দার, মাসের ১ তারিখ পরিশোধ করেন' : 'Optional notes...'}
              className="w-full px-4 py-2.5 rounded-2xl border border-white/20 focus:border-pink-400 focus:ring-2 focus:ring-pink-500/40 outline-none text-sm transition bg-white/10 text-white placeholder-white/40"
            />
          </div>

          {/* Avatar Color Picker */}
          <div>
            <label className="block text-xs font-bold text-pink-100 mb-2">
              {isBn ? 'প্রোফাইল কালার থিম' : 'Avatar Color Theme'}
            </label>
            <div className="flex items-center gap-2">
              {AVATAR_COLORS.map((colorClass) => (
                <button
                  key={colorClass}
                  type="button"
                  onClick={() => setAvatarColor(colorClass)}
                  className={`w-9 h-9 rounded-2xl bg-gradient-to-br ${colorClass} flex items-center justify-center transition-transform ${
                    avatarColor === colorClass ? 'scale-110 ring-4 ring-pink-400 shadow-md' : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  {avatarColor === colorClass && <Check className="w-4 h-4 text-white" />}
                </button>
              ))}
            </div>
          </div>

          {/* Footer Buttons */}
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
              className="px-6 py-2.5 rounded-2xl text-xs font-bold bg-pink-600 hover:bg-pink-500 text-white shadow-lg transition active:scale-95"
            >
              {existingCustomer
                ? isBn
                  ? 'হালনাগাদ সংরক্ষণ'
                  : 'Update Customer'
                : isBn
                ? 'গ্রাহক সংরক্ষণ করুন'
                : 'Save Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
