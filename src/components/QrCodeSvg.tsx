import React from 'react';

interface QrCodeProps {
  value: string;
  size?: number;
  className?: string;
}

export const QrCodeSvg: React.FC<QrCodeProps> = ({ value, size = 180, className = '' }) => {
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(
    value
  )}&color=6b21a8&bgcolor=fdf4ff`;

  return (
    <div className={`inline-flex flex-col items-center justify-center p-3 bg-fuchsia-50/80 rounded-2xl border border-purple-200/80 shadow-inner ${className}`}>
      <img
        src={qrUrl}
        alt="Scan QR Code to install app"
        width={size}
        height={size}
        className="rounded-xl shadow-sm border border-purple-100"
        loading="lazy"
      />
    </div>
  );
};
