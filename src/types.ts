export type TransactionType = 'credit' | 'debit'; // credit = বাকি (due), debit = জমা (paid)

export interface Transaction {
  id: string;
  customerId: string;
  type: TransactionType;
  amount: number;
  date: string; // ISO string
  description: string;
  itemsList?: string[];
  note?: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  notes?: string;
  avatarColor: string; // tailwind color or hex
  createdAt: string;
  updatedAt: string;
}

export interface ShopSettings {
  shopName: string;
  proprietorName: string;
  phone: string;
  address: string;
  currencySymbol: string;
  language: 'bn' | 'en';
  themePreference: 'soft' | 'lavender' | 'rose';
  defaultTemplateId: string;
  customWhatsappTemplate: string;
}

export interface WhatsAppTemplate {
  id: string;
  titleBn: string;
  titleEn: string;
  templateBn: string;
  templateEn: string;
  isCustom?: boolean;
}

export interface ShopAccount {
  id: string;
  shopName: string;
  proprietorName: string;
  phone: string;
  pin: string;
  address?: string;
  createdAt: string;
}

export type ViewTab = 'dashboard' | 'customers' | 'transactions' | 'reports' | 'guide';
