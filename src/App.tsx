import React, { useState, useEffect } from 'react';
import {
  Users,
  Receipt,
  Plus,
  Search,
  Filter,
  FileSpreadsheet,
  PieChart as PieIcon,
  UserPlus,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { Customer, Transaction, ShopSettings, ViewTab, ShopAccount } from './types';
import {
  getStoredCustomers,
  saveCustomers,
  getStoredTransactions,
  saveTransactions,
  getStoredSettings,
  saveSettings,
  calculateCustomerBalance,
  calculateShopTotals,
  resetToSampleData,
  clearAllData,
  getActiveShop,
  setActiveShopId,
  updateActiveShopAccount,
  deleteShopAccount,
} from './lib/storage';

import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { CustomerCard } from './components/CustomerCard';
import { CustomerModal } from './components/CustomerModal';
import { TransactionModal } from './components/TransactionModal';
import { CustomerDetailView } from './components/CustomerDetailView';
import { WhatsAppReminderModal } from './components/WhatsAppReminderModal';
import { PwaInstallModal } from './components/PwaInstallModal';
import { StatementReceiptModal } from './components/StatementReceiptModal';
import { SettingsModal } from './components/SettingsModal';
import { DashboardView } from './components/DashboardView';
import { ShopLoginView } from './components/ShopLoginView';
import { UserGuideView } from './components/UserGuideView';

export default function App() {
  // Active Logged-in Shop State
  const [activeShop, setActiveShop] = useState<ShopAccount | null>(getActiveShop());

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [settings, setSettings] = useState<ShopSettings>(getStoredSettings());
  const [currentTab, setCurrentTab] = useState<ViewTab>('dashboard');

  // Selected customer for detail view
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  // Modals state
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [customerToEdit, setCustomerToEdit] = useState<Customer | null>(null);

  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [txCustomer, setTxCustomer] = useState<Customer | null>(null);

  const [isWaModalOpen, setIsWaModalOpen] = useState(false);
  const [waCustomer, setWaCustomer] = useState<Customer | null>(null);
  const [waDueAmount, setWaDueAmount] = useState(0);

  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  const [isStatementModalOpen, setIsStatementModalOpen] = useState(false);
  const [statementCustomer, setStatementCustomer] = useState<Customer | null>(null);

  // PWA Deferred Prompt
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  // Customer List Filters & Sorting
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerFilter, setCustomerFilter] = useState<'all' | 'due' | 'zero' | 'high'>('all');
  const [customerSort, setCustomerSort] = useState<'due_desc' | 'name_asc' | 'recent'>('due_desc');

  // Ledger Filter
  const [ledgerSearch, setLedgerSearch] = useState('');
  const [ledgerType, setLedgerType] = useState<'all' | 'credit' | 'debit'>('all');

  // Load storage data when shop changes or on mount
  useEffect(() => {
    if (activeShop) {
      setCustomers(getStoredCustomers(activeShop.id));
      setTransactions(getStoredTransactions(activeShop.id));
      setSettings(getStoredSettings(activeShop.id));
    }

    // Intercept PWA installation prompt
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, [activeShop]);

  const refreshDataFromStorage = () => {
    const shopId = activeShop?.id;
    setCustomers(getStoredCustomers(shopId));
    setTransactions(getStoredTransactions(shopId));
    setSettings(getStoredSettings(shopId));
  };

  const isBn = settings.language === 'bn';

  // Customer Operations
  const handleSaveCustomer = (customerData: Partial<Customer>, initialDue?: number) => {
    if (customerToEdit) {
      const updated = customers.map((c) =>
        c.id === customerToEdit.id
          ? { ...c, ...customerData, updatedAt: new Date().toISOString() }
          : c
      );
      setCustomers(updated);
      saveCustomers(updated, activeShop?.id);
      if (selectedCustomer?.id === customerToEdit.id) {
        setSelectedCustomer({ ...selectedCustomer, ...customerData });
      }
    } else {
      const newCust: Customer = {
        id: `cust-${Date.now()}`,
        name: customerData.name || 'নতুন গ্রাহক',
        phone: customerData.phone || '',
        address: customerData.address || '',
        notes: customerData.notes || '',
        avatarColor: customerData.avatarColor || 'from-pink-500 to-purple-600',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const updatedCustomers = [newCust, ...customers];
      setCustomers(updatedCustomers);
      saveCustomers(updatedCustomers, activeShop?.id);

      // If initial due amount specified
      if (initialDue && initialDue > 0) {
        const initialTx: Transaction = {
          id: `tx-${Date.now()}`,
          customerId: newCust.id,
          type: 'credit',
          amount: initialDue,
          date: new Date().toISOString(),
          description: isBn ? 'পূর্ববর্তী বাকি স্থানান্তর' : 'Initial balance entry',
          createdAt: new Date().toISOString(),
        };
        const updatedTxs = [initialTx, ...transactions];
        setTransactions(updatedTxs);
        saveTransactions(updatedTxs, activeShop?.id);
      }
    }
  };

  const handleDeleteCustomer = (customerId: string) => {
    const updatedCusts = customers.filter((c) => c.id !== customerId);
    const updatedTxs = transactions.filter((t) => t.customerId !== customerId);

    setCustomers(updatedCusts);
    saveCustomers(updatedCusts, activeShop?.id);
    setTransactions(updatedTxs);
    saveTransactions(updatedTxs, activeShop?.id);

    if (selectedCustomer?.id === customerId) {
      setSelectedCustomer(null);
    }
  };

  // Transaction Operations
  const handleSaveTransaction = (txData: {
    customerId: string;
    type: 'credit' | 'debit';
    amount: number;
    date: string;
    description: string;
    note?: string;
  }) => {
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      customerId: txData.customerId,
      type: txData.type,
      amount: txData.amount,
      date: txData.date,
      description: txData.description,
      note: txData.note,
      createdAt: new Date().toISOString(),
    };

    const updated = [newTx, ...transactions];
    setTransactions(updated);
    saveTransactions(updated, activeShop?.id);
  };

  const handleDeleteTransaction = (txId: string) => {
    const updated = transactions.filter((t) => t.id !== txId);
    setTransactions(updated);
    saveTransactions(updated, activeShop?.id);
  };

  // WhatsApp Handler
  const handleOpenWhatsappModal = (customer: Customer, dueAmount?: number) => {
    const calculated = dueAmount ?? calculateCustomerBalance(customer.id, transactions);
    setWaCustomer(customer);
    setWaDueAmount(calculated);
    setIsWaModalOpen(true);
  };

  // Statement Receipt Handler
  const handleOpenStatement = (customer: Customer) => {
    setStatementCustomer(customer);
    setIsStatementModalOpen(true);
  };

  // Settings Save
  const handleUpdateSettings = (newSettings: ShopSettings, newPin?: string) => {
    setSettings(newSettings);
    saveSettings(newSettings, activeShop?.id);

    // Sync shop profile details & security PIN
    const shopUpdates: Record<string, string> = {
      shopName: newSettings.shopName,
      proprietorName: newSettings.proprietorName,
      phone: newSettings.phone,
      address: newSettings.address || '',
    };
    if (newPin) {
      shopUpdates.pin = newPin;
    }

    const updatedAccount = updateActiveShopAccount(shopUpdates);
    if (updatedAccount) {
      setActiveShop(updatedAccount);
    }
  };

  // Switch / Logout Shop
  const handleSwitchShop = () => {
    setActiveShopId(null);
    setActiveShop(null);
  };

  // Delete Current Active Shop with PIN Verification
  const handleDeleteShop = (pinConfirm: string): boolean => {
    if (!activeShop) return false;
    const currentPin = activeShop.pin || '1234';
    if (pinConfirm.trim() !== currentPin.trim()) {
      return false;
    }

    deleteShopAccount(activeShop.id);
    setActiveShop(null);
    return true;
  };

  // CSV Export for Reports
  const handleExportCsv = () => {
    let csvContent = '\uFEFF'; // UTF-8 BOM for Excel Bengali rendering
    csvContent += 'Customer Name,Phone,Address,Total Credit (Taka),Total Paid (Taka),Current Due (Taka)\n';

    customers.forEach((c) => {
      const cTxs = transactions.filter((t) => t.customerId === c.id);
      const credit = cTxs.filter((t) => t.type === 'credit').reduce((s, t) => s + t.amount, 0);
      const debit = cTxs.filter((t) => t.type === 'debit').reduce((s, t) => s + t.amount, 0);
      const due = credit - debit;

      csvContent += `"${c.name}","${c.phone}","${c.address || ''}",${credit},${debit},${due}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `baki_khata_${activeShop ? activeShop.shopName.replace(/\s+/g, '_') : 'report'}_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // If user is not logged into any shop, render Login Screen
  if (!activeShop) {
    return (
      <ShopLoginView
        onLoginSuccess={(shop) => {
          setActiveShop(shop);
          setCustomers(getStoredCustomers(shop.id));
          setTransactions(getStoredTransactions(shop.id));
          setSettings(getStoredSettings(shop.id));
        }}
        isBn={isBn}
      />
    );
  }

  // Filter & Sort customers for Customers Tab
  const processedCustomers = customers
    .map((c) => ({
      ...c,
      dueBalance: calculateCustomerBalance(c.id, transactions),
    }))
    .filter((c) => {
      const q = customerSearch.toLowerCase().trim();
      const matchesSearch =
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        (c.address && c.address.toLowerCase().includes(q));

      if (!matchesSearch) return false;

      if (customerFilter === 'due') return c.dueBalance > 0;
      if (customerFilter === 'zero') return c.dueBalance === 0;
      if (customerFilter === 'high') return c.dueBalance >= 1000;
      return true;
    })
    .sort((a, b) => {
      if (customerSort === 'due_desc') return b.dueBalance - a.dueBalance;
      if (customerSort === 'name_asc') return a.name.localeCompare(b.name, 'bn');
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  // Filter transactions for Ledger Tab
  const processedLedgerTxs = transactions
    .filter((tx) => {
      const cust = customers.find((c) => c.id === tx.customerId);
      const custName = cust ? cust.name.toLowerCase() : '';
      const q = ledgerSearch.toLowerCase().trim();

      const matchesSearch =
        custName.includes(q) ||
        tx.description.toLowerCase().includes(q) ||
        (tx.note && tx.note.toLowerCase().includes(q));

      if (!matchesSearch) return false;

      if (ledgerType === 'credit') return tx.type === 'credit';
      if (ledgerType === 'debit') return tx.type === 'debit';
      return true;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const shopTotals = calculateShopTotals(transactions);
  const activeDebtorsCount = customers.filter(
    (c) => calculateCustomerBalance(c.id, transactions) > 0
  ).length;

  return (
    <div className="min-h-screen bg-[#2d0b3b] text-white font-sans flex flex-col relative overflow-x-hidden">
      {/* Background Ambient Glowing Orbs */}
      <div className="absolute top-[-100px] right-[-100px] w-[450px] h-[450px] bg-pink-500/25 rounded-full blur-[140px] pointer-events-none z-0" />
      <div className="absolute bottom-[-50px] left-[-50px] w-[550px] h-[550px] bg-purple-600/20 rounded-full blur-[160px] pointer-events-none z-0" />

      {/* Global Header Bar */}
      <Header
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        onOpenInstall={() => setIsInstallModalOpen(true)}
        onSwitchShop={handleSwitchShop}
        isPwaInstallable={!!deferredPrompt}
        totalDue={shopTotals.totalCurrentDue}
      />

      {/* Main Responsive Body Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4 sm:pt-6 relative z-10 flex flex-col justify-between">
        <div>
          {selectedCustomer ? (
            /* Single Customer Detail Ledger View */
            <CustomerDetailView
              customer={selectedCustomer}
              transactions={transactions}
              settings={settings}
              onBack={() => setSelectedCustomer(null)}
              onEditCustomer={(cust) => {
                setCustomerToEdit(cust);
                setIsCustomerModalOpen(true);
              }}
              onDeleteCustomer={handleDeleteCustomer}
              onAddTransaction={(cust) => {
                setTxCustomer(cust);
                setIsTxModalOpen(true);
              }}
              onDeleteTransaction={handleDeleteTransaction}
              onOpenWhatsapp={handleOpenWhatsappModal}
              onOpenStatement={handleOpenStatement}
              isBn={isBn}
            />
          ) : (
            /* Tabbed Main Application Views */
            <>
              {currentTab === 'dashboard' && (
                <DashboardView
                  customers={customers}
                  transactions={transactions}
                  settings={settings}
                  onSelectCustomer={setSelectedCustomer}
                  onAddCustomer={() => {
                    setCustomerToEdit(null);
                    setIsCustomerModalOpen(true);
                  }}
                  onAddTransaction={(cust) => {
                    setTxCustomer(cust || null);
                    setIsTxModalOpen(true);
                  }}
                  onOpenWhatsapp={handleOpenWhatsappModal}
                  onViewAllCustomers={() => setCurrentTab('customers')}
                  isBn={isBn}
                />
              )}

              {currentTab === 'customers' && (
                <div className="space-y-4 animate-fadeIn">
                  {/* Customers Header & Add Button */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/10 backdrop-blur-2xl p-4 sm:p-5 rounded-3xl border border-white/20 shadow-xl">
                    <div>
                      <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                        <Users className="w-5 h-5 text-pink-400" />
                        <span>{isBn ? 'গ্রাহক ডিরেক্টরি' : 'Customer Directory'}</span>
                      </h2>
                      <p className="text-xs text-white/60">
                        {isBn
                          ? 'আপনার সকল খরিদ্দারের নামের তালিকা ও বাকির পরিমাণ'
                          : 'Manage customer profiles and due records'}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setCustomerToEdit(null);
                        setIsCustomerModalOpen(true);
                      }}
                      className="px-5 py-2.5 rounded-2xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs shadow-lg transition active:scale-95 flex items-center justify-center gap-2"
                      id="add-customer-tab-btn"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>{isBn ? '+ নতুন গ্রাহক যোগ করুন' : '+ Add New Customer'}</span>
                    </button>
                  </div>

                  {/* Search, Filter & Sort Row */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {/* Search */}
                    <div className="relative">
                      <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={customerSearch}
                        onChange={(e) => setCustomerSearch(e.target.value)}
                        placeholder={isBn ? 'নাম, মোবাইল নম্বর বা এলাকা খুঁজুন...' : 'Search name, phone...'}
                        className="w-full pl-9 pr-4 py-2.5 rounded-2xl border border-white/20 focus:border-pink-400 outline-none text-xs bg-white/10 text-white placeholder-white/40 transition shadow-inner backdrop-blur-md"
                      />
                    </div>

                    {/* Filter Pills */}
                    <div className="flex items-center gap-1 p-1 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 text-xs font-semibold overflow-x-auto">
                      <button
                        onClick={() => setCustomerFilter('all')}
                        className={`px-3 py-1.5 rounded-xl transition shrink-0 ${
                          customerFilter === 'all'
                            ? 'bg-pink-600 text-white font-bold shadow-md'
                            : 'text-white/70 hover:bg-white/10'
                        }`}
                      >
                        {isBn ? 'সবাই' : 'All'}
                      </button>
                      <button
                        onClick={() => setCustomerFilter('due')}
                        className={`px-3 py-1.5 rounded-xl transition shrink-0 ${
                          customerFilter === 'due'
                            ? 'bg-pink-500/40 text-pink-200 border border-pink-400/50 font-bold'
                            : 'text-pink-300 hover:bg-white/10'
                        }`}
                      >
                        {isBn ? 'বাকি আছে' : 'Has Due'}
                      </button>
                      <button
                        onClick={() => setCustomerFilter('high')}
                        className={`px-3 py-1.5 rounded-xl transition shrink-0 ${
                          customerFilter === 'high'
                            ? 'bg-purple-600 text-white font-bold'
                            : 'text-purple-200 hover:bg-white/10'
                        }`}
                      >
                        {isBn ? 'বাকি > ৳১০০০' : 'Due > ৳1K'}
                      </button>
                      <button
                        onClick={() => setCustomerFilter('zero')}
                        className={`px-3 py-1.5 rounded-xl transition shrink-0 ${
                          customerFilter === 'zero'
                            ? 'bg-green-600 text-white font-bold'
                            : 'text-green-300 hover:bg-white/10'
                        }`}
                      >
                        {isBn ? 'পরিশোধিত' : 'Paid'}
                      </button>
                    </div>

                    {/* Sort Selector */}
                    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-2xl border border-white/20 text-xs">
                      <Filter className="w-3.5 h-3.5 text-pink-400" />
                      <span className="text-white/50 shrink-0">{isBn ? 'ক্রমানুসারে:' : 'Sort:'}</span>
                      <select
                        value={customerSort}
                        onChange={(e) => setCustomerSort(e.target.value as any)}
                        className="w-full bg-transparent font-bold text-white outline-none cursor-pointer"
                      >
                        <option value="due_desc" className="bg-[#2d0b3b] text-white">{isBn ? 'সর্বোচ্চ বাকি আগে' : 'Highest Due First'}</option>
                        <option value="name_asc" className="bg-[#2d0b3b] text-white">{isBn ? 'নামের বর্ণানুক্রমে (A-Z)' : 'Name (A-Z)'}</option>
                        <option value="recent" className="bg-[#2d0b3b] text-white">{isBn ? 'নতুন যোগ করা গ্রাহক' : 'Recently Added'}</option>
                      </select>
                    </div>
                  </div>

                  {/* Customer Cards Grid */}
                  {processedCustomers.length === 0 ? (
                    <div className="p-12 text-center bg-white/10 backdrop-blur-xl rounded-3xl border border-white/15 space-y-3">
                      <Users className="w-12 h-12 text-white/40 mx-auto" />
                      <h3 className="font-bold text-white/80 text-sm">
                        {isBn ? 'কোনো গ্রাহক পাওয়া যায়নি' : 'No customers match filter.'}
                      </h3>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                      {processedCustomers.map((cust) => (
                        <CustomerCard
                          key={cust.id}
                          customer={cust}
                          transactions={transactions}
                          settings={settings}
                          onSelectCustomer={setSelectedCustomer}
                          onAddTransaction={(c) => {
                            setTxCustomer(c);
                            setIsTxModalOpen(true);
                          }}
                          onOpenWhatsapp={handleOpenWhatsappModal}
                          isBn={isBn}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {currentTab === 'transactions' && (
                <div className="space-y-4 animate-fadeIn">
                  {/* Ledger Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/10 backdrop-blur-2xl p-4 sm:p-5 rounded-3xl border border-white/20 shadow-xl">
                    <div>
                      <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                        <Receipt className="w-5 h-5 text-pink-400" />
                        <span>{isBn ? 'দৈনিক লেনদেন খাতা' : 'Daily Transaction Ledger'}</span>
                      </h2>
                      <p className="text-xs text-white/60">
                        {isBn
                          ? 'দোকানের সকল কাস্টমারের দৈনিক বাকি ও জমার লেনদেন রেকর্ড'
                          : 'Full historical log of credit and cash collections'}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setTxCustomer(null);
                        setIsTxModalOpen(true);
                      }}
                      className="px-5 py-2.5 rounded-2xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs shadow-lg transition active:scale-95 flex items-center justify-center gap-2"
                      id="add-tx-tab-btn"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{isBn ? '+ নতুন হিসাব লিখুন' : '+ New Ledger Entry'}</span>
                    </button>
                  </div>

                  {/* Ledger Search & Filter */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={ledgerSearch}
                        onChange={(e) => setLedgerSearch(e.target.value)}
                        placeholder={isBn ? 'গ্রাহকের নাম বা পণ্যের নাম খুঁজুন...' : 'Search customer or item...'}
                        className="w-full pl-9 pr-4 py-2.5 rounded-2xl border border-white/20 outline-none text-xs bg-white/10 text-white placeholder-white/40 backdrop-blur-md"
                      />
                    </div>

                    <div className="flex items-center gap-1 p-1 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 text-xs font-semibold">
                      <button
                        onClick={() => setLedgerType('all')}
                        className={`px-3 py-1.5 rounded-xl transition ${
                          ledgerType === 'all' ? 'bg-pink-600 text-white font-bold' : 'text-white/70'
                        }`}
                      >
                        {isBn ? 'সব এন্ট্রি' : 'All'}
                      </button>
                      <button
                        onClick={() => setLedgerType('credit')}
                        className={`px-3 py-1.5 rounded-xl transition ${
                          ledgerType === 'credit' ? 'bg-pink-500/40 text-pink-200 font-bold border border-pink-400/40' : 'text-pink-300'
                        }`}
                      >
                        {isBn ? 'বাকি' : 'Credit'}
                      </button>
                      <button
                        onClick={() => setLedgerType('debit')}
                        className={`px-3 py-1.5 rounded-xl transition ${
                          ledgerType === 'debit' ? 'bg-green-500/30 text-green-300 font-bold border border-green-500/40' : 'text-green-300'
                        }`}
                      >
                        {isBn ? 'জমা' : 'Debit'}
                      </button>
                    </div>
                  </div>

                  {/* Ledger History List */}
                  <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-4 border border-white/15 shadow-xl space-y-2">
                    {processedLedgerTxs.length === 0 ? (
                      <div className="py-12 text-center text-white/40 text-xs">
                        {isBn ? 'কোনো লেনদেন রেকর্ড পাওয়া যায়নি' : 'No transactions recorded.'}
                      </div>
                    ) : (
                      processedLedgerTxs.map((tx) => {
                        const cust = customers.find((c) => c.id === tx.customerId);
                        const isCredit = tx.type === 'credit';

                        return (
                          <div
                            key={tx.id}
                            className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                              isCredit
                                ? 'bg-pink-500/10 border-pink-400/20'
                                : 'bg-green-500/10 border-green-500/20'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-xs shrink-0 ${
                                  isCredit
                                    ? 'bg-pink-500/20 text-pink-300 border border-pink-400/30'
                                    : 'bg-green-500/20 text-green-300 border border-green-500/30'
                                }`}
                              >
                                {isCredit ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownRight className="w-5 h-5" />}
                              </div>

                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <h4
                                    onClick={() => cust && setSelectedCustomer(cust)}
                                    className="font-bold text-xs sm:text-sm text-white hover:text-pink-300 cursor-pointer truncate"
                                  >
                                    {cust ? cust.name : 'Unknown'}
                                  </h4>
                                  <span className="text-[10px] text-white/40">
                                    {new Date(tx.date).toLocaleDateString(isBn ? 'bn-BD' : 'en-US', {
                                      day: 'numeric',
                                      month: 'short',
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}
                                  </span>
                                </div>
                                <p className="text-xs text-white/70 truncate mt-0.5">{tx.description}</p>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <span
                                className={`text-sm sm:text-base font-black ${
                                  isCredit ? 'text-pink-300' : 'text-green-300'
                                }`}
                              >
                                {isCredit ? '+' : '-'}৳{tx.amount.toLocaleString('en-IN')}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {currentTab === 'reports' && (
                <div className="space-y-4 animate-fadeIn">
                  {/* Reports Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/10 backdrop-blur-2xl p-4 sm:p-5 rounded-3xl border border-white/20 shadow-xl">
                    <div>
                      <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                        <PieIcon className="w-5 h-5 text-pink-400" />
                        <span>{isBn ? 'দোকানের ওভারঅল সামারি ও রিপোর্ট' : 'Shop Analytics & Reports'}</span>
                      </h2>
                      <p className="text-xs text-white/60">
                        {isBn
                          ? 'মোট বিক্রি, বকেয়া হিসাব ও এক্সেল রিপোর্ট ডাউনলোড'
                          : 'Overview metrics and Excel/CSV export'}
                      </p>
                    </div>

                    <button
                      onClick={handleExportCsv}
                      className="px-5 py-2.5 rounded-2xl bg-green-600 hover:bg-green-500 text-white font-bold text-xs shadow-lg transition active:scale-95 flex items-center justify-center gap-2"
                      id="export-csv-btn"
                    >
                      <FileSpreadsheet className="w-4 h-4" />
                      <span>{isBn ? 'এক্সেল / CSV রিপোর্ট ডাউনলোড' : 'Download CSV Report'}</span>
                    </button>
                  </div>

                  {/* Big Summary Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-white/10 backdrop-blur-xl p-5 rounded-3xl text-white shadow-xl border border-white/20">
                      <span className="text-xs font-medium text-pink-200">{isBn ? 'সর্বমোট বকেয়া (নিট বাকি)' : 'Net Outstanding Due'}</span>
                      <h3 className="text-2xl font-black text-white mt-1">৳{shopTotals.totalCurrentDue.toLocaleString('en-IN')}</h3>
                    </div>

                    <div className="bg-white/10 backdrop-blur-xl p-5 rounded-3xl border border-white/15 shadow-xl">
                      <span className="text-xs font-medium text-pink-200/80">{isBn ? 'সর্বমোট বিক্রি (বাকি)' : 'Total Credit Given'}</span>
                      <h3 className="text-2xl font-black text-pink-300 mt-1">৳{shopTotals.totalCreditGiven.toLocaleString('en-IN')}</h3>
                    </div>

                    <div className="bg-white/10 backdrop-blur-xl p-5 rounded-3xl border border-white/15 shadow-xl">
                      <span className="text-xs font-medium text-pink-200/80">{isBn ? 'সর্বমোট ক্যাশ আদায়' : 'Total Cash Collected'}</span>
                      <h3 className="text-2xl font-black text-green-300 mt-1">৳{shopTotals.totalCashCollected.toLocaleString('en-IN')}</h3>
                    </div>
                  </div>

                  {/* Customer Audit Table */}
                  <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-5 border border-white/15 shadow-xl space-y-3">
                    <h3 className="font-bold text-pink-100 text-sm">{isBn ? 'গ্রাহকভিত্তিক বকেয়া বিবরণী:' : 'Customer Ledger Breakdown:'}</h3>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-white/10 text-pink-200/50 font-bold uppercase tracking-wider">
                            <th className="pb-3">{isBn ? 'গ্রাহকের নাম' : 'Customer'}</th>
                            <th className="pb-3">{isBn ? 'ফোন' : 'Phone'}</th>
                            <th className="pb-3 text-right">{isBn ? 'মোট বাকি (৳)' : 'Credit (৳)'}</th>
                            <th className="pb-3 text-right">{isBn ? 'মোট জমা (৳)' : 'Paid (৳)'}</th>
                            <th className="pb-3 text-right">{isBn ? 'বর্তমান নিট (৳)' : 'Net Due (৳)'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 font-medium">
                          {customers.map((c) => {
                            const cTxs = transactions.filter((t) => t.customerId === c.id);
                            const credit = cTxs.filter((t) => t.type === 'credit').reduce((s, t) => s + t.amount, 0);
                            const debit = cTxs.filter((t) => t.type === 'debit').reduce((s, t) => s + t.amount, 0);
                            const due = credit - debit;

                            return (
                              <tr key={c.id} className="hover:bg-white/5 transition-colors">
                                <td className="py-3 font-bold text-white">{c.name}</td>
                                <td className="py-3 text-white/60">{c.phone}</td>
                                <td className="py-3 text-right font-bold text-pink-300">৳{credit}</td>
                                <td className="py-3 text-right font-bold text-green-300">৳{debit}</td>
                                <td className="py-3 text-right font-extrabold text-white">
                                  ৳{due.toLocaleString('en-IN')}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {currentTab === 'guide' && (
                <UserGuideView
                  isBn={isBn}
                  onOpenInstallModal={() => setIsInstallModalOpen(true)}
                  onRefreshData={refreshDataFromStorage}
                />
              )}
            </>
          )}
        </div>

        {/* Global Footer Credit */}
        <footer className="py-6 mt-8 mb-20 text-center border-t border-white/10 text-xs text-white/60 font-medium">
          <div className="flex items-center justify-center gap-1.5">
            <span>Developed by</span>
            <span className="font-extrabold text-pink-300 tracking-wide bg-pink-500/10 px-2.5 py-0.5 rounded-full border border-pink-400/30">
              Nur Tasin
            </span>
          </div>
        </footer>
      </main>

      {/* Global Bottom Tab Navigation */}
      <BottomNav
        currentTab={currentTab}
        onTabChange={(tab) => {
          setSelectedCustomer(null);
          setCurrentTab(tab);
        }}
        isBn={isBn}
        activeDebtorsCount={activeDebtorsCount}
      />

      {/* Modals */}
      <CustomerModal
        isOpen={isCustomerModalOpen}
        onClose={() => setIsCustomerModalOpen(false)}
        onSave={handleSaveCustomer}
        existingCustomer={customerToEdit}
        isBn={isBn}
      />

      <TransactionModal
        isOpen={isTxModalOpen}
        onClose={() => setIsTxModalOpen(false)}
        onSave={handleSaveTransaction}
        customers={customers}
        selectedCustomer={txCustomer}
        transactions={transactions}
        isBn={isBn}
      />

      <WhatsAppReminderModal
        isOpen={isWaModalOpen}
        onClose={() => setIsWaModalOpen(false)}
        customer={waCustomer}
        dueAmount={waDueAmount}
        settings={settings}
        isBn={isBn}
      />

      <PwaInstallModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        deferredPrompt={deferredPrompt}
        onInstallSuccess={() => setIsInstallModalOpen(false)}
        isBn={isBn}
        onRefreshData={refreshDataFromStorage}
      />

      <StatementReceiptModal
        isOpen={isStatementModalOpen}
        onClose={() => setIsStatementModalOpen(false)}
        customer={statementCustomer}
        transactions={transactions}
        settings={settings}
        isBn={isBn}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        settings={settings}
        activeShop={activeShop}
        onSaveSettings={handleUpdateSettings}
        onResetSampleData={() => {
          resetToSampleData();
          refreshDataFromStorage();
        }}
        onClearAllData={() => {
          clearAllData();
          refreshDataFromStorage();
        }}
        onDeleteShop={handleDeleteShop}
        isBn={isBn}
      />
    </div>
  );
}
