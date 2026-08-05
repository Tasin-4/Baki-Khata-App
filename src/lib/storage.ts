import { Customer, Transaction, ShopSettings, ShopAccount } from '../types';
import { DEFAULT_SHOP_SETTINGS, INITIAL_CUSTOMERS, INITIAL_TRANSACTIONS } from '../data/initialData';

const BASE_KEYS = {
  SHOPS: 'baki_khata_shops_list_v1',
  ACTIVE_SHOP_ID: 'baki_khata_active_shop_id_v1',
  CUSTOMERS: 'baki_khata_customers',
  TRANSACTIONS: 'baki_khata_transactions',
  SETTINGS: 'baki_khata_settings',
};

// Default Pre-Configured Shop Accounts
export const DEFAULT_SHOPS: ShopAccount[] = [
  {
    id: 'shop_tasin_01700000000',
    shopName: 'মেসার্স তাসিন স্টোর',
    proprietorName: 'নুর তাসিন',
    phone: '01700000000',
    pin: '1234',
    address: 'মিরপুর ১০, ঢাকা',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'shop_rahman_01800000000',
    shopName: 'রহমান জেনারেল স্টোর',
    proprietorName: 'আব্দুর রহমান',
    phone: '01800000000',
    pin: '1234',
    address: 'চকবাজার, চট্টগ্রাম',
    createdAt: new Date().toISOString(),
  },
];

// --- Shop Accounts Management ---
export const getStoredShops = (): ShopAccount[] => {
  try {
    const data = localStorage.getItem(BASE_KEYS.SHOPS);
    if (!data) {
      localStorage.setItem(BASE_KEYS.SHOPS, JSON.stringify(DEFAULT_SHOPS));
      return DEFAULT_SHOPS;
    }
    return JSON.parse(data);
  } catch (err) {
    console.error('Failed to load shop accounts:', err);
    return DEFAULT_SHOPS;
  }
};

export const saveShops = (shops: ShopAccount[]) => {
  try {
    localStorage.setItem(BASE_KEYS.SHOPS, JSON.stringify(shops));
  } catch (err) {
    console.error('Failed to save shop accounts:', err);
  }
};

export const getActiveShopId = (): string | null => {
  try {
    return localStorage.getItem(BASE_KEYS.ACTIVE_SHOP_ID) || DEFAULT_SHOPS[0].id;
  } catch {
    return DEFAULT_SHOPS[0].id;
  }
};

export const setActiveShopId = (shopId: string | null) => {
  try {
    if (shopId) {
      localStorage.setItem(BASE_KEYS.ACTIVE_SHOP_ID, shopId);
    } else {
      localStorage.removeItem(BASE_KEYS.ACTIVE_SHOP_ID);
    }
  } catch (err) {
    console.error('Failed to set active shop ID:', err);
  }
};

export const getActiveShop = (): ShopAccount | null => {
  const activeId = getActiveShopId();
  if (!activeId) return null;
  const shops = getStoredShops();
  return shops.find((s) => s.id === activeId) || null;
};

export const updateActiveShopAccount = (updates: Partial<ShopAccount>): ShopAccount | null => {
  const activeId = getActiveShopId();
  if (!activeId) return null;

  const shops = getStoredShops();
  let updatedShop: ShopAccount | null = null;

  const updatedShops = shops.map((s) => {
    if (s.id === activeId) {
      updatedShop = { ...s, ...updates };
      return updatedShop;
    }
    return s;
  });

  saveShops(updatedShops);
  return updatedShop;
};

export const deleteShopAccount = (shopId: string): boolean => {
  try {
    const shops = getStoredShops();
    const updatedShops = shops.filter((s) => s.id !== shopId);
    saveShops(updatedShops);

    // Remove shop specific storage keys
    localStorage.removeItem(getKeyForShop(BASE_KEYS.CUSTOMERS, shopId));
    localStorage.removeItem(getKeyForShop(BASE_KEYS.TRANSACTIONS, shopId));
    localStorage.removeItem(getKeyForShop(BASE_KEYS.SETTINGS, shopId));

    if (getActiveShopId() === shopId) {
      setActiveShopId(null);
    }
    return true;
  } catch (err) {
    console.error('Failed to delete shop account:', err);
    return false;
  }
};

