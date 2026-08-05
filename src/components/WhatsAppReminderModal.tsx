import React, { useState, useEffect } from 'react';
import { X, MessageSquare, Copy, ExternalLink, Phone, Check, Sparkles, AlertCircle, Edit3 } from 'lucide-react';
import { Customer, ShopSettings } from '../types';
import { WHATSAPP_TEMPLATES } from '../data/initialData';
import { generateWhatsappMessage, getWhatsappUrl, openWhatsapp, cleanPhoneNumber } from '../lib/whatsapp';

interface WhatsAppReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: Customer | null;
  dueAmount: number;
  settings: ShopSettings;
  isBn: boolean;
}

export const WhatsAppReminderModal: React.FC<WhatsAppReminderModalProps> = ({
  isOpen,
  onClose,
  customer,
  dueAmount,
  settings,
  isBn,
}) => {
  const [selectedTemplateId, setSelectedTemplateId] = useState('gentle_reminder');
  const [customText, setCustomText] = useState('');
  const [messagePreview, setMessagePreview] = useState('');
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (customer) {
      const template = WHATSAPP_TEMPLATES.find((t) => t.id === selectedTemplateId) || WHATSAPP_TEMPLATES[0];
      let baseTemplate = isBn ? template.templateBn : template.templateEn;

      if (template.isCustom) {
        baseTemplate = settings.customWhatsappTemplate || baseTemplate;
      }

      const generated = generateWhatsappMessage(baseTemplate, customer, dueAmount, settings);
      setMessagePreview(generated);
      setCustomText(generated);
      setIsEditing(false);
    }
  }, [customer, dueAmount, selectedTemplateId, settings, isBn, isOpen]);

  if (!isOpen || !customer) return null;

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(messagePreview);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendWhatsapp = () => {
    openWhatsapp(customer.phone, messagePreview);
    onClose();
  };

  const cleanedPhone = cleanPhoneNumber(customer.phone);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2d0b3b]/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#2d0b3b]/95 backdrop-blur-2xl rounded-3xl w-full max-w-lg shadow-2xl border border-white/20 text-white overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-white/10 p-5 text-white flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-sm">
              <MessageSquare className="w-5 h-5 text-green-300 fill-current" />
            </div>
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2">
                <span>{isBn ? 'হোয়াটসঅ্যাপ বাকির রিমাইন্ডার' : 'WhatsApp Due Reminder'}</span>
              </h2>
              <p className="text-xs text-white/60">
                {isBn ? 'এক ক্লিকে বকেয়া টাকার মেসেজ পাঠান' : 'Send instant due balance notice'}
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

        {/* Content */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* Customer Summary Box */}
          <div className="p-4 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-white text-sm">{customer.name}</h3>
              <p className="text-xs text-white/60 font-medium">{customer.phone} (+{cleanedPhone})</p>
            </div>
            <div className="text-right">
              <span className="text-[11px] font-semibold text-pink-300 block">{isBn ? 'বর্তমান বাকি' : 'Current Due'}</span>
              <span className="text-base font-extrabold text-pink-200">
                ৳{dueAmount.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Template Chips */}
          <div>
            <label className="block text-xs font-bold text-pink-100 mb-2">
              {isBn ? 'মেসেজের টেমপ্লেট বেছে নিন:' : 'Select Message Template:'}
            </label>
            <div className="space-y-2">
              {WHATSAPP_TEMPLATES.map((tmpl) => {
                const isSelected = selectedTemplateId === tmpl.id;
                return (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => setSelectedTemplateId(tmpl.id)}
                    className={`w-full text-left p-3 rounded-2xl border transition-all text-xs font-semibold flex items-center justify-between ${
                      isSelected
                        ? 'bg-pink-600 text-white border-pink-400 shadow-md'
                        : 'bg-white/10 text-white border-white/15 hover:bg-white/20'
                    }`}
                  >
                    <span>{isBn ? tmpl.titleBn : tmpl.titleEn}</span>
                    {isSelected && <Sparkles className="w-3.5 h-3.5 text-pink-200" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Editable Live Preview */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-pink-100 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-pink-400" />
                <span>{isBn ? 'মেসেজ প্রিভিউ (সরাসরি পরিবর্তন করা যাবে):' : 'Message Preview:'}</span>
              </label>
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className="text-[11px] font-bold text-pink-300 hover:text-white flex items-center gap-1"
              >
                <Edit3 className="w-3 h-3" />
                <span>{isEditing ? (isBn ? 'প্রিভিউ দেখুন' : 'View Preview') : (isBn ? 'এডিট করুন' : 'Edit Text')}</span>
              </button>
            </div>

            {isEditing ? (
              <textarea
                rows={4}
                value={messagePreview}
                onChange={(e) => setMessagePreview(e.target.value)}
                className="w-full p-3 text-xs font-medium bg-black/40 text-green-300 rounded-2xl border border-white/20 focus:outline-none focus:ring-2 focus:ring-green-400 font-mono"
              />
            ) : (
              <div className="p-3.5 bg-black/40 text-green-300 text-xs rounded-2xl border border-white/15 shadow-inner leading-relaxed whitespace-pre-wrap font-sans relative group">
                {messagePreview}
              </div>
            )}
          </div>

          {/* Copy and Direct Phone Fallbacks */}
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleCopyMessage}
              className="flex-1 py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-green-300" /> : <Copy className="w-3.5 h-3.5 text-pink-300" />}
              <span>{copied ? (isBn ? 'কপি হয়েছে!' : 'Copied!') : (isBn ? 'মেসেজ কপি করুন' : 'Copy Text')}</span>
            </button>

            <a
              href={`tel:${customer.phone}`}
              className="py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <Phone className="w-3.5 h-3.5 text-pink-300" />
              <span>{isBn ? 'সরাসরি কল' : 'Call'}</span>
            </a>
          </div>
        </div>

        {/* Footer WhatsApp Button */}
        <div className="p-4 bg-white/5 border-t border-white/10 flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-3 rounded-2xl text-xs font-bold bg-white/10 border border-white/15 text-white/80 hover:bg-white/20 transition"
          >
            {isBn ? 'বন্ধ করুন' : 'Close'}
          </button>
          <button
            type="button"
            onClick={handleSendWhatsapp}
            className="flex-1 py-3 px-5 rounded-2xl text-xs font-bold bg-green-600 hover:bg-green-500 text-white shadow-lg flex items-center justify-center gap-2 transition active:scale-95"
            id="send-wa-final-btn"
          >
            <MessageSquare className="w-4 h-4 fill-current text-white" />
            <span>{isBn ? 'হোয়াটসঅ্যাপ ওপেন করুন' : 'Open WhatsApp Now'}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
