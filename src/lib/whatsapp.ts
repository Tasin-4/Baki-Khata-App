import { Customer, ShopSettings } from '../types';

/**
 * Cleans phone numbers to international format (e.g. 01711223344 -> 8801711223344)
 */
export const cleanPhoneNumber = (phone: string): string => {
  let cleaned = phone.replace(/[^\d+]/g, '');
  
  if (cleaned.startsWith('+')) {
    cleaned = cleaned.substring(1);
  }
  
  // Standard Bangladeshi number starting with 01
  if (cleaned.startsWith('01') && cleaned.length === 11) {
    cleaned = '88' + cleaned;
  }
  
  return cleaned;
};

/**
 * Formats currency amount for text display (e.g. 1450 -> 1,450)
 */
export const formatCurrency = (amount: number, symbol = '৳'): string => {
  return `${symbol}${amount.toLocaleString('en-IN')}`;
};

/**
 * Converts English digits to Bengali digits if needed
 */
export const toBengaliDigits = (numStr: string | number): string => {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return numStr.toString().replace(/\d/g, (d) => bnDigits[parseInt(d, 10)]);
};

/**
 * Generates populated WhatsApp message text from template
 */
export const generateWhatsappMessage = (
  templateText: string,
  customer: Customer,
  dueAmount: number,
  settings: ShopSettings
): string => {
  const isBn = settings.language === 'bn';
  const formattedAmount = isBn
    ? `${toBengaliDigits(dueAmount.toLocaleString('en-IN'))} টাকা`
    : `${settings.currencySymbol}${dueAmount.toLocaleString('en-IN')}`;

  const formattedDate = new Date().toLocaleDateString(isBn ? 'bn-BD' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  let message = templateText
    .replace(/{name}/g, customer.name)
    .replace(/{amount}/g, formattedAmount)
    .replace(/{shop_name}/g, settings.shopName)
    .replace(/{date}/g, formattedDate)
    .replace(/{phone}/g, customer.phone);

  return message;
};

/**
 * Creates direct WhatsApp link (opens app on mobile, web on desktop)
 */
export const getWhatsappUrl = (phone: string, text: string): string => {
  const cleanedPhone = cleanPhoneNumber(phone);
  const encodedText = encodeURIComponent(text);
  return `https://wa.me/${cleanedPhone}?text=${encodedText}`;
};

/**
 * Open WhatsApp directly in new window/tab
 */
export const openWhatsapp = (phone: string, text: string) => {
  const url = getWhatsappUrl(phone, text);
  window.open(url, '_blank', 'noopener,noreferrer');
};