export const resetShopPinByRecovery = (
  phone: string,
  proprietorName: string,
  newPin: string
): { success: boolean; messageBn: string; messageEn: string; shop?: ShopAccount } => {
  const shops = getStoredShops();
  const cleanPhone = phone.trim();
  const cleanName = proprietorName.trim().toLowerCase();

  const shopIndex = shops.findIndex(
    (s) => s.phone.trim() === cleanPhone && s.proprietorName.trim().toLowerCase() === cleanName
  );

  if (shopIndex === -1) {
    const phoneMatch = shops.find((s) => s.phone.trim() === cleanPhone);
    if (!phoneMatch) {
      return {
        success: false,
        messageBn: 'এই মোবাইল নম্বরের কোনো দোকান খুঁজে পাওয়া যায়নি!',
        messageEn: 'No store found with this mobile number!',
      };
    } else {
      return {
        success: false,
        messageBn: 'স্বত্বাধিকারীর নাম রেকর্ড এর সাথে মেলেনি! সঠিক নাম লিখুন।',
        messageEn: 'Proprietor name does not match registered record!',
      };
    }
  }

  shops[shopIndex].pin = newPin.trim();
  saveShops(shops);

  return {
    success: true,
    messageBn: 'পিন কোড সফলভাবে আপডেট হয়েছে! এখন নতুন পিন দিয়ে লগইন করুন।',
    messageEn: 'PIN code reset successfully! You can now login with your new PIN.',
    shop: shops[shopIndex],
  };
};

export const registerNewShop = (newShop: {
  shopName: string;
  proprietorName: string;
  phone: string;
  pin: string;
  address?: string;
}): ShopAccount => {
  const shops = getStoredShops();
  const shopId = `shop_${newShop.phone.replace(/\D/g, '') || Date.now()}`;

  const shopAccount: ShopAccount = {
    id: shopId,
    shopName: newShop.shopName,
    proprietorName: newShop.proprietorName,
    phone: newShop.phone,
    pin: newShop.pin,
    address: newShop.address || '',
    createdAt: new Date().toISOString(),
  };

  const updatedShops = [shopAccount, ...shops];
  saveShops(updatedShops);
  setActiveShopId(shopAccount.id);

  // Initialize shop settings with custom name
  const customSettings: ShopSettings = {
    ...DEFAULT_SHOP_SETTINGS,
    shopName: shopAccount.shopName,
    proprietorName: shopAccount.proprietorName,
    phone: shopAccount.phone,
    address: shopAccount.address || '',
  };
  saveSettings(customSettings, shopAccount.id);

  // Initialize with sample customers for the new shop
  saveCustomers(INITIAL_CUSTOMERS, shopAccount.id);
  saveTransactions(INITIAL_TRANSACTIONS, shopAccount.id);

  return shopAccount;
};

// Key Helper for Shop Isolation
const getKeyForShop = (baseKey: string, shopId?: string): string => {
  const currentShopId = shopId || getActiveShopId() || 'default_shop';
  return `${baseKey}_${currentShopId}`;
};

// --- Customers Storage ---
export const getStoredCustomers = (shopId?: string): Customer[] => {
  try {
    const key = getKeyForShop(BASE_KEYS.CUSTOMERS, shopId);
    const data = localStorage.getItem(key);
    if (!data) {
      localStorage.setItem(key, JSON.stringify(INITIAL_CUSTOMERS));
      return INITIAL_CUSTOMERS;
    }
    return JSON.parse(data);
  } catch (err) {
    console.error('Failed to load customers:', err);
    return INITIAL_CUSTOMERS;
  }
};

export const saveCustomers = (customers: Customer[], shopId?: string) => {
  try {
    const key = getKeyForShop(BASE_KEYS.CUSTOMERS, shopId);
    localStorage.setItem(key, JSON.stringify(customers));
  } catch (err) {
    console.error('Failed to save customers:', err);
  }
};

// --- Transactions Storage ---
export const getStoredTransactions = (shopId?: string): Transaction[] => {
  try {
    const key = getKeyForShop(BASE_KEYS.TRANSACTIONS, shopId);
    const data = localStorage.getItem(key);
    if (!data) {
      localStorage.setItem(key, JSON.stringify(INITIAL_TRANSACTIONS));
      return INITIAL_TRANSACTIONS;
    }
    return JSON.parse(data);
  } catch (err) {
    console.error('Failed to load transactions:', err);
    return INITIAL_TRANSACTIONS;
  }
};

