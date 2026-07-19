import React, { useState, useEffect } from 'react';
import { 
  INITIAL_STORES, INITIAL_PRODUCTS, INITIAL_ORDERS, INITIAL_CUSTOMERS, 
  INITIAL_EXPENSES, INITIAL_AUTOMATION_RULES, INITIAL_AUDIT_LOGS, PAKISTAN_CITIES 
} from './data/mockData';
import { MerchantStore, Product, Order, Customer, Expense, AutomationRule, AuditLog } from './types';
import Dashboard from './components/Dashboard';
import ThemeEditor from './components/ThemeEditor';
import AutomationEngine from './components/AutomationEngine';
import AIGenerator from './components/AIGenerator';
import StoreSettingsPanel from './components/StoreSettingsPanel';
import SuperAdmin from './components/SuperAdmin';
import { 
  Building2, Users, Shield, Globe, ShoppingCart, Smartphone, PackageCheck, 
  ChevronRight, ArrowLeft, CheckCircle2, MessageSquare, Truck,
  TrendingUp, Package, DollarSign, Sparkles, RefreshCw, Settings, Layers, ChevronLeft,
  Search, Bell, Mail, ArrowLeftRight, CreditCard
} from 'lucide-react';

export default function App() {
  
  // ---------------- STATE PERSISTENCE ----------------
  const [stores, setStores] = useState<MerchantStore[]>([]);
  const [products, setProducts] = useState<Record<string, Product[]>>({});
  const [orders, setOrders] = useState<Record<string, Order[]>>({});
  const [customers, setCustomers] = useState<Record<string, Customer[]>>({});
  const [expenses, setExpenses] = useState<Record<string, Expense[]>>({});
  const [automationRules, setAutomationRules] = useState<Record<string, AutomationRule[]>>({});
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // ---------------- GENERAL NAVIGATION ----------------
  const [activePersona, setActivePersona] = useState<'merchant' | 'superadmin' | 'storefront'>('merchant');
  
  // Active selected merchant tenant for Admin Panel
  const [selectedMerchantId, setSelectedMerchantId] = useState<string>('store-khaadi');
  
  // Active selected merchant for Storefront Preview
  const [activeStorefrontId, setActiveStorefrontId] = useState<string>('store-khaadi');

  // Sub tabs inside Merchant Admin Persona
  const [merchantSubTab, setMerchantSubTab] = useState<'dashboard' | 'builder' | 'automations' | 'ai' | 'settings'>('dashboard');
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Storefront shopping cart state
  const [storefrontCart, setStorefrontCart] = useState<{ product: Product, qty: number }[]>([]);
  const [checkoutForm, setCheckoutForm] = useState({
    name: 'Muhammad Haris',
    phone: '03009988111',
    whatsapp: '923009988111',
    province: 'Punjab',
    city: 'Lahore',
    area: 'Gulberg',
    address: 'Flat 12, Ghalib Heights, Gulberg 3',
    notes: 'Please call before arrival.'
  });
  const [isCheckoutSubmitted, setIsCheckoutSubmitted] = useState(false);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);

  // Load from local storage or bootstrap initial data
  useEffect(() => {
    const cachedStores = localStorage.getItem('buypak_stores');
    if (cachedStores) {
      setStores(JSON.parse(cachedStores));
      setProducts(JSON.parse(localStorage.getItem('buypak_products') || '{}'));
      setOrders(JSON.parse(localStorage.getItem('buypak_orders') || '{}'));
      setCustomers(JSON.parse(localStorage.getItem('buypak_customers') || '{}'));
      setExpenses(JSON.parse(localStorage.getItem('buypak_expenses') || '{}'));
      setAutomationRules(JSON.parse(localStorage.getItem('buypak_automations') || '{}'));
      setAuditLogs(JSON.parse(localStorage.getItem('buypak_auditlogs') || '[]'));
    } else {
      // Seed initial mock database
      setStores(INITIAL_STORES);
      setProducts(INITIAL_PRODUCTS);
      setOrders(INITIAL_ORDERS);
      setCustomers(INITIAL_CUSTOMERS);
      setExpenses(INITIAL_EXPENSES);
      setAutomationRules(INITIAL_AUTOMATION_RULES);
      setAuditLogs(INITIAL_AUDIT_LOGS);

      localStorage.setItem('buypak_stores', JSON.stringify(INITIAL_STORES));
      localStorage.setItem('buypak_products', JSON.stringify(INITIAL_PRODUCTS));
      localStorage.setItem('buypak_orders', JSON.stringify(INITIAL_ORDERS));
      localStorage.setItem('buypak_customers', JSON.stringify(INITIAL_CUSTOMERS));
      localStorage.setItem('buypak_expenses', JSON.stringify(INITIAL_EXPENSES));
      localStorage.setItem('buypak_automations', JSON.stringify(INITIAL_AUTOMATION_RULES));
      localStorage.setItem('buypak_auditlogs', JSON.stringify(INITIAL_AUDIT_LOGS));
    }
  }, []);

  // Save changes wrapper
  const saveState = (
    key: string, 
    data: any, 
    setter: React.Dispatch<React.SetStateAction<any>>
  ) => {
    setter(data);
    localStorage.setItem(key, JSON.stringify(data));
  };

  const handleAddAuditLog = (log: Omit<AuditLog, 'id' | 'timestamp'>) => {
    const newLog: AuditLog = {
      id: 'log-' + Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      ...log
    };
    saveState('buypak_auditlogs', [newLog, ...auditLogs], setAuditLogs);
  };

  // Helper selectors
  const activeMerchant = stores.find(s => s.id === selectedMerchantId) || stores[0];
  const activeStorefront = stores.find(s => s.id === activeStorefrontId) || stores[0];

  // ---------------- RETAIL CHECKOUT SUBMIT ----------------
  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (storefrontCart.length === 0) return;

    const currentStoreId = activeStorefrontId;
    const currentMerchantOrders = orders[currentStoreId] || [];
    const currentMerchantCustomers = customers[currentStoreId] || [];

    const orderNumber = `BP-${Math.floor(1000 + Math.random() * 9000)}`;
    const subtotal = storefrontCart.reduce((sum, item) => sum + (item.product.price * item.qty), 0);
    
    // Dynamic settings extraction
    const shippingRate = activeStorefront.defaultShippingRate !== undefined ? Number(activeStorefront.defaultShippingRate) : 250;
    const threshold = activeStorefront.freeShippingThreshold !== undefined ? Number(activeStorefront.freeShippingThreshold) : 3000;
    const shippingCharges = subtotal >= threshold ? 0 : shippingRate;
    
    const salesTaxPercent = activeStorefront.salesTaxPercent || 0;
    const includeTaxInPrice = activeStorefront.includeTaxInPrice !== undefined ? activeStorefront.includeTaxInPrice : true;
    const taxAmount = (!includeTaxInPrice && salesTaxPercent > 0) ? Math.round(subtotal * (salesTaxPercent / 100)) : 0;
    
    const totalAmount = subtotal + shippingCharges + taxAmount;

    // Check if customer exists by phone
    let customerId = '';
    const existingCust = currentMerchantCustomers.find(c => c.phone === checkoutForm.phone || c.whatsapp === checkoutForm.whatsapp);
    
    let updatedCustomers = [...currentMerchantCustomers];

    if (existingCust) {
      customerId = existingCust.id;
      updatedCustomers = currentMerchantCustomers.map(c => {
        if (c.id === existingCust.id) {
          return {
            ...c,
            lifetimeValue: c.lifetimeValue + totalAmount,
            orderCount: c.orderCount + 1,
            timeline: [
              {
                id: 'tl-' + Math.random().toString(36).substr(2, 9),
                type: 'order_placed' as const,
                title: 'Placed Order',
                description: `Placed Cash on Delivery order ${orderNumber} for Rs. ${totalAmount} (incl. Rs. ${shippingCharges} shipping, Rs. ${taxAmount} taxes)`,
                date: new Date().toISOString()
              },
              ...c.timeline
            ]
          };
        }
        return c;
      });
    } else {
      customerId = 'cust-' + Math.random().toString(36).substr(2, 9);
      const newCust: Customer = {
        id: customerId,
        name: checkoutForm.name,
        email: `${checkoutForm.name.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
        phone: checkoutForm.phone,
        whatsapp: checkoutForm.whatsapp,
        addresses: [{
          address: checkoutForm.address,
          city: checkoutForm.city,
          province: checkoutForm.province,
          area: checkoutForm.area
        }],
        notes: checkoutForm.notes || '',
        tags: ['New Customer'],
        lifetimeValue: totalAmount,
        orderCount: 1,
        returnCount: 0,
        timeline: [{
          id: 'tl-' + Math.random().toString(36).substr(2, 9),
          type: 'order_placed' as const,
          title: 'Registered & Ordered',
          description: `Placed first Cash on Delivery order ${orderNumber} for Rs. ${totalAmount} (incl. Rs. ${shippingCharges} shipping, Rs. ${taxAmount} taxes)`,
          date: new Date().toISOString()
        }]
      };
      updatedCustomers.push(newCust);
    }

    // Create the actual order
    const newOrder: Order = {
      id: 'ord-' + Math.random().toString(36).substr(2, 9),
      orderNumber,
      date: new Date().toISOString(),
      customerId,
      customerName: checkoutForm.name,
      customerPhone: checkoutForm.phone,
      customerWhatsapp: checkoutForm.whatsapp,
      province: checkoutForm.province,
      city: checkoutForm.city,
      area: checkoutForm.area,
      address: checkoutForm.address,
      notes: checkoutForm.notes,
      items: storefrontCart.map(c => ({
        productId: c.product.id,
        productTitle: c.product.title,
        quantity: c.qty,
        price: c.product.price,
        costPerItem: c.product.costPerItem,
        image: c.product.images[0]
      })),
      subtotal,
      shippingCharges,
      discountAmount: 0,
      totalAmount,
      status: 'pending',
      confirmationStatus: 'pending',
      courier: { name: 'None', status: 'pending' },
      timeline: [{
        id: 'ot-' + Math.random().toString(36).substr(2, 9),
        status: 'pending',
        date: new Date().toISOString(),
        notes: `COD order created via online storefront. Awaiting confirmation.`,
        operator: 'System Checkout'
      }]
    };

    // ---------------- RUN AUTOMATIONS ENGINE HOOKS ----------------
    const rules = automationRules[currentStoreId] || [];
    
    // Automation: WhatsApp confirmation bot
    const waBotRule = rules.find(r => r.trigger === 'order_created' && r.action === 'send_whatsapp' && r.isActive);
    if (waBotRule) {
      newOrder.confirmationStatus = 'whatsapp_sent';
      newOrder.timeline.push({
        id: 'ot-' + Math.random().toString(36).substr(2, 9),
        status: 'pending',
        date: new Date().toISOString(),
        notes: `Automation Bot: sent interactive WhatsApp confirmation trigger to customer.`,
        operator: 'WhatsApp Bot'
      });
    }

    // Automation: PostEx Auto manifest
    const autoPostEx = rules.find(r => r.trigger === 'status_confirmed' && r.action === 'create_postex_shipment' && r.isActive);
    if (autoPostEx && newOrder.confirmationStatus === 'confirmed') {
      newOrder.status = 'shipped';
      newOrder.courier = {
        name: 'PostEx',
        trackingNumber: 'PX' + Math.floor(100000000 + Math.random() * 900000000),
        status: 'manifested'
      };
      newOrder.timeline.push({
        id: 'ot-' + Math.random().toString(36).substr(2, 9),
        status: 'shipped',
        date: new Date().toISOString(),
        notes: `Automation Bot: automatic confirmation triggered PostEx Courier API manifest booking.`,
        operator: 'PostEx API Gateway'
      });
    }

    // Save
    const nextOrders = [newOrder, ...currentMerchantOrders];
    saveState('buypak_orders', { ...orders, [currentStoreId]: nextOrders }, setOrders);
    saveState('buypak_customers', { ...customers, [currentStoreId]: updatedCustomers }, setCustomers);

    setLastPlacedOrder(newOrder);
    setIsCheckoutSubmitted(true);
    setStorefrontCart([]);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans select-none antialiased">
      
      {/* ==================== GLOBAL TOP HEADER ==================== */}
      <header className="bg-slate-900 text-slate-100 px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4 border-b border-slate-800 shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-800 text-indigo-400 rounded-xl font-black text-lg tracking-wider flex items-center gap-1 border border-slate-700/50">
            <span>🇵🇰</span> BUYPAK
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight leading-none text-white">Pakistan's Premium Shopify Alternative</h1>
            <p className="text-[10px] text-slate-400 font-mono mt-1">Multi-tenant COD & Courier Automation Framework</p>
          </div>
        </div>

        {/* Persona Selectors */}
        <div className="flex bg-slate-800 p-1.5 rounded-xl border border-slate-700 gap-1 flex-wrap justify-center">
          <button
            onClick={() => setActivePersona('merchant')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold font-sans flex items-center gap-1.5 transition-all cursor-pointer ${
              activePersona === 'merchant' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-300 hover:text-slate-100 hover:bg-slate-700/50'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            Merchant Workspace
          </button>
          <button
            onClick={() => setActivePersona('superadmin')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold font-sans flex items-center gap-1.5 transition-all cursor-pointer ${
              activePersona === 'superadmin' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-300 hover:text-slate-100 hover:bg-slate-700/50'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            Super Admin system
          </button>
          <button
            onClick={() => setActivePersona('storefront')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold font-sans flex items-center gap-1.5 transition-all cursor-pointer ${
              activePersona === 'storefront' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-300 hover:text-slate-100 hover:bg-slate-700/50'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Live Customer Storefront
          </button>
        </div>
      </header>

      {/* ==================== CORE PLATFORM PERSONAS ==================== */}
      <main className="flex-1 overflow-hidden">
        
        {/* ==================== PERSONA: MERCHANT ADMIN ==================== */}
        {/* ==================== PERSONA: MERCHANT ADMIN ==================== */}
        {activePersona === 'merchant' && stores.length > 0 && (() => {
          const dashboardTabs = ['overview', 'orders', 'products', 'customers', 'expenses', 'pos', 'shipping', 'payments', 'crm', 'multivendor', 'finance', 'apps_themes'];
          
          const categories = [
            {
              title: "Core Operations",
              items: [
                { id: 'overview', label: 'Overview', icon: TrendingUp },
                { id: 'orders', label: 'Orders', icon: ShoppingCart, badge: orders[selectedMerchantId]?.filter(o => o.confirmationStatus === 'pending').length },
                { id: 'products', label: 'Catalog SKUs', icon: Package },
                { id: 'customers', label: 'Customers', icon: Users },
                { id: 'expenses', label: 'Outflows Log', icon: DollarSign },
              ]
            },
            {
              title: "Pakistani Channels",
              items: [
                { id: 'pos', label: 'POS Terminals', icon: Smartphone },
                { id: 'shipping', label: 'Courier Dispatch', icon: Truck },
                { id: 'payments', label: 'Payment Hub', icon: CreditCard },
                { id: 'crm', label: 'CRM & Whatsapp', icon: MessageSquare, badge: orders[selectedMerchantId]?.filter(o => o.confirmationStatus === 'pending_whatsapp').length },
                { id: 'multivendor', label: 'Marketplace', icon: Globe },
                { id: 'finance', label: 'P&L Ledger', icon: Layers },
              ]
            },
            {
              title: "Store Design & Suite",
              items: [
                { id: 'builder', label: 'No-Code Builder', icon: Sparkles },
                { id: 'automations', label: 'Automations', icon: RefreshCw },
                { id: 'ai', label: 'AI Writer (Gemini)', icon: Sparkles, isAi: true },
                { id: 'apps_themes', label: 'Apps & Themes', icon: PackageCheck },
                { id: 'settings', label: 'Store Settings', icon: Settings },
              ]
            }
          ];

          return (
            <div className="h-[calc(100vh-80px)] flex overflow-hidden bg-slate-50/50">
              
              {/* Sidebar selector - Collapsible & Beautiful */}
              <div 
                className={`bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 transition-all duration-300 relative z-10 ${
                  isSidebarCollapsed ? 'w-20' : 'w-64'
                }`}
              >
                {/* Store Branding inside Sidebar */}
                <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                  {!isSidebarCollapsed ? (
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white text-sm">
                        {activeMerchant.name.charAt(0)}
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-bold text-white tracking-wide truncate">{activeMerchant.name}</p>
                        <p className="text-[9px] text-slate-400 font-mono">Isolated Workspace</p>
                      </div>
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white text-sm mx-auto">
                      {activeMerchant.name.charAt(0)}
                    </div>
                  )}
                  
                  {/* Collapse Button (Sidebar Rail) */}
                  <button 
                    onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                    className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-md hidden md:block cursor-pointer"
                    title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                  >
                    <ChevronLeft className={`w-4 h-4 transform transition-transform ${isSidebarCollapsed ? 'rotate-180' : ''}`} />
                  </button>
                </div>

                {/* Categories & Items */}
                <div className="flex-1 overflow-y-auto p-3 space-y-4 custom-scrollbar">
                  {categories.map((cat, idx) => (
                    <div key={idx} className="space-y-1">
                      {!isSidebarCollapsed && (
                        <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-3 pb-1">
                          {cat.title}
                        </h4>
                      )}
                      
                      <div className="space-y-0.5">
                        {cat.items.map(item => {
                          const IconComp = item.icon;
                          const isActive = activeTab === item.id;
                          return (
                            <button
                              key={item.id}
                              onClick={() => setActiveTab(item.id)}
                              title={item.label}
                              className={`w-full text-left rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center justify-between px-3 py-2 cursor-pointer ${
                                isActive 
                                  ? 'bg-indigo-600 text-white font-bold shadow-xs' 
                                  : item.isAi 
                                    ? 'text-indigo-400 hover:text-indigo-300 hover:bg-slate-800/50' 
                                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/40'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <IconComp className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : item.isAi ? 'text-indigo-400' : 'text-slate-400'}`} />
                                {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
                              </div>
                              
                              {!isSidebarCollapsed && item.badge !== undefined && item.badge > 0 && (
                                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold font-mono ${
                                  isActive ? 'bg-indigo-800 text-white' : 'bg-rose-500 text-white'
                                }`}>
                                  {item.badge}
                                </span>
                              )}

                              {isSidebarCollapsed && item.badge !== undefined && item.badge > 0 && (
                                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Sidebar Footer */}
                <div className="p-3 border-t border-slate-800 bg-slate-950/40">
                  {!isSidebarCollapsed ? (
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 font-bold text-xs select-none">
                        A
                      </div>
                      <div className="truncate">
                        <p className="text-[11px] font-bold text-slate-200 truncate">Manager Desk</p>
                        <p className="text-[9px] text-emerald-500 flex items-center gap-1 font-sans font-bold uppercase tracking-wider">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          ONLINE
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 font-bold text-xs select-none mx-auto">
                      A
                    </div>
                  )}
                </div>

              </div>

              {/* Main Content Area */}
              <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
                
                {/* Premium Top Navigation Bar */}
                <nav className="bg-white h-16 border-b border-gray-200/80 flex items-center justify-between px-6 shrink-0 shadow-3xs">
                  
                  {/* Left Controls */}
                  <div className="flex items-center gap-4">
                    {/* Sidebar trigger on mobile */}
                    <button 
                      onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                      className="md:hidden p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-900 cursor-pointer"
                    >
                      <ChevronRight className={`w-5 h-5 transform transition-transform ${isSidebarCollapsed ? '' : 'rotate-180'}`} />
                    </button>

                    {/* Multi-Tenant Store chooser inside Topbar */}
                    <div className="flex items-center gap-2">
                      <select
                        value={selectedMerchantId}
                        onChange={(e) => {
                          setSelectedMerchantId(e.target.value);
                          setActiveTab('overview');
                        }}
                        className="px-3 py-1.5 border border-gray-200 hover:border-gray-300 rounded-lg text-xs font-bold bg-gray-50/50 text-slate-800 focus:outline-hidden focus:border-indigo-500 transition-all cursor-pointer"
                      >
                        {stores.map(s => (
                          <option key={s.id} value={s.id}>🏬 {s.name}</option>
                        ))}
                      </select>
                      <span className="hidden md:inline-flex items-center gap-1 px-2 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold font-sans rounded-md border border-emerald-100 uppercase tracking-wide">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        Isolated DB Schema
                      </span>
                    </div>
                  </div>

                  {/* Center Search Input */}
                  <div className="hidden lg:flex items-center gap-2 bg-gray-50/80 border border-gray-200 rounded-lg px-3 py-1.5 w-80 text-xs focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500/20 transition-all">
                    <Search className="w-3.5 h-3.5 text-gray-400" />
                    <input 
                      type="text" 
                      placeholder="Search orders, SKU catalog, or customer names..." 
                      className="bg-transparent focus:outline-hidden text-gray-700 w-full font-sans" 
                    />
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center gap-3.5">
                    
                    {/* Mail notification */}
                    <button className="p-1.5 hover:bg-gray-100 rounded-lg relative text-gray-400 hover:text-gray-700 transition-all cursor-pointer" title="Messages">
                      <Mail className="w-4.5 h-4.5" />
                      <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-indigo-600 animate-ping" />
                      <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-indigo-600" />
                    </button>

                    {/* Bell notification */}
                    <button className="p-1.5 hover:bg-gray-100 rounded-lg relative text-gray-400 hover:text-gray-700 transition-all cursor-pointer" title="Platform Notifications">
                      <Bell className="w-4.5 h-4.5" />
                      <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-rose-500" />
                    </button>

                    {/* User profile dropdown */}
                    <div className="flex items-center gap-2.5 border-l border-gray-100 pl-4">
                      <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-3xs select-none">
                        {activeMerchant.name.charAt(0)}
                      </div>
                      <div className="hidden md:block">
                        <p className="text-[11px] font-bold text-gray-800 leading-none">Muhammad Ali</p>
                        <p className="text-[9px] text-gray-400 font-mono font-bold uppercase tracking-wider mt-0.5">Merchant Admin</p>
                      </div>
                    </div>

                  </div>

                </nav>

                {/* Sub-Panel Container */}
                <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-slate-50/40">
                  {dashboardTabs.includes(activeTab) && (
                    <Dashboard
                      store={activeMerchant}
                      products={products[selectedMerchantId] || []}
                      orders={orders[selectedMerchantId] || []}
                      customers={customers[selectedMerchantId] || []}
                      expenses={expenses[selectedMerchantId] || []}
                      activeTab={activeTab}
                      setActiveTab={setActiveTab}
                      onUpdateProducts={(prods) => saveState('buypak_products', { ...products, [selectedMerchantId]: prods }, setProducts)}
                      onUpdateOrders={(ords) => saveState('buypak_orders', { ...orders, [selectedMerchantId]: ords }, setOrders)}
                      onUpdateCustomers={(custs) => saveState('buypak_customers', { ...customers, [selectedMerchantId]: custs }, setCustomers)}
                      onUpdateExpenses={(exps) => saveState('buypak_expenses', { ...expenses, [selectedMerchantId]: exps }, setExpenses)}
                      onTriggerAI={() => setActiveTab('ai')}
                    />
                  )}

                  {activeTab === 'builder' && (
                    <ThemeEditor
                      theme={activeMerchant.theme}
                      products={products[selectedMerchantId] || []}
                      onUpdateTheme={(newTheme) => {
                        const updatedStores = stores.map(s => s.id === selectedMerchantId ? { ...s, theme: newTheme } : s);
                        saveState('buypak_stores', updatedStores, setStores);
                        handleAddAuditLog({
                          operator: activeMerchant.name,
                          action: 'Website Theme Updated',
                          details: `Modified theme sections or layout settings`
                        });
                      }}
                    />
                  )}

                  {activeTab === 'automations' && (
                    <AutomationEngine
                      rules={automationRules[selectedMerchantId] || []}
                      onUpdateRules={(newRules) => {
                        saveState('buypak_automations', { ...automationRules, [selectedMerchantId]: newRules }, setAutomationRules);
                        handleAddAuditLog({
                          operator: activeMerchant.name,
                          action: 'Automations Updated',
                          details: `Configured workflow triggers`
                        });
                      }}
                    />
                  )}

                  {activeTab === 'ai' && (
                    <AIGenerator />
                  )}

                  {activeTab === 'settings' && (
                    <StoreSettingsPanel
                      key={activeMerchant.id}
                      store={activeMerchant}
                      onUpdateStore={(newStore) => {
                        const updatedStores = stores.map(s => s.id === selectedMerchantId ? newStore : s);
                        saveState('buypak_stores', updatedStores, setStores);
                        handleAddAuditLog({
                          operator: activeMerchant.name,
                          action: 'Store Settings Updated',
                          details: `Modified configurations inside Shopify Settings dashboard`
                        });
                      }}
                      products={products[selectedMerchantId] || []}
                      orders={orders[selectedMerchantId] || []}
                      customers={customers[selectedMerchantId] || []}
                      expenses={expenses[selectedMerchantId] || []}
                    />
                  )}
                </div>

              </div>

            </div>
          );
        })()}

        {/* ==================== PERSONA: SUPER ADMIN ==================== */}
        {activePersona === 'superadmin' && (
          <div className="h-[calc(100vh-80px)] overflow-y-auto p-6 bg-gray-50">
            <SuperAdmin
              stores={stores}
              auditLogs={auditLogs}
              onUpdateStores={(newStores) => saveState('buypak_stores', newStores, setStores)}
              onAddAuditLog={handleAddAuditLog}
            />
          </div>
        )}

        {/* ==================== PERSONA: CUSTOMER STOREFRONT PREVIEW ==================== */}
        {activePersona === 'storefront' && (
          <div className="h-[calc(100vh-80px)] flex flex-col md:flex-row overflow-hidden bg-stone-100">
            
            {/* Storefront switch top bar / side bar for developer preview */}
            <div className="w-full md:w-80 bg-white border-r border-gray-200 p-5 flex flex-col shrink-0 justify-between">
              <div className="space-y-4">
                <div>
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider font-mono">Storefront Device Simulation</h3>
                  <p className="text-[10px] text-gray-500 font-sans mt-0.5">Simulate actual shopping carts, COD checkout forms, and real-time triggers.</p>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-600 font-sans uppercase">Switch Store Preview</label>
                  <select
                    value={activeStorefrontId}
                    onChange={(e) => {
                      setActiveStorefrontId(e.target.value);
                      setStorefrontCart([]);
                      setIsCheckoutSubmitted(false);
                    }}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs font-bold bg-white focus:outline-hidden"
                  >
                    {stores.map(s => (
                      <option key={s.id} value={s.id}>🛒 {s.name}</option>
                    ))}
                  </select>
                </div>

                {/* Cart list */}
                <div className="space-y-2 pt-2 border-t border-gray-100">
                  <h4 className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                    <ShoppingCart className="w-4 h-4 text-indigo-600" />
                    Shopping Cart ({storefrontCart.reduce((s,i)=>s+i.qty, 0)})
                  </h4>
                  
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {storefrontCart.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-gray-50 p-2 rounded-lg border border-gray-100 text-[11px]">
                        <span className="font-semibold text-gray-800 line-clamp-1 flex-1 pr-2">{item.product.title}</span>
                        <span className="text-gray-500 font-mono">Rs. {item.product.price} x {item.qty}</span>
                        <button 
                          onClick={() => setStorefrontCart(storefrontCart.filter((_,i) => i !== idx))}
                          className="text-red-500 font-bold ml-2 hover:text-red-600"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    {storefrontCart.length === 0 && (
                      <p className="text-xs text-gray-400 italic text-center py-4">Your shopping cart is empty.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Developer note */}
              <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-100 text-[10px] text-indigo-800 font-sans leading-relaxed mt-4">
                <strong>Simulated COD Sandbox:</strong> Submitting checkout automatically creates real COD checkout order logs, updates local DB and registers customers inside the <em>isolated tenant</em> schema!
              </div>
            </div>

            {/* Actual Live Compiled Storefront Render */}
            <div className="flex-1 overflow-y-auto p-6 flex justify-center items-start">
              
              <div className="w-full max-w-4xl flex flex-col shadow-2xl rounded-2xl overflow-hidden border border-gray-200 bg-white">
                {/* Browser Toolbar/chrome */}
                <div className="bg-slate-100 px-4 py-3 flex items-center border-b border-gray-200 select-none shrink-0">
                  {/* Window control dots */}
                  <div className="flex gap-1.5 mr-4 shrink-0">
                    <div className="w-3 h-3 rounded-full bg-red-400" />
                    <div className="w-3 h-3 rounded-full bg-amber-400" />
                    <div className="w-3 h-3 rounded-full bg-green-400" />
                  </div>
                  {/* Address bar */}
                  <div className="flex-1 max-w-xl mx-auto bg-white border border-gray-200 rounded-lg py-1 px-3 flex items-center justify-between text-xs font-mono text-slate-500 shadow-xs">
                    <div className="flex items-center gap-1.5 overflow-hidden">
                      <span className="text-emerald-500 text-sm">🔒</span>
                      <span className="text-slate-400 shrink-0">https://</span>
                      <span className="text-slate-800 font-bold truncate">
                        {activeStorefront.customDomain || `${activeStorefront.subdomain}.buypak.pk`}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      <span className="bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded text-[9px] font-sans font-bold border border-emerald-100 uppercase tracking-wide shrink-0">
                        {activeStorefront.customDomain ? 'Let\'s Encrypt SSL Active' : 'SSL Secure'}
                      </span>
                      <span 
                        className="text-slate-300 hover:text-indigo-600 cursor-pointer text-sm" 
                        title="Copy Store URL" 
                        onClick={() => {
                          navigator.clipboard.writeText(`https://${activeStorefront.customDomain || `${activeStorefront.subdomain}.buypak.pk`}`);
                          alert('Store link copied to clipboard!');
                        }}
                      >
                        📋
                      </span>
                    </div>
                  </div>
                </div>

                {/* Browser Content */}
                <div className="bg-white overflow-hidden min-h-[500px]">
                  {!isCheckoutSubmitted ? (
                    <div 
                      style={{ 
                        fontFamily: activeStorefront.theme.fontSans, 
                        backgroundColor: activeStorefront.theme.colors.background,
                        color: activeStorefront.theme.colors.text
                      }}
                      className="w-full"
                    >
                      
                      {/* Storefront Header announcement */}
                      {activeStorefront.theme.sections.find(s=>s.type==='announcement' && !s.isHidden) && (
                        <div 
                          style={{ 
                            backgroundColor: activeStorefront.theme.colors.primary, 
                            color: '#ffffff'
                          }}
                          className="py-1.5 px-4 text-center text-xs font-bold tracking-wide leading-relaxed"
                        >
                          {activeStorefront.theme.sections.find(s=>s.type==='announcement')?.settings.text}
                        </div>
                      )}

                      {/* Header navigation bar */}
                      <header 
                        style={{ 
                          backgroundColor: activeStorefront.theme.colors.card,
                          borderBottomColor: activeStorefront.theme.colors.border 
                        }}
                        className="px-6 py-4 border-b flex justify-between items-center"
                      >
                        <h1 style={{ fontFamily: activeStorefront.theme.fontDisplay, color: activeStorefront.theme.colors.primary }} className="text-xl font-black tracking-wider">
                          {activeStorefront.theme.sections.find(s=>s.type==='header')?.settings.logoText || activeStorefront.name}
                        </h1>
                        <div className="text-xs font-semibold flex items-center gap-1.5">
                          🛒 Cart ({storefrontCart.reduce((s,i)=>s+i.qty, 0)})
                        </div>
                      </header>

                      {/* Hero banner section */}
                      {activeStorefront.theme.sections.find(s=>s.type==='hero' && !s.isHidden) && (
                        <div 
                          style={{ 
                            backgroundImage: `linear-gradient(rgba(0,0,0,${(activeStorefront.theme.sections.find(s=>s.type==='hero')?.settings.overlayOpacity || 30) / 100}), rgba(0,0,0,${(activeStorefront.theme.sections.find(s=>s.type==='hero')?.settings.overlayOpacity || 30) / 100})), url(${activeStorefront.theme.sections.find(s=>s.type==='hero')?.settings.imageUrl})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center'
                          }}
                          className="h-[260px] flex items-center px-8 text-white text-center justify-center"
                        >
                          <div className="max-w-xl space-y-3">
                            <h2 style={{ fontFamily: activeStorefront.theme.fontDisplay }} className="text-2xl md:text-3xl font-extrabold tracking-tight">
                              {activeStorefront.theme.sections.find(s=>s.type==='hero')?.settings.title}
                            </h2>
                            <p className="text-xs text-gray-200">
                              {activeStorefront.theme.sections.find(s=>s.type==='hero')?.settings.subtitle}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Catalog display */}
                      <div className="p-8 space-y-6">
                        <h3 style={{ fontFamily: activeStorefront.theme.fontDisplay }} className="text-center text-lg font-bold">Summer Catalog</h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {(products[activeStorefrontId] || []).map((p) => (
                            <div key={p.id} className="border border-gray-100 rounded-xl overflow-hidden shadow-2xs flex bg-white/50">
                              <img src={p.images[0]} className="w-1/3 object-cover h-32 animate-fade-in" referrerPolicy="no-referrer" />
                              <div className="p-4 flex-1 flex flex-col justify-between">
                                <div className="space-y-1">
                                  <h4 className="text-xs font-bold text-gray-800 line-clamp-1">{p.title}</h4>
                                  <p className="text-[10px] text-gray-400 line-clamp-2">{p.description}</p>
                                </div>
                                <div className="flex justify-between items-center mt-3">
                                  <span className="text-xs font-black text-indigo-600 font-mono">Rs. {p.price.toLocaleString()}</span>
                                  <button 
                                    onClick={() => {
                                      const existing = storefrontCart.find(item => item.product.id === p.id);
                                      if (existing) {
                                        setStorefrontCart(storefrontCart.map(item => item.product.id === p.id ? { ...item, qty: item.qty + 1 } : item));
                                      } else {
                                        setStorefrontCart([...storefrontCart, { product: p, qty: 1 }]);
                                      }
                                    }}
                                    style={{ backgroundColor: activeStorefront.theme.colors.primary, borderRadius: activeStorefront.theme.borderRadius }}
                                    className="px-3 py-1 text-[10px] font-bold text-white shadow-xs cursor-pointer hover:opacity-90"
                                  >
                                    Add To Cart
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Cash on Delivery checkout form */}
                      {storefrontCart.length > 0 && (() => {
                        const subtotalVal = storefrontCart.reduce((sum, item) => sum + (item.product.price * item.qty), 0);
                        const shippingRateVal = activeStorefront.defaultShippingRate !== undefined ? Number(activeStorefront.defaultShippingRate) : 250;
                        const thresholdVal = activeStorefront.freeShippingThreshold !== undefined ? Number(activeStorefront.freeShippingThreshold) : 3000;
                        const shippingChargesVal = subtotalVal >= thresholdVal ? 0 : shippingRateVal;
                        
                        const salesTaxPercentVal = activeStorefront.salesTaxPercent || 0;
                        const includeTaxInPriceVal = activeStorefront.includeTaxInPrice !== undefined ? activeStorefront.includeTaxInPrice : true;
                        const taxAmountVal = (!includeTaxInPriceVal && salesTaxPercentVal > 0) ? Math.round(subtotalVal * (salesTaxPercentVal / 100)) : 0;
                        
                        const totalAmountVal = subtotalVal + shippingChargesVal + taxAmountVal;

                        return (
                          <div className="p-8 border-t border-gray-150 bg-stone-50/50">
                            <div className="max-w-xl mx-auto space-y-6">
                              <div className="text-center">
                                <h3 className="text-base font-bold text-gray-900">Secure Cash On Delivery Checkout</h3>
                                <p className="text-xs text-gray-500 mt-1">Order now & pay cash to Leopards/PostEx rider upon delivery.</p>
                              </div>

                              {/* Live Order Summary Panel */}
                              <div className="bg-white border border-gray-150 rounded-xl p-4 space-y-3 shadow-3xs text-xs">
                                <span className="font-bold text-gray-800 uppercase font-mono tracking-wider text-[10px] block border-b border-gray-100 pb-2">📦 Selected items in Cart</span>
                                <div className="divide-y divide-gray-50 max-h-[140px] overflow-y-auto pr-1">
                                  {storefrontCart.map(item => (
                                    <div key={item.product.id} className="py-2 flex justify-between items-center text-[11px]">
                                      <div className="flex items-center gap-2 min-w-0">
                                        <img referrerPolicy="no-referrer" src={item.product.images[0]} alt="" className="w-8 h-8 rounded object-cover border border-gray-100" />
                                        <div className="min-w-0">
                                          <h5 className="font-semibold text-gray-800 truncate">{item.product.title}</h5>
                                          <p className="text-[10px] text-gray-400 font-mono">Qty: {item.qty} × Rs. {item.product.price.toLocaleString()}</p>
                                        </div>
                                      </div>
                                      <span className="font-mono font-bold text-gray-800">Rs. {(item.product.price * item.qty).toLocaleString()}</span>
                                    </div>
                                  ))}
                                </div>
                                
                                <div className="border-t border-dashed border-gray-150 pt-3 space-y-1.5 font-sans">
                                  <div className="flex justify-between text-gray-500 text-[11px]">
                                    <span>Subtotal:</span>
                                    <span className="font-mono font-semibold">Rs. {subtotalVal.toLocaleString()}</span>
                                  </div>
                                  <div className="flex justify-between items-center text-[11px]">
                                    <span className="text-gray-500">COD Shipping Charges:</span>
                                    {shippingChargesVal === 0 ? (
                                      <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded text-[9px] uppercase font-mono border border-emerald-200">Free Shipping</span>
                                    ) : (
                                      <span className="font-mono font-semibold text-gray-700">Rs. {shippingChargesVal.toLocaleString()}</span>
                                    )}
                                  </div>
                                  {salesTaxPercentVal > 0 && (
                                    <div className="flex justify-between text-gray-500 text-[11px]">
                                      <span>
                                        Sales Tax / GST ({salesTaxPercentVal}%):
                                        {includeTaxInPriceVal && <span className="text-[9px] text-gray-400 ml-1">(Inclusive)</span>}
                                      </span>
                                      <span className="font-mono font-semibold">
                                        {includeTaxInPriceVal ? `Rs. ${Math.round(subtotalVal * (salesTaxPercentVal / (100 + salesTaxPercentVal))).toLocaleString()}` : `Rs. ${taxAmountVal.toLocaleString()}`}
                                      </span>
                                    </div>
                                  )}
                                  <div className="flex justify-between font-black text-gray-900 border-t border-gray-150 pt-2 text-xs">
                                    <span>Total Cash to Pay on Delivery:</span>
                                    <span className="font-mono text-sm text-indigo-600">Rs. {totalAmountVal.toLocaleString()}</span>
                                  </div>
                                </div>
                              </div>

                              <form onSubmit={handleCheckoutSubmit} className="space-y-4 text-xs">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                  <div className={activeStorefront.reqPhone ? "sm:col-span-1" : "sm:col-span-2"}>
                                    <label className="block font-semibold text-gray-700 mb-1">Your Full Name</label>
                                    <input 
                                      type="text" required
                                      value={checkoutForm.name} 
                                      onChange={(e) => setCheckoutForm({ ...checkoutForm, name: e.target.value })}
                                      className="w-full px-3 py-2 border border-gray-200 bg-white rounded-lg focus:ring-1 focus:ring-indigo-500 focus:outline-hidden"
                                    />
                                  </div>
                                  <div className="sm:col-span-1">
                                    <label className="block font-semibold text-gray-700 mb-1">WhatsApp contact</label>
                                    <input 
                                      type="text" required
                                      value={checkoutForm.whatsapp} 
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        setCheckoutForm(prev => ({ 
                                          ...prev, 
                                          whatsapp: val, 
                                          phone: !activeStorefront.reqPhone ? val : prev.phone 
                                        }));
                                      }}
                                      className="w-full px-3 py-2 border border-gray-200 bg-white rounded-lg font-mono focus:ring-1 focus:ring-indigo-500 focus:outline-hidden"
                                      placeholder="03xxxxxxxxx"
                                    />
                                  </div>
                                  {activeStorefront.reqPhone && (
                                    <div className="sm:col-span-1">
                                      <label className="block font-semibold text-gray-700 mb-1">Contact Phone Call Number</label>
                                      <input 
                                        type="text" required
                                        value={checkoutForm.phone} 
                                        onChange={(e) => setCheckoutForm({ ...checkoutForm, phone: e.target.value })}
                                        className="w-full px-3 py-2 border border-emerald-300 bg-emerald-50/10 rounded-lg font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                                        placeholder="03xxxxxxxxx"
                                      />
                                    </div>
                                  )}
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <label className="block font-semibold text-gray-700 mb-1">Province</label>
                                    <select 
                                      value={checkoutForm.province} 
                                      onChange={(e) => setCheckoutForm({ ...checkoutForm, province: e.target.value })}
                                      className="w-full px-3 py-2 border border-gray-200 bg-white rounded-lg"
                                    >
                                      <option value="Punjab">Punjab</option>
                                      <option value="Sindh">Sindh</option>
                                      <option value="Khyber Pakhtunkhwa">Khyber Pakhtunkhwa</option>
                                      <option value="Balochistan">Balochistan</option>
                                      <option value="Federal Capital">Islamabad Capital Territory</option>
                                    </select>
                                  </div>
                                  <div>
                                    <label className="block font-semibold text-gray-700 mb-1">City</label>
                                    {activeStorefront.autoCompleteCities ? (
                                      <div className="relative">
                                        <select 
                                          value={checkoutForm.city} 
                                          onChange={(e) => setCheckoutForm({ ...checkoutForm, city: e.target.value, province: PAKISTAN_CITIES.find(c=>c.name===e.target.value)?.province || 'Punjab' })}
                                          className="w-full px-3 py-2 border border-emerald-500 bg-emerald-50/5 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                                        >
                                          {PAKISTAN_CITIES.map(c => (
                                            <option key={c.name} value={c.name}>📍 {c.name} (Verified Depot)</option>
                                          ))}
                                        </select>
                                      </div>
                                    ) : (
                                      <input 
                                        type="text" required
                                        value={checkoutForm.city} 
                                        onChange={(e) => setCheckoutForm({ ...checkoutForm, city: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-200 bg-white rounded-lg"
                                        placeholder="Enter city name"
                                      />
                                    )}
                                  </div>
                                </div>

                                <div className="grid grid-cols-3 gap-2">
                                  <div className="col-span-1">
                                    <label className="block font-semibold text-gray-700 mb-1">Area / Sector</label>
                                    <input 
                                      type="text" required
                                      value={checkoutForm.area} 
                                      onChange={(e) => setCheckoutForm({ ...checkoutForm, area: e.target.value })}
                                      className="w-full px-3 py-2 border border-gray-200 bg-white rounded-lg"
                                      placeholder="Gulberg, DHA"
                                    />
                                  </div>
                                  <div className={activeStorefront.reqPostal ? "col-span-1" : "col-span-2"}>
                                    <label className="block font-semibold text-gray-700 mb-1">Delivery Address</label>
                                    <input 
                                      type="text" required
                                      value={checkoutForm.address} 
                                      onChange={(e) => setCheckoutForm({ ...checkoutForm, address: e.target.value })}
                                      className="w-full px-3 py-2 border border-gray-200 bg-white rounded-lg"
                                      placeholder="House / Flat / Street details"
                                    />
                                  </div>
                                  {activeStorefront.reqPostal && (
                                    <div className="col-span-1">
                                      <label className="block font-semibold text-gray-700 mb-1">Postal Code</label>
                                      <input 
                                        type="text" required
                                        defaultValue="54000"
                                        className="w-full px-3 py-2 border border-emerald-300 bg-emerald-50/10 rounded-lg font-mono text-center"
                                        placeholder="Zip Code"
                                      />
                                    </div>
                                  )}
                                </div>

                                <div>
                                  <label className="block font-semibold text-gray-700 mb-1">Rider Delivery Notes (Optional)</label>
                                  <input 
                                    type="text" 
                                    value={checkoutForm.notes} 
                                    onChange={(e) => setCheckoutForm({ ...checkoutForm, notes: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-200 bg-white rounded-lg"
                                    placeholder="e.g. Ring neighbor bell if unreachable"
                                  />
                                </div>

                                {activeStorefront.checkoutNotice && (
                                  <div className="p-3 bg-indigo-50/50 rounded-lg text-[11px] text-indigo-800 leading-normal border border-indigo-100/50">
                                    <span className="font-bold block">Important Store Checkout Notice:</span>
                                    {activeStorefront.checkoutNotice}
                                  </div>
                                )}

                                <button
                                  type="submit"
                                  style={{ backgroundColor: activeStorefront.theme.colors.primary }}
                                  className="w-full py-3 text-white font-sans font-bold text-sm uppercase tracking-wider rounded-lg shadow-md cursor-pointer hover:opacity-90 transition-all text-center animate-fade-in"
                                >
                                  Place Order via Cash on Delivery
                                </button>
                              </form>
                            </div>
                          </div>
                        );
                      })()}

                      {/* Footer */}
                      <footer style={{ backgroundColor: activeStorefront.theme.colors.secondary, color: '#94a3b8' }} className="p-8 text-center text-xs mt-12 border-t border-slate-800">
                        <p>© 2026 {activeStorefront.name}. Powered seamlessly by BuyPak eCommerce.</p>
                      </footer>

                    </div>
                  ) : (
                    /* Success checkout view centered inside browser content */
                    <div className="p-12 flex justify-center items-center bg-stone-50 min-h-[500px]">
                      <div className="bg-white border border-gray-200 p-8 rounded-xl max-w-md w-full shadow-lg text-center space-y-4 animate-fade-in">
                        <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto animate-bounce" />
                        <div>
                          <h3 className="text-lg font-extrabold text-gray-900">Order Placed Successfully!</h3>
                          <p className="text-xs text-gray-500 mt-1">Thank you for shopping at {activeStorefront.name}!</p>
                        </div>

                        {lastPlacedOrder && (
                          <div className="p-4 bg-gray-50 rounded-lg border border-gray-100 text-xs text-left space-y-1.5 font-sans">
                            <div>Order ID: <span className="font-bold font-mono text-gray-900">{lastPlacedOrder.orderNumber}</span></div>
                            <div>Recipient: <span className="font-semibold">{lastPlacedOrder.customerName}</span></div>
                            <div>Total COD Amount: <span className="font-bold text-indigo-600 font-mono">Rs. {lastPlacedOrder.totalAmount.toLocaleString()}</span></div>
                            <div>WhatsApp: <span className="font-mono">+{lastPlacedOrder.customerWhatsapp}</span></div>
                          </div>
                        )}

                        <div className="p-3 bg-emerald-50 rounded-lg text-[11px] text-emerald-800 text-left space-y-1">
                          <span className="font-bold flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5" /> WhatsApp Bot Actioned:</span>
                          <p className="leading-relaxed font-sans">
                            Because you have the <strong>WhatsApp Confirmation Bot</strong> enabled, a live confirmation event block has been appended to the merchant's order logs. Toggle the <strong>Merchant Workspace</strong> persona to fulfill or verify this order!
                          </p>
                        </div>

                        <button
                          onClick={() => setIsCheckoutSubmitted(false)}
                          className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
                        >
                          Continue Shopping
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

            </div>

          </div>
        )}

      </main>

    </div>
  );
}
