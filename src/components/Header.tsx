import React from 'react';
import { Settings, Globe, ShieldCheck, LogOut } from 'lucide-react';
import { ShopSettings } from '../types';
import { AppLogo } from './AppLogo';

interface HeaderProps {
  settings: ShopSettings;
  onUpdateSettings: (settings: ShopSettings) => void;
  onOpenSettings: () => void;
  onOpenInstall: () => void;
  onSwitchShop: () => void;
  isPwaInstallable: boolean;
  totalDue: number;
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  onUpdateSettings,
  onOpenSettings,
  onOpenInstall,
  onSwitchShop,
  isPwaInstallable,
  totalDue,
}) => {
  const isBn = settings.language === 'bn';

  const toggleLanguage = () => {
    onUpdateSettings({
      ...settings,
      language: settings.language === 'bn' ? 'en' : 'bn',
    });
  };

  return (
    <header className="sticky top-0 z-30 bg-[#2d0b3b]/90 backdrop-blur-2xl text-white shadow-xl border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        {/* Left Shop Branding */}
        <div className="flex items-center gap-3">
          <AppLogo size="md" showText={false} />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold tracking-tight bg-gradient-to-r from-pink-200 via-white to-pink-100 bg-clip-text text-transparent leading-tight truncate max-w-[180px] sm:max-w-xs">
                {settings.shopName}
              </h1>
              <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-pink-500/20 text-pink-200 border border-pink-400/30">
                <ShieldCheck className="w-3 h-3" /> {isBn ? 'ডিজিটাল খাতা' : 'Khata Active'}
              </span>
            </div>
            <p className="text-[11px] text-white/70 flex items-center gap-1.5 mt-0.5">
              <span>{isBn ? 'স্বত্বাধিকারী:' : 'Owner:'} {settings.proprietorName}</span>
              <span className="text-pink-400/60">•</span>
              <span className="text-pink-300 font-extrabold">
                {isBn ? 'বাকি:' : 'Due:'} ৳{totalDue.toLocaleString('en-IN')}
              </span>
            </p>
          </div>
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Switch Shop / Logout Button */}
          <button
            onClick={onSwitchShop}
            title={isBn ? 'দোকান পরিবর্তন করুন / লগআউট' : 'Switch Store / Logout'}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-pink-500/20 hover:bg-pink-500/30 border border-pink-400/40 text-xs font-bold text-pink-200 transition active:scale-95"
            id="switch-shop-btn"
          >
            <LogOut className="w-3.5 h-3.5 text-pink-300" />
            <span className="hidden sm:inline">{isBn ? 'দোকান পরিবর্তন' : 'Switch Store'}</span>
          </button>

          {/* Language Switcher */}
          <button
            onClick={toggleLanguage}
            title={isBn ? 'Switch to English' : 'বাংলা ভাষায় দেখুন'}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white/90 transition active:scale-95 backdrop-blur-md"
            id="lang-toggle-btn"
          >
            <Globe className="w-3.5 h-3.5 text-pink-300" />
            <span>{isBn ? 'EN' : 'বাংলা'}</span>
          </button>

          {/* Settings Button */}
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white/90 transition active:scale-95 backdrop-blur-md"
            title={isBn ? 'দোকানের সেটিংস' : 'Shop Settings'}
            id="open-settings-btn"
          >
            <Settings className="w-4 h-4 text-pink-200" />
          </button>
        </div>
      </div>
    </header>
  );
};
