import React from 'react';

interface AppLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
}

export const AppLogo: React.FC<AppLogoProps> = ({ size = 'md', showText = true, className = '' }) => {
  const sizeClasses = {
    sm: 'w-8 h-8 rounded-xl text-sm',
    md: 'w-10 h-10 rounded-2xl text-base',
    lg: 'w-14 h-14 rounded-3xl text-2xl',
    xl: 'w-20 h-20 rounded-[28px] text-4xl',
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div
        className={`${sizeClasses[size]} bg-gradient-to-tr from-pink-600 via-fuchsia-600 to-purple-700 flex items-center justify-center font-black text-white shadow-lg border border-white/20 shrink-0 relative group overflow-hidden`}
      >
        <span className="relative z-10 font-serif leading-none drop-shadow-md">৳</span>
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
      </div>

      {showText && (
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-pink-200 via-white to-pink-100 bg-clip-text text-transparent leading-tight">
            বাকির হিসাব
          </h1>
          <p className="text-[10px] text-pink-300/80 font-bold tracking-wider uppercase">
            Baki Khata App
          </p>
        </div>
      )}
    </div>
  );
};