export const saveTransactions = (transactions: Transaction[], shopId?: string) => {
  try {
    const key = getKeyForShop(BASE_KEYS.TRANSACTIONS, shopId);
    localStorage.setItem(key, JSON.stringify(transactions));
  } catch (err) {
    console.error('Failed to save transactions:', err);
  }
};

// --- Shop Settings Storage ---
export const getStoredSettings = (shopId?: string): ShopSettings => {
  try {
    const activeShop = getActiveShop();
    const key = getKeyForShop(BASE_KEYS.SETTINGS, shopId);
    const data = localStorage.getItem(key);

    if (!data) {
      const initialSetting: ShopSettings = {
        ...DEFAULT_SHOP_SETTINGS,
        shopName: activeShop ? activeShop.shopName : DEFAULT_SHOP_SETTINGS.shopName,
        proprietorName: activeShop ? activeShop.proprietorName : DEFAULT_SHOP_SETTINGS.proprietorName,
        phone: activeShop ? activeShop.phone : DEFAULT_SHOP_SETTINGS.phone,
        address: activeShop && activeShop.address ? activeShop.address : DEFAULT_SHOP_SETTINGS.address,
      };
      localStorage.setItem(key, JSON.stringify(initialSetting));
      return initialSetting;
    }

    return JSON.parse(data);
  } catch (err) {
    console.error('Failed to load settings:', err);
    return DEFAULT_SHOP_SETTINGS;
  }
};

export const saveSettings = (settings: ShopSettings, shopId?: string) => {
  try {
    const key = getKeyForShop(BASE_KEYS.SETTINGS, shopId);
    localStorage.setItem(key, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save settings:', err);
  }
};

// --- Calculation Helpers ---
export const calculateCustomerBalance = (customerId: string, transactions: Transaction[]): number => {
  return transactions
    .filter((tx) => tx.customerId === customerId)
    .reduce((acc, tx) => {
      if (tx.type === 'credit') return acc + tx.amount;
      if (tx.type === 'debit') return acc - tx.amount;
      return acc;
    }, 0);
};

export const calculateShopTotals = (transactions: Transaction[]) => {
  let totalCreditGiven = 0;
  let totalCashCollected = 0;

  transactions.forEach((tx) => {
    if (tx.type === 'credit') totalCreditGiven += tx.amount;
    if (tx.type === 'debit') totalCashCollected += tx.amount;
  });

  const totalCurrentDue = totalCreditGiven - totalCashCollected;

  return {
    totalCreditGiven,
    totalCashCollected,
    totalCurrentDue: Math.max(0, totalCurrentDue),
  };
};

export const getTodayStats = (transactions: Transaction[]) => {
  const todayStr = new Date().toISOString().split('T')[0];

  let todayCredit = 0;
  let todayDebit = 0;

  transactions.forEach((tx) => {
    const txDateStr = new Date(tx.date).toISOString().split('T')[0];
    if (txDateStr === todayStr) {
      if (tx.type === 'credit') todayCredit += tx.amount;
      if (tx.type === 'debit') todayDebit += tx.amount;
    }
  });

  return { todayCredit, todayDebit };
};

// --- Backup & Restore ---
export const exportDataBackup = () => {
  const activeShop = getActiveShop();
  const backup = {
    app: 'BakiKhata',
    version: '2.0.0',
    exportDate: new Date().toISOString(),
    shopAccount: activeShop,
    customers: getStoredCustomers(),
    transactions: getStoredTransactions(),
    settings: getStoredSettings(),
  };

  const jsonStr = JSON.stringify(backup, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `baki_khata_backup_${activeShop ? activeShop.shopName.replace(/\s+/g, '_') : 'shop'}_${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const importDataBackup = (fileContent: string): boolean => {
  try {
    const data = JSON.parse(fileContent);
    if (data && Array.isArray(data.customers) && Array.isArray(data.transactions)) {
      saveCustomers(data.customers);
      saveTransactions(data.transactions);
      if (data.settings) saveSettings(data.settings);
      return true;
    }
    return false;
  } catch (err) {
    console.error('Invalid backup JSON format', err);
    return false;
  }
};

export const resetToSampleData = () => {
  saveCustomers(INITIAL_CUSTOMERS);
  saveTransactions(INITIAL_TRANSACTIONS);
  saveSettings(DEFAULT_SHOP_SETTINGS);
};

export const clearAllData = () => {
  saveCustomers([]);
  saveTransactions([]);
  saveSettings(DEFAULT_SHOP_SETTINGS);
};
