import React from 'react';
import { LayoutDashboard, Users, Receipt, PieChart, BookOpen } from 'lucide-react';
import { ViewTab } from '../types';

interface BottomNavProps {
  currentTab: ViewTab;
  onTabChange: (tab: ViewTab) => void;
  isBn: boolean;
  activeDebtorsCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentTab,
  onTabChange,
  isBn,
  activeDebtorsCount,
}) => {
  const tabs = [
    {
      id: 'dashboard' as ViewTab,
      labelBn: 'ড্যাশবোর্ড',
      labelEn: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      id: 'customers' as ViewTab,
      labelBn: 'গ্রাহক',
      labelEn: 'Customers',
      icon: Users,
      badge: activeDebtorsCount > 0 ? activeDebtorsCount : null,
    },
    {
      id: 'transactions' as ViewTab,
      labelBn: 'দৈনিক খাতা',
      labelEn: 'Ledger',
      icon: Receipt,
    },
    {
      id: 'reports' as ViewTab,
      labelBn: 'রিপোর্ট',
      labelEn: 'Reports',
      icon: PieChart,
    },
    {
      id: 'guide' as ViewTab,
      labelBn: 'ইউজার গাইড',
      labelEn: 'User Guide',
      icon: BookOpen,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-[#2d0b3b]/80 backdrop-blur-2xl border-t border-white/10 shadow-[0_-8px_30px_rgba(0,0,0,0.5)] px-2 py-2 pb-safe">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all duration-200 ${
                isActive
                  ? 'text-pink-200 bg-white/15 border border-pink-400/30 font-bold scale-105 shadow-inner'
                  : 'text-white/60 hover:text-white hover:bg-white/10 font-medium'
              }`}
              id={`nav-tab-${tab.id}`}
            >
              <div className="relative">
                <Icon
                  className={`w-5 h-5 transition-transform ${
                    isActive ? 'text-pink-300 scale-110' : 'text-white/50'
                  }`}
                />
                {tab.badge !== null && tab.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-pink-600 text-white shadow-md ring-2 ring-[#2d0b3b]">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] mt-1 leading-tight">
                {isBn ? tab.labelBn : tab.labelEn}
              </span>
              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-pink-400 mt-0.5 animate-pulse" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
