import React, { useState } from 'react';
import { Store, User, Phone, Lock, MapPin, Sparkles, LogIn, PlusCircle, CheckCircle2, ShieldCheck, KeyRound, HelpCircle } from 'lucide-react';
import { ShopAccount } from '../types';
import { getStoredShops, registerNewShop, setActiveShopId, resetShopPinByRecovery } from '../lib/storage';
import { AppLogo } from './AppLogo';

interface ShopLoginViewProps {
  onLoginSuccess: (shop: ShopAccount) => void;
  isBn: boolean;
}

export const ShopLoginView: React.FC<ShopLoginViewProps> = ({ onLoginSuccess, isBn }) => {
  const [activeTab, setActiveTab] = useState<'login' | 'register' | 'forgot_pin'>('login');
  const [shopsList, setShopsList] = useState<ShopAccount[]>(getStoredShops());

  // Login Form
  const [selectedShopId, setSelectedShopId] = useState<string>(
    shopsList.length > 0 ? shopsList[0].id : ''
  );
  const [loginPhone, setLoginPhone] = useState(
    shopsList.length > 0 ? shopsList[0].phone : ''
  );
  const [loginPin, setLoginPin] = useState('');
  const [loginError, setLoginError] = useState('');

  // Register Form
  const [regShopName, setRegShopName] = useState('');
  const [regProprietorName, setRegProprietorName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPin, setRegPin] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regError, setRegError] = useState('');

  // Forgot PIN Form
  const [forgotPhone, setForgotPhone] = useState('');
  const [forgotProprietorName, setForgotProprietorName] = useState('');
  const [forgotNewPin, setForgotNewPin] = useState('');
  const [forgotConfirmPin, setForgotConfirmPin] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');

  const handleShopSelect = (shop: ShopAccount) => {
    setSelectedShopId(shop.id);
    setLoginPhone(shop.phone);
    setLoginPin('');
    setLoginError('');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const shops = getStoredShops();
    const shop = shops.find(
      (s) => s.id === selectedShopId || s.phone === loginPhone.trim()
    );

    if (!shop) {
      setLoginError(isBn ? 'এই নম্বরে কোনো দোকান পাওয়া যায়নি!' : 'No store found with this phone number!');
      return;
    }

    if (shop.pin && shop.pin !== loginPin.trim()) {
      setLoginError(isBn ? 'ভুল পিন কোড! সঠিক পিন দিয়ে চেষ্টা করুন (ডিফল্ট: 1234)' : 'Incorrect PIN code! (Default: 1234)');
      return;
    }

    setActiveShopId(shop.id);
    onLoginSuccess(shop);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');

    if (!regShopName.trim() || !regProprietorName.trim() || !regPhone.trim() || !regPin.trim()) {
      setRegError(isBn ? 'অনুগ্রহ করে সকল প্রয়োজনীয় তথ্য পূরণ করুন' : 'Please fill in all required fields');
      return;
    }

    const shops = getStoredShops();
    const existing = shops.find((s) => s.phone === regPhone.trim());
    if (existing) {
      setRegError(isBn ? 'এই মোবাইল নম্বরে ইতিমধ্যে একটি দোকান অ্যাকাউন্ট খোলা আছে!' : 'A store with this mobile number already exists!');
      return;
    }

    const newShop = registerNewShop({
      shopName: regShopName.trim(),
      proprietorName: regProprietorName.trim(),
      phone: regPhone.trim(),
      pin: regPin.trim(),
      address: regAddress.trim(),
    });

    setShopsList(getStoredShops());
    onLoginSuccess(newShop);
  };

  const handleForgotPinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError('');
    setForgotSuccess('');

    if (!forgotPhone.trim() || !forgotProprietorName.trim() || !forgotNewPin.trim()) {
      setForgotError(isBn ? 'অনুগ্রহ করে সকল ঘর পূরণ করুন!' : 'Please fill all required fields!');
      return;
    }

    if (forgotNewPin.trim().length < 4) {
      setForgotError(isBn ? 'নতুন পিন কোড অন্তত ৪ ডিজিটের হতে হবে!' : 'New PIN must be at least 4 digits!');
      return;
    }

    if (forgotNewPin.trim() !== forgotConfirmPin.trim()) {
      setForgotError(isBn ? 'নতুন পিন এবং নিশ্চিতকরণ পিন মিলছে না!' : 'PIN and Confirm PIN do not match!');
      return;
    }

    const res = resetShopPinByRecovery(forgotPhone, forgotProprietorName, forgotNewPin);

    if (!res.success) {
      setForgotError(isBn ? res.messageBn : res.messageEn);
      return;
    }

    setForgotSuccess(isBn ? res.messageBn : res.messageEn);
    setShopsList(getStoredShops());

    if (res.shop) {
      setSelectedShopId(res.shop.id);
      setLoginPhone(res.shop.phone);
      setLoginPin(forgotNewPin.trim());
    }

    setTimeout(() => {
      setActiveTab('login');
      setForgotSuccess('');
      setForgotPhone('');
      setForgotProprietorName('');
      setForgotNewPin('');
      setForgotConfirmPin('');
    }, 1800);
  };

  return (
    <div className="min-h-screen bg-[#2d0b3b] text-white flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Glowing Ambient Orbs */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-pink-600/30 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[500px] h-[500px] bg-purple-600/30 rounded-full blur-[160px] pointer-events-none" />

      <div className="bg-[#2d0b3b]/90 backdrop-blur-2xl rounded-3xl w-full max-w-md shadow-2xl border border-white/20 p-6 sm:p-8 space-y-6 relative z-10 my-8">
        {/* Logo & Header Title */}
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <AppLogo size="xl" showText={false} />
          </div>
          <div>
            <h1 className="text-2xl font-black bg-gradient-to-r from-pink-200 via-white to-pink-100 bg-clip-text text-transparent">
              {isBn ? 'বাকির হিসাব - ডিজিটাল খাতা' : 'Baki Khata - Store Login'}
            </h1>
            <p className="text-xs text-white/70 mt-1 flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-pink-400" />
              <span>{isBn ? 'আলাদা আলাদা দোকানের জন্য আলাদা খাতা' : 'Separate Ledger Account per Store'}</span>
            </p>
          </div>
        </div>

        {/* Login / Register / Forgot PIN Tab Switcher */}
        <div className="flex items-center gap-1 p-1 bg-white/10 rounded-2xl border border-white/15 backdrop-blur-md text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('login')}
            className={`flex-1 py-2 rounded-xl transition flex items-center justify-center gap-1.5 ${
              activeTab === 'login'
                ? 'bg-pink-600 text-white shadow-lg'
                : 'text-white/70 hover:bg-white/10'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>{isBn ? 'লগইন' : 'Login'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('register')}
            className={`flex-1 py-2 rounded-xl transition flex items-center justify-center gap-1.5 ${
              activeTab === 'register'
                ? 'bg-pink-600 text-white shadow-lg'
                : 'text-white/70 hover:bg-white/10'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>{isBn ? 'নতুন দোকান' : 'Register'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('forgot_pin')}
            className={`py-2 px-2.5 rounded-xl transition flex items-center justify-center gap-1 ${
              activeTab === 'forgot_pin'
                ? 'bg-pink-600 text-white shadow-lg'
                : 'text-white/70 hover:bg-white/10'
            }`}
            title={isBn ? 'পিন ভুলে গেছেন?' : 'Forgot PIN?'}
          >
            <KeyRound className="w-3.5 h-3.5 text-pink-300" />
            <span className="text-[11px]">{isBn ? 'পিন রিসেট' : 'Forgot PIN'}</span>
          </button>
        </div>

        {activeTab === 'login' ? (
          /* Store Login Form */
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            {/* Quick Existing Store Selector */}
            {shopsList.length > 0 && (
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-pink-200">
                  {isBn ? 'দোকান বেছে নিন:' : 'Select Registered Store:'}
                </label>
                <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                  {shopsList.map((shop) => {
                    const isSelected = selectedShopId === shop.id;
                    return (
                      <button
                        key={shop.id}
                        type="button"
                        onClick={() => handleShopSelect(shop)}
                        className={`w-full text-left p-3 rounded-2xl border transition text-xs flex items-center justify-between ${
                          isSelected
                            ? 'bg-pink-600/30 border-pink-400 text-white font-bold ring-1 ring-pink-400/50 shadow-md'
                            : 'bg-white/10 border-white/15 text-white/80 hover:bg-white/20'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-bold truncate flex items-center gap-1.5">
                            <Store className="w-3.5 h-3.5 text-pink-300 shrink-0" />
                            <span>{shop.shopName}</span>
                          </div>
                          <div className="text-[10px] text-white/60 font-mono mt-0.5">
                            স্বত্বাধিকারী: {shop.proprietorName} ({shop.phone})
                          </div>
                        </div>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-pink-300 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Phone Number Input */}
            <div>
              <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-pink-300" />
                <span>{isBn ? 'দোকানের মোবাইল নম্বর' : 'Store Phone Number'}</span>
              </label>
              <input
                type="tel"
                value={loginPhone}
                onChange={(e) => setLoginPhone(e.target.value)}
                placeholder="01700000000"
                className="w-full px-4 py-2.5 rounded-2xl border border-white/20 bg-black/30 text-white outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-400/30 text-xs font-mono"
                required
              />
            </div>

            {/* PIN Code Input */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-pink-100 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-pink-300" />
                  <span>{isBn ? 'গোপন পিন নম্বর (default: 1234)' : 'Security PIN (default: 1234)'}</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotPhone(loginPhone);
                    setActiveTab('forgot_pin');
                  }}
                  className="text-[11px] text-pink-300 hover:text-white underline font-semibold transition"
                >
                  {isBn ? 'পিন ভুলে গেছেন?' : 'Forgot PIN?'}
                </button>
              </div>
              <input
                type="password"
                maxLength={6}
                value={loginPin}
                onChange={(e) => setLoginPin(e.target.value)}
                placeholder="••••"
                className="w-full px-4 py-2.5 rounded-2xl border border-white/20 bg-black/30 text-white outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-400/30 text-sm tracking-widest font-mono text-center"
                required
              />
            </div>

            {loginError && (
              <p className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-bold text-center animate-shake">
                ✕ {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-extrabold text-xs shadow-xl transition active:scale-95 flex items-center justify-center gap-2"
              id="login-submit-btn"
            >
              <LogIn className="w-4 h-4" />
              <span>{isBn ? 'দোকানের খাতায় প্রবেশ করুন' : 'Log In to Store Ledger'}</span>
            </button>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-[11px] text-pink-200/80 leading-relaxed text-center">
              💡 <b>{isBn ? 'পরীক্ষামূলক লগইন:' : 'Test Login:'}</b> {isBn ? 'যেকোনো দোকান সিলেক্ট করে পিন কোড দিন' : 'Select any shop and enter PIN'}: <span className="font-mono font-bold text-white bg-black/40 px-1.5 py-0.5 rounded">1234</span>
            </div>
          </form>
        ) : activeTab === 'register' ? (
          /* Store Register Form */
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5 text-pink-300" />
                <span>{isBn ? 'দোকানের নাম *' : 'Store Name *'}</span>
              </label>
              <input
                type="text"
                value={regShopName}
                onChange={(e) => setRegShopName(e.target.value)}
                placeholder={isBn ? 'যেমন: বিসমিল্লাহ স্টোর' : 'e.g. Bismillah Store'}
                className="w-full px-4 py-2.5 rounded-2xl border border-white/20 bg-black/30 text-white outline-none focus:border-pink-400 text-xs font-bold"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-pink-300" />
                <span>{isBn ? 'স্বত্বাধিকারীর নাম *' : 'Proprietor Name *'}</span>
              </label>
              <input
                type="text"
                value={regProprietorName}
                onChange={(e) => setRegProprietorName(e.target.value)}
                placeholder={isBn ? 'যেমন: মো: রফিকুল ইসলাম' : 'e.g. Rafiqul Islam'}
                className="w-full px-4 py-2.5 rounded-2xl border border-white/20 bg-black/30 text-white outline-none focus:border-pink-400 text-xs"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1">
                  <Phone className="w-3 h-3 text-pink-300" />
                  <span>{isBn ? 'মোবাইল *' : 'Mobile *'}</span>
                </label>
                <input
                  type="tel"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="01700000000"
                  className="w-full px-3 py-2 rounded-2xl border border-white/20 bg-black/30 text-white outline-none focus:border-pink-400 text-xs font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1">
                  <Lock className="w-3 h-3 text-pink-300" />
                  <span>{isBn ? '৪ ডিজিট পিন *' : 'PIN *'}</span>
                </label>
                <input
                  type="password"
                  maxLength={6}
                  value={regPin}
                  onChange={(e) => setRegPin(e.target.value)}
                  placeholder="1234"
                  className="w-full px-3 py-2 rounded-2xl border border-white/20 bg-black/30 text-white outline-none focus:border-pink-400 text-xs font-mono text-center"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-pink-300" />
                <span>{isBn ? 'দোকানের ঠিকানা (ঐচ্ছিক)' : 'Store Address (Optional)'}</span>
              </label>
              <input
                type="text"
                value={regAddress}
                onChange={(e) => setRegAddress(e.target.value)}
                placeholder={isBn ? 'যেমন: ঢাকা রোড, রাজবাড়ী' : 'Address'}
                className="w-full px-4 py-2.5 rounded-2xl border border-white/20 bg-black/30 text-white outline-none focus:border-pink-400 text-xs"
              />
            </div>

            {regError && (
              <p className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-bold text-center">
                ✕ {regError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-extrabold text-xs shadow-xl transition active:scale-95 flex items-center justify-center gap-2"
              id="register-submit-btn"
            >
              <Sparkles className="w-4 h-4 text-pink-200" />
              <span>{isBn ? 'দোকান রেজিস্ট্রেশন সম্পন্ন করুন' : 'Complete Store Registration'}</span>
            </button>
          </form>
        ) : (
          /* Forgot PIN Recovery Form */
          <form onSubmit={handleForgotPinSubmit} className="space-y-3.5">
            <div className="p-3 rounded-2xl bg-pink-950/40 border border-pink-500/30 text-xs text-pink-200/90 leading-relaxed">
              💡 {isBn ? 'দোকানের মোবাইল নম্বর ও স্বত্বাধিকারীর সঠিক নাম লিখে নতুন পিন সেট করুন:' : 'Verify store details and enter a new PIN:'}
            </div>

            <div>
              <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-pink-300" />
                <span>{isBn ? 'রেজিস্টার্ড মোবাইল নম্বর *' : 'Registered Mobile Number *'}</span>
              </label>
              <input
                type="tel"
                value={forgotPhone}
                onChange={(e) => setForgotPhone(e.target.value)}
                placeholder="01700000000"
                className="w-full px-4 py-2.5 rounded-2xl border border-white/20 bg-black/30 text-white outline-none focus:border-pink-400 text-xs font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-pink-300" />
                <span>{isBn ? 'স্বত্বাধিকারীর নাম (নিরাপত্তা প্রশ্ন) *' : 'Proprietor Name (Security Question) *'}</span>
              </label>
              <input
                type="text"
                value={forgotProprietorName}
                onChange={(e) => setForgotProprietorName(e.target.value)}
                placeholder={isBn ? 'দোকান রেজিস্ট্রেশনের সময় ব্যবহৃত নাম' : 'Name used during store creation'}
                className="w-full px-4 py-2.5 rounded-2xl border border-white/20 bg-black/30 text-white outline-none focus:border-pink-400 text-xs"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1">
                  <Lock className="w-3 h-3 text-pink-300" />
                  <span>{isBn ? 'নতুন পিন কোড *' : 'New PIN *'}</span>
                </label>
                <input
                  type="password"
                  maxLength={6}
                  value={forgotNewPin}
                  onChange={(e) => setForgotNewPin(e.target.value)}
                  placeholder="1234"
                  className="w-full px-3 py-2 rounded-2xl border border-white/20 bg-black/30 text-white outline-none focus:border-pink-400 text-xs font-mono text-center"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-pink-100 mb-1 flex items-center gap-1">
                  <Lock className="w-3 h-3 text-pink-300" />
                  <span>{isBn ? 'কনফার্ম পিন *' : 'Confirm PIN *'}</span>
                </label>
                <input
                  type="password"
                  maxLength={6}
                  value={forgotConfirmPin}
                  onChange={(e) => setForgotConfirmPin(e.target.value)}
                  placeholder="1234"
                  className="w-full px-3 py-2 rounded-2xl border border-white/20 bg-black/30 text-white outline-none focus:border-pink-400 text-xs font-mono text-center"
                  required
                />
              </div>
            </div>

            {forgotError && (
              <p className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-bold text-center">
                ✕ {forgotError}
              </p>
            )}

            {forgotSuccess && (
              <p className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold text-center">
                ✓ {forgotSuccess}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-extrabold text-xs shadow-xl transition active:scale-95 flex items-center justify-center gap-2"
              id="reset-pin-submit-btn"
            >
              <KeyRound className="w-4 h-4 text-pink-200" />
              <span>{isBn ? 'পিন কোড রিসেট করুন' : 'Reset PIN Code'}</span>
            </button>
          </form>
        )}

        {/* Footer Credits */}
        <div className="pt-4 border-t border-white/10 text-center text-[11px] text-white/50">
          Developed by <span className="font-bold text-pink-300">Nur Tasin</span>
        </div>
      </div>
    </div>
  );
};
