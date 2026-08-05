import React, { useState } from 'react';
import {
  BookOpen,
  Store,
  Users,
  Plus,
  MessageSquare,
  Printer,
  Smartphone,
  Database,
  Download,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { exportDataBackup, importDataBackup } from '../lib/storage';

interface UserGuideViewProps {
  isBn: boolean;
  onOpenInstallModal: () => void;
  onRefreshData: () => void;
}

export const UserGuideView: React.FC<UserGuideViewProps> = ({
  isBn,
  onOpenInstallModal,
  onRefreshData,
}) => {
  const [openSection, setOpenSection] = useState<number | null>(0); // First expanded by default
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const toggleSection = (index: number) => {
    setOpenSection(openSection === index ? null : index);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const success = importDataBackup(content);
        if (success) {
          setImportStatus('success');
          onRefreshData();
        } else {
          setImportStatus('error');
        }
      }
    };
    reader.readAsText(file);
  };

  const guideSections = [
    {
      icon: Store,
      titleBn: '১. লগইন ও মাল্টি-শপ নির্বাচন (Login & Multi-Shop)',
      titleEn: '1. Multi-Shop Login System',
      badgeBn: 'নতুন ফিচার',
      badgeEn: 'New Feature',
      contentBn: (
        <div className="space-y-2 text-xs leading-relaxed text-white/80">
          <p>
            • অ্যাপটি একসাথে <b>একাধিক দোকানে</b> আলাদা আলাদাভাবে ব্যবহার করা যায়।
          </p>
          <p>
            • প্রথম স্ক্রিনে যেকোনো দোকান নির্বাচন করে অথবা আপনার মোবাইল নম্বর ও ৪ ডিজিটের পিন (ডিফল্ট পিন: <code className="bg-black/40 px-1 rounded text-pink-300">1234</code>) দিয়ে লগইন করতে পারবেন।
          </p>
          <p>
            • <b>নতুন দোকান নিবন্ধনের নিয়ম:</b> 'নতুন দোকান খুলুন' ট্যাবে গিয়ে দোকানের নাম, স্বত্বাধিকারী ও পিন দিলে সাথে সাথে সম্পূর্ণ নতুন বাকির খাতা তৈরি হয়ে যাবে।
          </p>
        </div>
      ),
      contentEn: (
        <div className="space-y-2 text-xs leading-relaxed text-white/80">
          <p>
            • Maintain independent, separated ledgers for multiple stores on the same phone.
          </p>
          <p>
            • Login with your registered mobile number and 4-digit PIN (default test PIN: <code className="bg-black/40 px-1 rounded text-pink-300">1234</code>).
          </p>
        </div>
      ),
    },
    {
      icon: Users,
      titleBn: '২. নতুন খরিদ্দার বা কাস্টমার যোগ করা',
      titleEn: '2. Adding & Managing Customers',
      contentBn: (
        <div className="space-y-2 text-xs leading-relaxed text-white/80">
          <p>
            • ড্যাশবোর্ড বা কাস্টমার ট্যাবের <b>"+ নতুন গ্রাহক যোগ করুন"</b> বাটনে চাপুন।
          </p>
          <p>
            • কাস্টমারের নাম, মোবাইল নম্বর এবং এলাকা বা ঠিকানা লিখুন।
          </p>
          <p>
            • কাস্টমারের কোনো <b>পূর্ববর্তী বাকি</b> থাকলে তা শুরুতে বসিয়ে দিতে পারবেন।
          </p>
        </div>
      ),
      contentEn: (
        <div className="space-y-2 text-xs leading-relaxed text-white/80">
          <p>• Click "+ Add New Customer" from the dashboard or customers directory.</p>
          <p>• Enter customer name, phone number, address, and initial due amount.</p>
        </div>
      ),
    },
    {
      icon: Plus,
      titleBn: '৩. বাকি ও জমার হিসাব রাখা (Credit & Cash)',
      titleEn: '3. Recording Credit & Payments',
      contentBn: (
        <div className="space-y-2 text-xs leading-relaxed text-white/80">
          <p>
            • <b>পণ্য বাকি দিলে:</b> কাস্টমার কার্ডের লাল <b>"+ বাকি (Credit)"</b> বাটনে চাপ দিয়ে পণ্যের নাম ও টাকার পরিমাণ লিখুন।
          </p>
          <p>
            • <b>টাকা জমা পেলে:</b> সবুজ <b>"+ জমা (Paid)"</b> বাটনে চাপ দিয়ে প্রাপ্ত টাকা জমা লিখুন।
          </p>
          <p>
            • স্বয়ংক্রিয়ভাবে নিট বাকির হিসাব আপডেট হয়ে যাবে।
          </p>
        </div>
      ),
      contentEn: (
        <div className="space-y-2 text-xs leading-relaxed text-white/80">
          <p>• Click red "+ Due" button when giving goods on credit.</p>
          <p>• Click green "+ Paid" button when receiving cash collection.</p>
        </div>
      ),
    },
    {
      icon: MessageSquare,
      titleBn: '৪. হোয়াটসঅ্যাপে বকেয়া টাকার নোটিশ পাঠানো',
      titleEn: '4. Sending WhatsApp Due Reminders',
      contentBn: (
        <div className="space-y-2 text-xs leading-relaxed text-white/80">
          <p>
            • কাস্টমার কার্ডের <b>"মেসেজ"</b> বা হোয়াটসঅ্যাপ আইকনে ক্লিক করুন।
          </p>
          <p>
            • স্বয়ংক্রিয়ভাবে প্রফেশনাল বার্তা তৈরি হয়ে যাবে (যেমন: <i>"শ্রদ্ধেয় ভাই, আপনার বকেয়া ৳১২০০ টাকা..."</i>)।
          </p>
          <p>
            • ১-ক্লিকে সরাসরি কাস্টমারের হোয়াটসঅ্যাপে বার্তা পাঠানো বা টেক্সট কপি করা যাবে।
          </p>
        </div>
      ),
      contentEn: (
        <div className="space-y-2 text-xs leading-relaxed text-white/80">
          <p>• Click the WhatsApp icon on any customer card to open instant formatted reminder preview.</p>
        </div>
      ),
    },
    {
      icon: Printer,
      titleBn: '৫. কাস্টমারকে ডিজিটাল মেমো ও রসিদ দেওয়া',
      titleEn: '5. Generating Printed & Digital Receipts',
      contentBn: (
        <div className="space-y-2 text-xs leading-relaxed text-white/80">
          <p>
            • কাস্টমারের লেজার পেজ থেকে <b>"মেমো প্রিন্ট করুন"</b> বাটন চাপলে দোকানের নাম ও তারিখ সহ সুন্দর রসিদ তৈরি হবে।
          </p>
          <p>
            • যেকোনো ব্লুটুথ থার্মাল প্রিন্টার বা নরমাল প্রিন্টারে সরাসরি প্রিন্ট দিতে পারবেন।
          </p>
        </div>
      ),
      contentEn: (
        <div className="space-y-2 text-xs leading-relaxed text-white/80">
          <p>• Print customer memo receipts directly via bluetooth thermal printers or normal paper.</p>
        </div>
      ),
    },
    {
      icon: Smartphone,
      titleBn: '৬. ফোনে সরাসরি অ্যাপ ইনস্টল (PWA / Add to Home Screen)',
      titleEn: '6. Installing App to Phone Home Screen',
      contentBn: (
        <div className="space-y-2 text-xs leading-relaxed text-white/80">
          <p>
            • অ্যান্ড্রয়েড ক্রোমে ব্রাউজারের ৩-ডট (⋮) এ ক্লিক করে <b>"Install app"</b> চাপুন।
          </p>
          <p>
            • আইফোনে সাফারি ব্রাউজারের Share চাপিয়া <b>"Add to Home Screen"</b> এ সিলেক্ট করুন।
          </p>
          <p>
            • ফোনের হোম স্ক্রিনে অফলাইন সাপোর্ট সহ সরাসরি অ্যাপ তৈরি হয়ে যাবে!
          </p>
        </div>
      ),
      contentEn: (
        <div className="space-y-2 text-xs leading-relaxed text-white/80">
          <p>• Add to Home Screen on Chrome or Safari to use standalone native PWA experience.</p>
        </div>
      ),
    },
    {
      icon: Database,
      titleBn: '৭. ডাটা ব্যাকআপ রাখা ও রিস্টোর করার পদ্ধতি',
      titleEn: '7. Data Backup & Import System',
      contentBn: (
        <div className="space-y-2 text-xs leading-relaxed text-white/80">
          <p>
            • আপনার হিসাবের সুরক্ষার জন্য যেকোনো সময় <b>"ব্যাকআপ ফাইল ডাউনলোড"</b> চাপ দিয়ে JSON ফাইল সংরক্ষণ করুন।
          </p>
          <p>
            • নতুন ফোনে অ্যাপ চালু করে ওই JSON ব্যাকআপ ফাইলটি রিস্টোর করলেই আগের সব গ্রাহকের হিসাব সাথে সাথে ফিরে আসবে!
          </p>
        </div>
      ),
      contentEn: (
        <div className="space-y-2 text-xs leading-relaxed text-white/80">
          <p>• Export JSON backup files anytime to transfer your customer records securely.</p>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5 pb-24 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-white/10 backdrop-blur-2xl p-5 sm:p-6 rounded-3xl border border-white/20 shadow-xl space-y-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white shadow-lg shrink-0 border border-white/20">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
              <span>{isBn ? 'ব্যবহার নির্দেশিকা ও ইউজার গাইড' : 'User Guide & Application Manual'}</span>
            </h2>
            <p className="text-xs text-white/70">
              {isBn
                ? 'বাকির হিসাব অ্যাপের সকল ফিচার সহজে ব্যবহার করার সম্পূর্ণ নির্দেশিকা'
                : 'Complete step-by-step documentation for Baki Khata features'}
            </p>
          </div>
        </div>
      </div>

      {/* Accordion List */}
      <div className="space-y-3">
        {guideSections.map((sec, idx) => {
          const Icon = sec.icon;
          const isOpen = openSection === idx;

          return (
            <div
              key={idx}
              className="bg-white/10 backdrop-blur-xl rounded-3xl border border-white/15 overflow-hidden transition-all shadow-md"
            >
              <button
                type="button"
                onClick={() => toggleSection(idx)}
                className="w-full p-4 text-left flex items-center justify-between gap-3 hover:bg-white/10 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-pink-300 shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-xs sm:text-sm text-white flex items-center gap-2 truncate">
                      <span>{isBn ? sec.titleBn : sec.titleEn}</span>
                      {sec.badgeBn && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-pink-500/30 text-pink-200 border border-pink-400/40 shrink-0">
                          {isBn ? sec.badgeBn : sec.badgeEn}
                        </span>
                      )}
                    </h3>
                  </div>
                </div>
                {isOpen ? <ChevronUp className="w-4 h-4 text-pink-300 shrink-0" /> : <ChevronDown className="w-4 h-4 text-white/50 shrink-0" />}
              </button>

              {isOpen && (
                <div className="p-4 pt-1 border-t border-white/10 bg-black/20">
                  {isBn ? sec.contentBn : sec.contentEn}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Quick Interactive Actions inside Guide */}
      <div className="p-5 rounded-3xl bg-white/10 border border-white/20 backdrop-blur-2xl shadow-xl space-y-4">
        <h3 className="font-bold text-xs sm:text-sm text-pink-200 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-pink-300" />
          <span>{isBn ? 'ইনস্টল ও ডাটা ব্যাকআপ টুলস' : 'Install & Backup Quick Tools'}</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Open PWA Modal */}
          <button
            type="button"
            onClick={onOpenInstallModal}
            className="p-3.5 rounded-2xl bg-pink-600/30 hover:bg-pink-600/50 border border-pink-400/40 text-white font-bold text-xs flex items-center justify-between transition shadow-md"
          >
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-pink-300" />
              <span>{isBn ? 'ফোনে অ্যাপ ইনস্টল করুন' : 'Install App to Phone'}</span>
            </div>
            <Download className="w-4 h-4 text-pink-200" />
          </button>

          {/* Export JSON */}
          <button
            type="button"
            onClick={exportDataBackup}
            className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold text-xs flex items-center justify-between transition shadow-md"
          >
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-pink-300" />
              <span>{isBn ? 'ব্যাকআপ ডাউনলোড (JSON)' : 'Download Backup'}</span>
            </div>
            <Download className="w-4 h-4 text-pink-200" />
          </button>
        </div>

        {/* Restore Backup */}
        <div className="pt-2 border-t border-white/10">
          <label className="w-full py-3 px-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition">
            <RefreshCw className="w-4 h-4 text-pink-300" />
            <span>{isBn ? 'পূর্বে সংরক্ষিত ব্যাকআপ ফাইল রিস্টোর করুন' : 'Restore Backup JSON File'}</span>
            <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
          </label>

          {importStatus === 'success' && (
            <p className="mt-2 p-2 rounded-xl bg-green-500/20 text-green-300 text-xs font-bold text-center border border-green-500/30">
              ✓ {isBn ? 'ডাটা ব্যাকআপ সফলভাবে রিস্টোর করা হয়েছে!' : 'Backup restored successfully!'}
            </p>
          )}
          {importStatus === 'error' && (
            <p className="mt-2 p-2 rounded-xl bg-rose-500/20 text-rose-300 text-xs font-bold text-center border border-rose-500/30">
              ✕ {isBn ? 'ভুল ফাইল ফরম্যাট! সঠিক JSON ব্যাকআপ ফাইল দিন।' : 'Invalid JSON file format.'}
            </p>
          )}
        </div>
      </div>

      {/* Developer Credit Line at Bottom of Guide */}
      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center space-y-1">
        <p className="text-xs text-white/70">
          {isBn ? 'দোকানের হিসাব সহজ ও নিরাপদ করার জন্য তৈরি' : 'Crafted to simplify store credit management'}
        </p>
        <div className="text-sm font-extrabold text-pink-300 tracking-wide">
          Developed by Nur Tasin
        </div>
      </div>
    </div>
  );
};
