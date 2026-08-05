import React, { useState } from 'react';
import { Smartphone, Download, QrCode, Share2, Check, Copy, Shield, Database, FileText, Sparkles, ExternalLink, RefreshCw } from 'lucide-react';
import { QrCodeSvg } from './QrCodeSvg';
import { exportDataBackup, importDataBackup } from '../lib/storage';

interface PwaInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  deferredPrompt: any;
  onInstallSuccess: () => void;
  isBn: boolean;
  onRefreshData: () => void;
}

export const PwaInstallModal: React.FC<PwaInstallModalProps> = ({
  isOpen,
  onClose,
  deferredPrompt,
  onInstallSuccess,
  isBn,
  onRefreshData,
}) => {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');

  if (!isOpen) return null;

  const currentAppUrl = window.location.href;

  const handleTriggerPwaInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        onInstallSuccess();
      }
    } else {
      alert(
        isBn
          ? 'মোবাইল ব্রাউজারের ৩ ডট (⋮) মেনু থেকে "Add to Home screen" বা "Install App" অপশন নির্বাচন করুন।'
          : 'Use your browser menu (⋮) and tap "Add to Home Screen" or "Install App".'
      );
    }
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(currentAppUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const ok = importDataBackup(content);
        if (ok) {
          setImportStatus('success');
          onRefreshData();
          setTimeout(() => setImportStatus('idle'), 3000);
        } else {
          setImportStatus('error');
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2d0b3b]/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#2d0b3b]/95 backdrop-blur-2xl rounded-3xl w-full max-w-xl shadow-2xl border border-white/20 text-white overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-white/10 p-5 text-white flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-sm">
              <Smartphone className="w-5 h-5 text-pink-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold">
                {isBn ? 'মোবাইল অ্যাপ ইনস্টল কেন্দ্র' : 'Mobile App Install & Deploy'}
              </h2>
              <p className="text-xs text-white/60">
                {isBn ? 'স্মার্টফোনে সরাসরি অ্যাপ হিসেবে ব্যবহার করুন' : 'Run natively on Android & iOS'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 space-y-5 overflow-y-auto flex-1 text-xs">
          {/* Main One-Click Install Banner */}
          <div className="p-5 rounded-3xl bg-white/10 border border-white/20 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 backdrop-blur-md">
            <div className="space-y-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-pink-500/30 text-pink-200 border border-pink-400/30">
                PWA / Native Web App
              </span>
              <h3 className="text-base font-bold text-white">
                {isBn ? 'হোম স্ক্রিনে সরাসরি অ্যাপ ইনস্টল করুন' : 'Install Directly to Home Screen'}
              </h3>
              <p className="text-[11px] text-white/70">
                {isBn
                  ? 'প্লে স্টোরের অ্যাপের মতোই এক ক্লিকে অফলাইনে ও দ্রুত কাজ করবে'
                  : 'Works standalone just like an APK with quick launch icon'}
              </p>
            </div>

            <button
              onClick={handleTriggerPwaInstall}
              className="px-5 py-3 rounded-2xl bg-pink-600 hover:bg-pink-500 text-white font-extrabold text-xs shadow-lg transition active:scale-95 flex items-center justify-center gap-2 shrink-0"
              id="modal-install-now-btn"
            >
              <Download className="w-4 h-4 animate-bounce" />
              <span>{isBn ? 'ইনস্টল করুন (Install Now)' : 'Install App Now'}</span>
            </button>
          </div>

          {/* QR Code & App Link Section */}
          <div className="p-4 rounded-3xl bg-white/10 border border-white/15 flex flex-col sm:flex-row items-center gap-4 backdrop-blur-md">
            <div className="bg-white p-2 rounded-2xl shadow-md shrink-0">
              <QrCodeSvg value={currentAppUrl} size={120} />
            </div>
            <div className="space-y-2 text-center sm:text-left min-w-0 flex-1">
              <h4 className="font-bold text-white text-xs flex items-center justify-center sm:justify-start gap-1.5">
                <QrCode className="w-4 h-4 text-pink-300" />
                <span>{isBn ? 'মোবাইল ক্যামেরা দিয়ে কিউআর স্ক্যান করুন' : 'Scan QR Code with Phone Camera'}</span>
              </h4>
              <p className="text-[11px] text-white/70 leading-relaxed">
                {isBn
                  ? 'স্মার্টফোনের ক্যামেরা চালু করে কিউআর কোডটি স্ক্যান করলে সরাসরি আপনার ফোনের ব্রাউজারে অ্যাপটি খুলবে।'
                  : 'Point your smartphone camera at this QR code to instantly open the app on your phone.'}
              </p>

              {/* URL Copy Bar */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  readOnly
                  value={currentAppUrl}
                  className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-white/20 text-[11px] text-pink-200 font-mono truncate"
                />
                <button
                  onClick={handleCopyUrl}
                  className="px-3 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-[11px] flex items-center gap-1 shrink-0 shadow-md"
                >
                  {copiedUrl ? <Check className="w-3.5 h-3.5 text-pink-200" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedUrl ? (isBn ? 'কপি হয়েছে' : 'Copied') : (isBn ? 'লিঙ্ক কপি' : 'Copy Link')}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Step-by-Step Installation Manual */}
          <div className="p-4 rounded-3xl bg-white/10 border border-white/15 space-y-3 backdrop-blur-md">
            <h4 className="font-bold text-white text-xs flex items-center gap-1.5 border-b border-white/10 pb-2">
              <Sparkles className="w-4 h-4 text-pink-300" />
              <span>{isBn ? 'ম্যানুয়াল ইনস্টলেশন নির্দেশিকা (Android & iOS):' : 'Installation Guide'}</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Android */}
              <div className="p-3 rounded-2xl bg-green-500/10 border border-green-500/20 space-y-1">
                <h5 className="font-bold text-green-300 text-xs flex items-center gap-1">
                  <span>🤖 Android (Google Chrome)</span>
                </h5>
                <ol className="list-decimal list-inside text-[11px] text-green-200/90 space-y-1 font-medium">
                  <li>ব্রাউজারের উপরের ডান কোণায় <b>৩ ডট (⋮)</b> ক্লিক করুন।</li>
                  <li><b>"Install app"</b> বা <b>"Add to Home screen"</b> বেছে নিন।</li>
                  <li>ফোনের হোম স্ক্রিনে অ্যাপ আইকন তৈরি হয়ে যাবে!</li>
                </ol>
              </div>

              {/* iOS */}
              <div className="p-3 rounded-2xl bg-pink-500/10 border border-pink-500/20 space-y-1">
                <h5 className="font-bold text-pink-300 text-xs flex items-center gap-1">
                  <span>🍎 iPhone / iPad (Safari)</span>
                </h5>
                <ol className="list-decimal list-inside text-[11px] text-pink-200/90 space-y-1 font-medium">
                  <li>সাফারি ব্রাউজারে নিচ থেকে <b>Share (শেয়ার)</b> আইকন চাপুন।</li>
                  <li>তালিকায় নিচে স্ক্রোল করে <b>"Add to Home Screen"</b> চাপুন।</li>
                  <li><b>"Add"</b> চাপলেই অ্যাপ হোম স্ক্রিনে যুক্ত হবে।</li>
                </ol>
              </div>
            </div>
          </div>

          {/* Backup & Data Protection Section */}
          <div className="p-4 rounded-3xl bg-black/30 border border-white/15 text-white space-y-3 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h4 className="font-bold text-xs flex items-center gap-2 text-pink-300">
                <Database className="w-4 h-4 text-pink-400" />
                <span>{isBn ? 'ডাটা ব্যাকআপ ও রিস্টোর' : 'Data Backup & Import'}</span>
              </h4>
              <span className="text-[10px] text-white/50">{isBn ? 'নিরাপদ সংরক্ষিত ডাটা' : 'Safe Offline Backup'}</span>
            </div>

            <p className="text-[11px] text-white/70 leading-relaxed">
              {isBn
                ? 'আপনার বাকির খাতার সকল হিসাব ও গ্রাহক তথ্য ফাইলেই সেভ থাকে। ফাইল ডাউনলোড করে নিরাপদ ব্যাকআপ নিতে পারেন।'
                : 'Download your full customer ledger backup JSON file anytime to transfer data between phones.'}
            </p>

            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={exportDataBackup}
                className="flex-1 py-2.5 px-3 rounded-2xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-95 shadow-md"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isBn ? 'ব্যাকআপ ফাইল ডাউনলোড' : 'Export JSON Backup'}</span>
              </button>

              <label className="flex-1 py-2.5 px-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition">
                <RefreshCw className="w-3.5 h-3.5 text-pink-300" />
                <span>{isBn ? 'ব্যাকআপ রিস্টোর' : 'Import JSON Backup'}</span>
                <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>

            {importStatus === 'success' && (
              <p className="p-2 rounded-xl bg-green-500/20 text-green-300 text-[11px] font-bold text-center border border-green-500/30">
                ✓ {isBn ? 'ব্যাকআপ সফলভাবে রিস্টোর করা হয়েছে!' : 'Backup restored successfully!'}
              </p>
            )}
            {importStatus === 'error' && (
              <p className="p-2 rounded-xl bg-rose-500/20 text-rose-300 text-[11px] font-bold text-center border border-rose-500/30">
                ✕ {isBn ? 'ভুল ফরম্যাট! সঠিক ব্যাকআপ ফাইল নির্বাচন করুন।' : 'Invalid JSON file format.'}
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-white/5 border-t border-white/10 text-right">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-2xl text-xs font-bold bg-pink-600 hover:bg-pink-500 text-white transition shadow-md"
          >
            {isBn ? 'ঠিক আছে' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
