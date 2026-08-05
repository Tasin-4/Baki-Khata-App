import React, { useState, useEffect } from 'react';
import {
  X,
  Store,
  User,
  Phone,
  MapPin,
  MessageSquare,
  Globe,
  RefreshCw,
  Trash2,
  Check,
  Sparkles,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  KeyRound,
} from 'lucide-react';
import { ShopSettings, ShopAccount } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ShopSettings;
  activeShop: ShopAccount | null;
  onSaveSettings: (newSettings: ShopSettings, newPin?: string) => void;
  onResetSampleData: () => void;
  onClearAllData: () => void;
  onDeleteShop: (pinConfirm: string) => boolean;
  isBn: boolean;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  activeShop,
  onSaveSettings,
  onResetSampleData,
  onClearAllData,
  onDeleteShop,
  isBn,
}) => {
  const [shopName, setShopName] = useState(settings.shopName);
  const [proprietorName, setProprietorName] = useState(settings.proprietorName);
  const [phone, setPhone] = useState(settings.phone);
  const [address, setAddress] = useState(settings.address);
  const [language, setLanguage] = useState(settings.language);

  // PIN / Password Change State
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [pinError, setPinError] = useState('');

  // Delete Shop Account State
  const [showDeleteShopForm, setShowDeleteShopForm] = useState(false);
  const [deletePinInput, setDeletePinInput] = useState('');
  const [deleteShopError, setDeleteShopError] = useState('');

  const [customWhatsappTemplate, setCustomWhatsappTemplate] = useState(
    settings.customWhatsappTemplate ||
      'নমস্কার/হ্যালো {name}, আপনার {shop_name} দোকানে বর্তমান বাকির পরিমাণ {amount}। ধন্যবাদ!'
  );
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShopName(settings.shopName);
      setProprietorName(settings.proprietorName);
      setPhone(settings.phone);
      setAddress(settings.address);
      setLanguage(settings.language);
      setCurrentPin('');
      setNewPin('');
      setConfirmPin('');
      setPinError('');
      setShowDeleteShopForm(false);
      setDeletePinInput('');
      setDeleteShopError('');
      setSavedSuccess(false);
    }
  }, [isOpen, settings]);

  const handleConfirmDeleteShop = () => {
    setDeleteShopError('');
    if (!deletePinInput.trim()) {
      setDeleteShopError(isBn ? 'অনুগ্রহ করে সিকিউরিটি পিন প্রবেশ করুন' : 'Please enter security PIN');
      return;
    }

    const success = onDeleteShop(deletePinInput.trim());
    if (!success) {
      setDeleteShopError(isBn ? 'ভুল পিন কোড! পিন সঠিক নয়।' : 'Incorrect PIN code!');
    } else {
      onClose();
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');

    let updatedPinToSave: string | undefined = undefined;

    // If user attempted to change PIN
    if (newPin.trim() || confirmPin.trim()) {
      if (newPin.trim().length < 4) {
        setPinError(isBn ? 'নতুন পিন কোড অন্তত ৪ ডিজিটের হতে হবে!' : 'New PIN must be at least 4 digits!');
        return;
      }
      if (newPin.trim() !== confirmPin.trim()) {
        setPinError(isBn ? 'নতুন পিন কোড এবং নিশ্চিতকরণ পিন মিলছে না!' : 'New PIN and Confirm PIN do not match!');
        return;
      }

      // If activeShop has existing PIN, verify current PIN if entered
      if (activeShop?.pin && currentPin.trim() && currentPin.trim() !== activeShop.pin) {
        setPinError(isBn ? 'বর্তমান পিন নম্বর সঠিক নয়!' : 'Current PIN is incorrect!');
        return;
      }

      updatedPinToSave = newPin.trim();
    }

    onSaveSettings(
      {
        ...settings,
        shopName: shopName.trim() || 'আমার মুদি দোকান',
        proprietorName: proprietorName.trim() || 'দোকানদার',
        phone: phone.trim(),
        address: address.trim(),
        language,
        customWhatsappTemplate,
      },
      updatedPinToSave
    );

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2d0b3b]/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#2d0b3b]/95 backdrop-blur-2xl rounded-3xl w-full max-w-lg shadow-2xl border border-white/20 text-white overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-white/10 p-5 text-white flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center border border-white/20 shadow-lg shrink-0">
              <Store className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white">
                {isBn ? 'দোকানের বিবরণ ও পিন পরিবর্তন' : 'Store Details & Security PIN'}
              </h2>
              <p className="text-xs text-white/60">
                {isBn ? 'দোকানের প্রোফাইল তথ্য ও লগইন পাসওয়ার্ড পরিবর্তন করুন' : 'Update store details & security PIN'}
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
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
          {savedSuccess && (
            <div className="p-3 bg-green-500/20 border border-green-500/30 text-green-300 font-bold rounded-2xl text-center animate-bounce">
              ✓ {isBn ? 'দোকানের বিবরণ ও পিন সফলভাবে আপডেট করা হয়েছে!' : 'Store details & PIN updated successfully!'}
            </div>
          )}

          {/* Section 1: Store Details */}
          <div className="p-4 rounded-3xl bg-white/10 border border-white/15 space-y-3">
            <h3 className="font-extrabold text-xs text-pink-200 uppercase tracking-wider flex items-center gap-2 border-b border-white/10 pb-2">
              <Store className="w-4 h-4 text-pink-300" />
              <span>{isBn ? 'দোকানের বিবরণ (Store Profile)' : 'Store Profile Details'}</span>
            </h3>

            {/* Shop Name */}
            <div>
              <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1.5">
                <span>{isBn ? 'দোকানের নাম *' : 'Store Name *'}</span>
              </label>
              <input
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-white/20 focus:border-pink-400 focus:ring-2 focus:ring-pink-400/30 outline-none text-sm transition bg-black/30 font-bold text-white placeholder-white/40"
                required
              />
            </div>

            {/* Proprietor Name */}
            <div>
              <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-pink-300" />
                <span>{isBn ? 'স্বত্বাধিকারীর নাম *' : 'Proprietor Name *'}</span>
              </label>
              <input
                type="text"
                value={proprietorName}
                onChange={(e) => setProprietorName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-white/20 focus:border-pink-400 outline-none text-xs transition bg-black/30 text-white"
                required
              />
            </div>

            {/* Phone & Address */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-pink-300" />
                  <span>{isBn ? 'মোবাইল নম্বর' : 'Phone'}</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-white/20 focus:border-pink-400 outline-none text-xs bg-black/30 text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-pink-300" />
                  <span>{isBn ? 'দোকানের ঠিকানা' : 'Address'}</span>
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-white/20 focus:border-pink-400 outline-none text-xs bg-black/30 text-white"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Login PIN / Password Change */}
          <div className="p-4 rounded-3xl bg-pink-950/40 border border-pink-500/30 space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-pink-500/20 pb-2">
              <h3 className="font-extrabold text-xs text-pink-200 uppercase tracking-wider flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-pink-300" />
                <span>{isBn ? 'লগইন পাসওয়ার্ড / পিন পরিবর্তন' : 'Change Login PIN / Password'}</span>
              </h3>
              <span className="text-[10px] bg-pink-500/20 text-pink-300 px-2 py-0.5 rounded-full font-mono border border-pink-500/30">
                {activeShop ? `বর্তমান পিন: ${activeShop.pin}` : 'Default: 1234'}
              </span>
            </div>

            {/* Current PIN (Optional verification) */}
            {activeShop?.pin && (
              <div>
                <label className="block text-[11px] font-bold text-pink-200 mb-1">
                  {isBn ? 'বর্তমান পিন নম্বর (যদি থাকে)' : 'Current Security PIN'}
                </label>
                <input
                  type={showPin ? 'text' : 'password'}
                  value={currentPin}
                  onChange={(e) => setCurrentPin(e.target.value)}
                  placeholder="••••"
                  maxLength={6}
                  className="w-full px-3.5 py-2 rounded-xl border border-white/20 bg-black/40 text-white font-mono tracking-widest outline-none focus:border-pink-400 text-xs"
                />
              </div>
            )}

            {/* New PIN & Confirm PIN */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-pink-200 mb-1">
                  {isBn ? 'নতুন পিন কোড (যেমন: 5678)' : 'New PIN Code'}
                </label>
                <div className="relative">
                  <input
                    type={showPin ? 'text' : 'password'}
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value)}
                    placeholder="1234"
                    maxLength={6}
                    className="w-full px-3.5 py-2 rounded-xl border border-white/20 bg-black/40 text-white font-mono tracking-widest outline-none focus:border-pink-400 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin(!showPin)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
                  >
                    {showPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-pink-200 mb-1">
                  {isBn ? 'নতুন পিন পুনরায় দিন' : 'Confirm New PIN'}
                </label>
                <input
                  type={showPin ? 'text' : 'password'}
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value)}
                  placeholder="1234"
                  maxLength={6}
                  className="w-full px-3.5 py-2 rounded-xl border border-white/20 bg-black/40 text-white font-mono tracking-widest outline-none focus:border-pink-400 text-xs"
                />
              </div>
            </div>

            {pinError && (
              <p className="p-2 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-300 text-[11px] font-bold text-center">
                ✕ {pinError}
              </p>
            )}

            <p className="text-[10px] text-pink-300/80 leading-relaxed">
              💡 {isBn ? 'নতুন পিন সংরক্ষণ করলে পরবর্তীতে এই দোকানে প্রবেশ করতে উক্ত পিনটি ব্যবহার করতে হবে।' : 'Saving a new PIN will protect this store login.'}
            </p>
          </div>

          {/* Section 3: App Language */}
          <div>
            <label className="block text-xs font-bold text-pink-100 mb-1.5 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-pink-300" />
              <span>{isBn ? 'অ্যাপের ভাষা (Language)' : 'App Language'}</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLanguage('bn')}
                className={`py-2 px-3 rounded-2xl font-bold transition text-xs flex items-center justify-center gap-2 ${
                  language === 'bn'
                    ? 'bg-pink-600 text-white border border-pink-400 shadow-md'
                    : 'bg-white/10 text-white border border-white/15 hover:bg-white/20'
                }`}
              >
                <span>🇧🇩 বাংলা</span>
                {language === 'bn' && <Check className="w-3.5 h-3.5 text-pink-200" />}
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`py-2 px-3 rounded-2xl font-bold transition text-xs flex items-center justify-center gap-2 ${
                  language === 'en'
                    ? 'bg-pink-600 text-white border border-pink-400 shadow-md'
                    : 'bg-white/10 text-white border border-white/15 hover:bg-white/20'
                }`}
              >
                <span>🇬🇧 English</span>
                {language === 'en' && <Check className="w-3.5 h-3.5 text-pink-200" />}
              </button>
            </div>
          </div>

          {/* Section 4: Custom WhatsApp Template */}
          <div>
            <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-green-300" />
                <span>{isBn ? 'কাস্টম হোয়াটসঅ্যাপ বার্তা টেমপ্লেট:' : 'Custom WhatsApp Message:'}</span>
              </span>
              <span className="text-[10px] text-pink-300 font-semibold">{isBn ? 'ট্যাগ সমর্থিত' : 'Tags supported'}</span>
            </label>

            <textarea
              rows={3}
              value={customWhatsappTemplate}
              onChange={(e) => setCustomWhatsappTemplate(e.target.value)}
              className="w-full p-3 rounded-2xl border border-white/20 focus:border-pink-400 outline-none text-xs bg-black/30 text-white font-medium"
            />
          </div>

          {/* Section 5: Reset / Demo Data */}
          <div className="p-4 rounded-3xl bg-white/10 border border-white/15 space-y-2">
            <h4 className="font-bold text-pink-200 text-xs flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-pink-300" />
              <span>{isBn ? 'ডাটা রিসেট ম্যানেজমেন্ট' : 'Data Management'}</span>
            </h4>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(isBn ? 'নমুনা ডাটা পুনরায় রিসেট করবেন?' : 'Reset sample data?')) {
                    onResetSampleData();
                    onClose();
                  }
                }}
                className="flex-1 py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold text-xs flex items-center justify-center gap-1 transition"
              >
                <RefreshCw className="w-3.5 h-3.5 text-pink-300" />
                <span>{isBn ? 'স্যাম্পল ডাটা লোড' : 'Load Sample Data'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (window.confirm(isBn ? 'সব গ্রাহক ও বাকির হিসাব মুছে ফেলবেন?' : 'Clear all data?')) {
                    onClearAllData();
                    onClose();
                  }
                }}
                className="flex-1 py-2 px-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 text-rose-200 font-bold text-xs flex items-center justify-center gap-1 transition"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-300" />
                <span>{isBn ? 'সব ডাটা মুছুন' : 'Clear All Data'}</span>
              </button>
            </div>
          </div>

          {/* Section 6: Danger Zone - Delete Store Account with PIN */}
          <div className="p-4 rounded-3xl bg-rose-950/40 border border-rose-500/30 space-y-3">
            <div className="flex items-center justify-between border-b border-rose-500/20 pb-2">
              <h4 className="font-extrabold text-xs text-rose-300 uppercase tracking-wider flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-rose-400" />
                <span>{isBn ? 'দোকান ডিলিট করুন (Danger Zone)' : 'Delete Store Account'}</span>
              </h4>
            </div>

            {!showDeleteShopForm ? (
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] text-rose-200/80">
                  {isBn
                    ? 'দোকান স্থায়ীভাবে মুছে ফেলতে সিকিউরিটি পিন দিন'
                    : 'Permanently delete this store using PIN'}
                </p>
                <button
                  type="button"
                  onClick={() => setShowDeleteShopForm(true)}
                  className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shrink-0 shadow-md transition active:scale-95"
                >
                  {isBn ? 'দোকান রিমুভ করুন' : 'Delete Store'}
                </button>
              </div>
            ) : (
              <div className="space-y-2.5 pt-1 animate-fadeIn">
                <p className="text-[11px] text-rose-200 font-semibold">
                  ⚠️ {isBn ? 'দোকান নিশ্চিতভাবে মুছে ফেলতে আপনার পিন দিন:' : 'Enter store PIN to confirm deletion:'}
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="password"
                    maxLength={6}
                    value={deletePinInput}
                    onChange={(e) => setDeletePinInput(e.target.value)}
                    placeholder={isBn ? 'পিন দিন (যেমন: 1234)' : 'Enter PIN'}
                    className="flex-1 px-3 py-2 rounded-xl border border-rose-500/40 bg-black/50 text-white font-mono text-center text-xs tracking-widest outline-none focus:border-rose-400"
                  />
                  <button
                    type="button"
                    onClick={handleConfirmDeleteShop}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs shadow-md transition active:scale-95 shrink-0"
                  >
                    {isBn ? 'নিশ্চিত ডিলিট' : 'Confirm Delete'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeleteShopForm(false);
                      setDeletePinInput('');
                      setDeleteShopError('');
                    }}
                    className="px-2.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 text-xs"
                  >
                    {isBn ? 'বাতিল' : 'Cancel'}
                  </button>
                </div>

                {deleteShopError && (
                  <p className="p-2 rounded-xl bg-rose-500/30 border border-rose-500/40 text-rose-200 text-[11px] font-bold text-center">
                    ✕ {deleteShopError}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Footer Submit */}
          <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-2xl font-bold bg-white/10 hover:bg-white/20 border border-white/15 text-white/80 transition"
            >
              {isBn ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-2xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white shadow-lg transition active:scale-95"
              id="save-settings-btn"
            >
              {isBn ? 'তথ্য ও পিন সংরক্ষণ করুন' : 'Save Details & PIN'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
