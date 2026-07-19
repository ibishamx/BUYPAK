import React, { useState } from 'react';
import { MerchantStore, Product, Order, Customer, Expense } from '../types';
import { 
  Settings, Clipboard, CreditCard, Users, DollarSign, ShoppingCart, 
  UserPlus, Truck, Percent, MapPin, Globe, AppWindow, Layers, 
  ExternalLink, TrendingUp, Bell, Code, Languages, ShieldCheck, 
  FileText, Plus, Check, RefreshCw, AlertCircle, Trash2, Shield,
  Smartphone, MapPinIcon, MessageSquare, AlertTriangle, Play, HelpCircle
} from 'lucide-react';

interface StoreSettingsPanelProps {
  key?: string;
  store: MerchantStore;
  onUpdateStore: (updatedStore: MerchantStore) => void;
  products: Product[];
  orders: Order[];
  customers: Customer[];
  expenses: Expense[];
}

// Replicate the exact list from the image
type SettingSection = 
  | 'general' | 'plan' | 'billing' | 'users' | 'payments' | 'checkout'
  | 'accounts' | 'shipping' | 'taxes' | 'locations' | 'markets' | 'apps'
  | 'channels' | 'domains' | 'events' | 'notifications' | 'metafields'
  | 'languages' | 'privacy' | 'policies';

export default function StoreSettingsPanel({
  store,
  onUpdateStore,
  products,
  orders,
  customers,
  expenses
}: StoreSettingsPanelProps) {

  const [activeSection, setActiveSection] = useState<SettingSection>('general');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Trigger a success notification
  const notifySuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  // =========================================================================
  // DYNAMIC STATE FOR THE 20 SETTING SECTIONS (Pakistani-local defaults)
  // =========================================================================

  // 1. General Settings
  const [storeName, setStoreName] = useState(store.name);
  const [contactEmail, setContactEmail] = useState(store.contactEmail || 'contact@' + store.subdomain + '.pk');
  const [storePhone, setStorePhone] = useState(store.phone || '0300-1234567');
  const [storeCity, setStoreCity] = useState(store.city || 'Karachi Hub');
  const [storeProvince, setStoreProvince] = useState(store.province || 'Sindh');
  const [defaultCurrency, setDefaultCurrency] = useState('PKR');

  const handleSaveGeneral = () => {
    onUpdateStore({
      ...store,
      name: storeName,
      contactEmail: contactEmail,
      phone: storePhone,
      city: storeCity,
      province: storeProvince
    });
    notifySuccess('General store settings updated successfully!');
  };

  // 2. Plan Settings
  const [selectedPlan, setSelectedPlan] = useState<'basic' | 'pro' | 'enterprise'>(store.selectedPlan || 'pro');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const handleSavePlan = () => {
    onUpdateStore({
      ...store,
      selectedPlan
    });
    notifySuccess(`Subscription profile updated to ${selectedPlan.toUpperCase()} tier!`);
  };

  // 3. Billing Settings
  const [billingCardNumber, setBillingCardNumber] = useState(store.billingCardNumber || '•••• •••• •••• 9921');
  const [billingWalletNo, setBillingWalletNo] = useState(store.billingWalletNo || '0345-1234567');
  const [billingMethod, setBillingMethod] = useState<'card' | 'easypaisa' | 'jazzcash'>(store.billingMethod || 'easypaisa');
  const [recentInvoices, setRecentInvoices] = useState([
    { id: 'INV-2026-07', date: '2026-07-01', amount: 'Rs. 2,500', status: 'Paid', method: 'EasyPaisa Wallet' },
    { id: 'INV-2026-06', date: '2026-06-01', amount: 'Rs. 2,500', status: 'Paid', method: 'EasyPaisa Wallet' },
    { id: 'INV-2026-05', date: '2026-05-01', amount: 'Rs. 2,500', status: 'Paid', method: 'Visa Credit Card' }
  ]);

  const handleSaveBilling = () => {
    onUpdateStore({
      ...store,
      billingCardNumber,
      billingWalletNo,
      billingMethod
    });
    notifySuccess('Billing payment method updated and secured!');
  };

  // 4. Users & Staff Permissions
  const [staffList, setStaffList] = useState([
    { id: 's-1', name: 'Zainab Ahmed', email: 'zainab@buypak.pk', role: 'Support Agent', active: true, permissions: ['order_read', 'customer_read'] },
    { id: 's-2', name: 'Mian Amjad', email: 'amjad@outlet.pk', role: 'Warehouse Dispatcher', active: true, permissions: ['order_read', 'order_dispatch', 'inventory_write'] },
    { id: 's-3', name: 'Hamza Khan', email: 'hamza@buypak.pk', role: 'SEO Content Writer', active: false, permissions: ['catalog_write'] }
  ]);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('Support Agent');

  const handleAddStaff = () => {
    if (!newStaffName || !newStaffEmail) return;
    const ns = {
      id: 's-' + (staffList.length + 1),
      name: newStaffName,
      email: newStaffEmail,
      role: newStaffRole,
      active: true,
      permissions: ['order_read']
    };
    setStaffList([...staffList, ns]);
    setNewStaffName('');
    setNewStaffEmail('');
    notifySuccess(`Invited ${newStaffName} as staff member successfully!`);
  };

  // 5. Payments
  const [payEasyPaisaNo, setPayEasyPaisaNo] = useState(store.payEasyPaisaNo || '03451234567');
  const [payJazzCashNo, setPayJazzCashNo] = useState(store.payJazzCashNo || '03009876543');
  const [payCogsBank, setPayCogsBank] = useState(store.payCogsBank || 'Habib Bank Limited (HBL)');
  const [payCogsIBAN, setPayCogsIBAN] = useState(store.payCogsIBAN || 'PK21 HABB 0102 0304 0506 0708');

  const handleSavePayments = () => {
    onUpdateStore({
      ...store,
      payEasyPaisaNo,
      payJazzCashNo,
      payCogsBank,
      payCogsIBAN
    });
    notifySuccess('Customer payment checkout gateways saved successfully!');
  };

  // 6. Checkout Customizations
  const [reqPhone, setReqPhone] = useState(store.reqPhone !== undefined ? store.reqPhone : true);
  const [reqPostal, setReqPostal] = useState(store.reqPostal !== undefined ? store.reqPostal : false);
  const [checkoutNotice, setCheckoutNotice] = useState(store.checkoutNotice || 'Cash on Delivery (COD) is supported nationwide. Please double check your phone number for SMS OTP delivery confirmation.');
  const [autoCompleteCities, setAutoCompleteCities] = useState(store.autoCompleteCities !== undefined ? store.autoCompleteCities : true);

  const handleSaveCheckout = () => {
    onUpdateStore({
      ...store,
      reqPhone,
      reqPostal,
      checkoutNotice,
      autoCompleteCities
    });
    notifySuccess('Store checkout customization rules published!');
  };

  // 7. Customer Accounts
  const [reqLogin, setReqLogin] = useState(false);
  const [otpLoginEnabled, setOtpLoginEnabled] = useState(store.otpLoginEnabled !== undefined ? store.otpLoginEnabled : true);
  const [welcomeDiscountValue, setWelcomeDiscountValue] = useState(store.welcomeDiscountValue || 'Rs. 150');

  const handleSaveAccounts = () => {
    onUpdateStore({
      ...store,
      otpLoginEnabled,
      welcomeDiscountValue
    });
    notifySuccess('Customer authentication credentials set!');
  };

  // 8. Shipping & Delivery
  const [defaultShippingRate, setDefaultShippingRate] = useState(store.defaultShippingRate !== undefined ? store.defaultShippingRate : 150);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(store.freeShippingThreshold !== undefined ? store.freeShippingThreshold : 2500);
  const [selectedCourierPartner, setSelectedCourierPartner] = useState(store.selectedCourierPartner || 'PostEx');

  const handleSaveShipping = () => {
    onUpdateStore({
      ...store,
      defaultShippingRate,
      freeShippingThreshold,
      selectedCourierPartner
    });
    notifySuccess('Fulfillment dispatcher keys synchronized & Shipping profile published!');
  };

  // 9. Taxes and Duties (NTN / FBR / Sales Tax)
  const [merchantNTN, setMerchantNTN] = useState(store.merchantNTN || '9928173-8');
  const [salesTaxPercent, setSalesTaxPercent] = useState(store.salesTaxPercent !== undefined ? store.salesTaxPercent : 17);
  const [includeTaxInPrice, setIncludeTaxInPrice] = useState(store.includeTaxInPrice !== undefined ? store.includeTaxInPrice : true);

  const handleSaveTaxes = () => {
    onUpdateStore({
      ...store,
      merchantNTN,
      salesTaxPercent,
      includeTaxInPrice
    });
    notifySuccess('FBR NTN Tax calculations adjusted and published!');
  };

  // 10. Locations (Multi-warehouse)
  const [locations, setLocations] = useState([
    { id: 'loc-1', name: 'Karachi Hub Warehouse', address: 'Plot 43-C, Korangi Industrial Area, Karachi', type: 'Primary Fulfillment' },
    { id: 'loc-2', name: 'Lahore Hub Depot', address: 'Manga Mandi G.T Road, Lahore', type: 'Secondary Overflow' },
    { id: 'loc-3', name: 'Rawalpindi Dispatch Spot', address: 'Saddar commercial zone, Rawalpindi', type: 'Retail POS / Pickup' }
  ]);
  const [newLocName, setNewLocName] = useState('');
  const [newLocAddr, setNewLocAddr] = useState('');

  const handleAddLocation = () => {
    if (!newLocName || !newLocAddr) return;
    setLocations([...locations, { id: 'loc-' + (locations.length+1), name: newLocName, address: newLocAddr, type: 'Secondary Inventory Hub' }]);
    setNewLocName('');
    setNewLocAddr('');
    notifySuccess('Multi-warehouse inventory location added successfully!');
  };

  // 11. Markets
  const [allowGlobalShipping, setAllowGlobalShipping] = useState(false);
  const [usdExchangeRate, setUsdExchangeRate] = useState(278.50);

  // 12. Installed Apps List
  const [activeApps, setActiveApps] = useState([
    { id: 'a1', name: 'WhatsApp Floating Cart', enabled: true },
    { id: 'a2', name: 'PostEx Auto-Booker API', enabled: true },
    { id: 'a3', name: 'SMS OTP verification', enabled: false }
  ]);

  // 13. Sales Channels
  const [channels, setChannels] = useState([
    { id: 'c1', name: 'Online Storefront', active: true, reach: '100% Shoppers' },
    { id: 'c2', name: 'WhatsApp Catalog Native Shop', active: true, reach: 'Local 1-Click Order' },
    { id: 'c3', name: 'TikTok Short Video Catalog Feed', active: false, reach: 'Gen-Z Viral Reach' },
    { id: 'c4', name: 'Instagram & Facebook Shopping Catalog', active: false, reach: 'Social Commerce' }
  ]);

  // 14. Domains
  const [customDomain, setCustomDomain] = useState(store.customDomain || 'www.' + store.subdomain + '.pk');
  const [sslStatus, setSslStatus] = useState<'active' | 'pending' | 'none'>(store.sslStatus || 'active');

  const handleSaveDomain = () => {
    onUpdateStore({
      ...store,
      customDomain,
      sslStatus
    });
    notifySuccess('Custom domain record verified and Let\'s Encrypt SSL active!');
  };

  // 15. Customer Events & Pixels
  const [fbPixelId, setFbPixelId] = useState(store.metaPixelId || '1002938172651');
  const [tiktokPixelId, setTiktokPixelId] = useState(store.tiktokPixelId || '');
  const [ga4Id, setGa4Id] = useState(store.ga4Id || 'G-998231AA2');

  const handleSavePixels = () => {
    onUpdateStore({
      ...store,
      metaPixelId: fbPixelId,
      tiktokPixelId: tiktokPixelId,
      ga4Id
    });
    notifySuccess('Webstore event analytics pixels synchronized!');
  };

  // 16. Notifications (Automated SMS / WhatsApp Texts)
  const [dispatchSmsTemplate, setDispatchSmsTemplate] = useState(store.dispatchSmsTemplate || 'Your order {{order_number}} is dispatched via {{courier}}! Trace link: https://buypak.pk/t/{{tracking_number}}');

  const handleSaveNotifications = () => {
    onUpdateStore({
      ...store,
      dispatchSmsTemplate
    });
    notifySuccess('Order alerts SMS & WhatsApp templates saved!');
  };

  // 17. Metafields / Metaobjects
  const [metafields, setMetafields] = useState([
    { namespace: 'product', key: 'fabric_material', type: 'Single line text', description: 'Used to specify cotton, lawn, or khaddar' },
    { namespace: 'product', key: 'stitched_status', type: 'Single line text', description: 'Values: Stitched, Unstitched' },
    { namespace: 'order', key: 'cnic_reference', type: 'Number', description: 'Store visitor CNIC if buying above Rs. 100K' }
  ]);
  const [newMetaKey, setNewMetaKey] = useState('');
  const [newMetaType, setNewMetaType] = useState('Single line text');

  const handleAddMetafield = () => {
    if (!newMetaKey) return;
    setMetafields([...metafields, { namespace: 'product', key: newMetaKey, type: newMetaType, description: 'User customized Shopify metafield' }]);
    setNewMetaKey('');
    notifySuccess('Custom metafield key added!');
  };

  // 18. Languages
  const [defaultLang, setDefaultLang] = useState<'en' | 'ur'>('en');
  const [translateCheckout, setTranslateCheckout] = useState(true);

  // 19. Customer Privacy
  const [cookieConsentActive, setCookieConsentActive] = useState(true);
  const [pakConsumerProtection, setPakConsumerProtection] = useState(true);

  // 20. Policies
  const [refundPolicy, setRefundPolicy] = useState('Our return policy lasts 7 days. If 7 days have passed since your Cash on Delivery (COD) order delivery, we cannot offer a refund or size exchange. Only unwashed & unstitched fabrics are eligible for exchanges.');
  const [termsOfService, setTermsOfService] = useState('By visiting our site and purchasing something from us, you engage in our "Service" and agree to be bound by the terms and conditions outlined here.');

  const handleSavePolicies = () => {
    notifySuccess('Store refund & legal policies have been synchronized successfully!');
  };


  // =========================================================================
  // RENDER INTERACTION AREA
  // =========================================================================

  return (
    <div className="bg-white rounded-xl border border-gray-150 shadow-xs overflow-hidden font-sans" id="store-settings-control-panel">
      
      {/* Settings Top Indicator */}
      <div className="bg-indigo-900 px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center text-white gap-3 border-b border-indigo-950">
        <div>
          <h2 className="text-sm font-black flex items-center gap-1.5 uppercase tracking-wider">
            <Settings className="w-4.5 h-4.5 text-indigo-400" />
            Shopify Localized settings engine — {store.name}
          </h2>
          <p className="text-[11px] text-indigo-200 mt-0.5">Adjust permissions, local payments, warehouse locations, FBR tax setups, and delivery partners.</p>
        </div>

        {successMsg && (
          <div className="px-3 py-1 bg-emerald-500 text-white rounded-lg text-[10px] font-bold flex items-center gap-1.5 animate-bounce">
            <Check className="w-3.5 h-3.5" />
            {successMsg}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 min-h-[600px]">
        
        {/* Left Settings List (replicates screenshot exactly) */}
        <div className="md:col-span-3 border-r border-gray-100 bg-slate-50/50 p-2 space-y-0.5 max-h-[650px] overflow-y-auto">
          {[
            { id: 'general', label: 'General', icon: <Settings className="w-4 h-4" /> },
            { id: 'plan', label: 'Plan', icon: <Clipboard className="w-4 h-4" /> },
            { id: 'billing', label: 'Billing', icon: <CreditCard className="w-4 h-4" /> },
            { id: 'users', label: 'Users', icon: <Users className="w-4 h-4" /> },
            { id: 'payments', label: 'Payments', icon: <DollarSign className="w-4 h-4" /> },
            { id: 'checkout', label: 'Checkout', icon: <ShoppingCart className="w-4 h-4" /> },
            { id: 'accounts', label: 'Customer accounts', icon: <UserPlus className="w-4 h-4" /> },
            { id: 'shipping', label: 'Shipping and delivery', icon: <Truck className="w-4 h-4" /> },
            { id: 'taxes', label: 'Taxes and duties', icon: <Percent className="w-4 h-4" /> },
            { id: 'locations', label: 'Locations', icon: <MapPin className="w-4 h-4" /> },
            { id: 'markets', label: 'Markets', icon: <Globe className="w-4 h-4" /> },
            { id: 'apps', label: 'Apps', icon: <AppWindow className="w-4 h-4" /> },
            { id: 'channels', label: 'Sales channels', icon: <Layers className="w-4 h-4" /> },
            { id: 'domains', label: 'Domains', icon: <ExternalLink className="w-4 h-4" /> },
            { id: 'events', label: 'Customer events', icon: <TrendingUp className="w-4 h-4" /> },
            { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
            { id: 'metafields', label: 'Metafields & metaobjects', icon: <Code className="w-4 h-4" /> },
            { id: 'languages', label: 'Languages', icon: <Languages className="w-4 h-4" /> },
            { id: 'privacy', label: 'Customer privacy', icon: <ShieldCheck className="w-4 h-4" /> },
            { id: 'policies', label: 'Policies', icon: <FileText className="w-4 h-4" /> }
          ].map(sec => (
            <button
              key={sec.id}
              onClick={() => setActiveSection(sec.id as SettingSection)}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold text-left transition-all border cursor-pointer ${
                activeSection === sec.id
                  ? 'bg-white border-indigo-200 text-indigo-700 font-bold shadow-3xs'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-white/70'
              }`}
            >
              <span className={activeSection === sec.id ? 'text-indigo-600' : 'text-gray-400'}>
                {sec.icon}
              </span>
              <span>{sec.label}</span>
            </button>
          ))}
        </div>

        {/* Right Settings Detail Content Area */}
        <div className="md:col-span-9 p-6 bg-white max-h-[650px] overflow-y-auto">
          
          {/* 1. GENERAL */}
          {activeSection === 'general' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b pb-3">
                <h3 className="text-sm font-black text-gray-800">General Information</h3>
                <p className="text-xs text-gray-500">Update company title, communication email contact, and legal Pakistani address.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Official Store Name</label>
                  <input
                    type="text"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Fulfillment Subdomain</label>
                  <input
                    type="text"
                    disabled
                    value={store.subdomain + '.buypak.pk'}
                    className="w-full px-3 py-2 border rounded-lg bg-gray-50 font-mono text-gray-400 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Contact Email Address</label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Store Helpline Phone Number</label>
                  <input
                    type="text"
                    value={storePhone}
                    onChange={(e) => setStorePhone(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Warehouse City</label>
                  <select
                    value={storeCity}
                    onChange={(e) => setStoreCity(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:border-indigo-500 focus:outline-hidden bg-white"
                  >
                    <option value="Karachi Hub">Karachi Hub</option>
                    <option value="Lahore Hub">Lahore Hub</option>
                    <option value="Rawalpindi Hub">Rawalpindi Hub</option>
                    <option value="Faisalabad Hub">Faisalabad Hub</option>
                    <option value="Multan Hub">Multan Hub</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Billing Currency</label>
                  <select
                    value={defaultCurrency}
                    onChange={(e) => setDefaultCurrency(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg bg-gray-50 cursor-not-allowed text-gray-500 font-mono"
                    disabled
                  >
                    <option value="PKR">PKR (Pakistani Rupee)</option>
                    <option value="USD">USD (US Dollar)</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t">
                <button
                  onClick={handleSaveGeneral}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-all cursor-pointer"
                >
                  Save Store Details
                </button>
              </div>
            </div>
          )}

          {/* 2. PLAN */}
          {activeSection === 'plan' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b pb-3">
                <h3 className="text-sm font-black text-gray-800">Merchant Platform Plan</h3>
                <p className="text-xs text-gray-500">Pick a scaling tier for your retail operations with full access to courier plug-ins.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { id: 'basic', title: 'BuyPak Lite', price: 'Rs. 999 / mo', desc: 'Ideal for home-based boutiques starting COD sales.' },
                  { id: 'pro', title: 'Professional Core', price: 'Rs. 2,500 / mo', desc: 'Includes full multi-warehouse dispatch & PostEx automation.' },
                  { id: 'enterprise', title: 'Enterprise Pack', price: 'Rs. 9,999 / mo', desc: 'Custom domain SSL, unlimited staff, & direct FBR NTN reporting.' }
                ].map(p => (
                  <div
                    key={p.id}
                    onClick={() => setSelectedPlan(p.id as any)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      selectedPlan === p.id
                        ? 'border-indigo-600 bg-indigo-50/20'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <h4 className="text-xs font-black text-gray-900">{p.title}</h4>
                    <span className="text-xs font-bold text-indigo-600 block mt-1 font-mono">{p.price}</span>
                    <p className="text-[11px] text-gray-500 leading-normal mt-2">{p.desc}</p>
                    {selectedPlan === p.id && (
                      <span className="inline-block mt-3 bg-indigo-100 text-indigo-700 font-bold font-mono text-[9px] uppercase px-1.5 py-0.5 rounded">
                        Active Tier
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div className="bg-slate-50 p-4 rounded-xl text-xs space-y-1.5 text-gray-600 leading-normal">
                <p className="font-bold text-gray-800 flex items-center gap-1">
                  <Shield className="w-4 h-4 text-indigo-600" />
                  Pakistani Local Merchant Protection
                </p>
                <p>Plan prices are converted to local PKR. No complex foreign credit cards needed; we settle directly via monthly EasyPaisa or JazzCash invoice receipts.</p>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleSavePlan}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg cursor-pointer"
                >
                  Confirm Subscription Tier
                </button>
              </div>
            </div>
          )}

          {/* 3. BILLING */}
          {activeSection === 'billing' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b pb-3">
                <h3 className="text-sm font-black text-gray-800">Billing & Payment Methods</h3>
                <p className="text-xs text-gray-500">Manage your payment methods used for your BuyPak subscription plans.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                <div className="border border-gray-200 p-4 rounded-xl space-y-3 bg-slate-50/40">
                  <span className="font-bold text-gray-800 block">Linked Wallet Setup</span>
                  <div>
                    <label className="block text-gray-500 mb-1">EasyPaisa Wallet Registered Number</label>
                    <input
                      type="text"
                      value={billingWalletNo}
                      onChange={(e) => setBillingWalletNo(e.target.value)}
                      className="w-full px-2.5 py-1.5 border rounded-lg font-mono bg-white"
                    />
                  </div>
                </div>

                <div className="border border-gray-200 p-4 rounded-xl space-y-3 bg-slate-50/40">
                  <span className="font-bold text-gray-800 block">International Credit Card</span>
                  <div>
                    <label className="block text-gray-500 mb-1">Visa / MasterCard (masked)</label>
                    <input
                      type="text"
                      value={billingCardNumber}
                      onChange={(e) => setBillingCardNumber(e.target.value)}
                      className="w-full px-2.5 py-1.5 border rounded-lg font-mono bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Invoice History */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-gray-700">Past Billing History</h4>
                <div className="border border-gray-100 rounded-xl overflow-hidden">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 border-b">
                      <tr>
                        <th className="p-3 text-gray-500">Invoice ID</th>
                        <th className="p-3 text-gray-500">Date</th>
                        <th className="p-3 text-gray-500">Amount Paid</th>
                        <th className="p-3 text-gray-500">Channel</th>
                        <th className="p-3 text-gray-500">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y font-mono">
                      {recentInvoices.map(inv => (
                        <tr key={inv.id}>
                          <td className="p-3 font-bold text-gray-800">{inv.id}</td>
                          <td className="p-3 text-gray-400">{inv.date}</td>
                          <td className="p-3 font-black text-indigo-700">{inv.amount}</td>
                          <td className="p-3 font-sans text-gray-600">{inv.method}</td>
                          <td className="p-3">
                            <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-bold text-[10px]">
                              {inv.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="pt-2 border-t">
                <button
                  onClick={handleSaveBilling}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg cursor-pointer"
                >
                  Save Billing Details
                </button>
              </div>
            </div>
          )}

          {/* 4. USERS */}
          {activeSection === 'users' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b pb-3">
                <h3 className="text-sm font-black text-gray-800">Staff Accounts & Permissions</h3>
                <p className="text-xs text-gray-500">Control who can access your warehouse stock and billing registers.</p>
              </div>

              <div className="space-y-3">
                {staffList.map(st => (
                  <div key={st.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-xl bg-slate-50/50 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-800">{st.name}</span>
                        <span className="bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded font-bold font-mono text-[9px]">
                          {st.role}
                        </span>
                      </div>
                      <p className="text-gray-400 font-mono">{st.email}</p>
                    </div>

                    <div className="flex gap-2 items-center mt-2 sm:mt-0">
                      <span className="text-[11px] text-gray-500 font-mono">
                        Permissions: <code className="bg-white px-1 border rounded">{st.permissions.join(', ')}</code>
                      </span>
                      <button
                        onClick={() => {
                          setStaffList(staffList.map(item => item.id === st.id ? { ...item, active: !item.active } : item));
                        }}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                          st.active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {st.active ? 'Active' : 'Suspended'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Staff form */}
              <div className="border p-4 rounded-xl space-y-3 text-xs bg-indigo-50/10 border-indigo-100/50">
                <span className="font-bold text-gray-800 block">Invite Staff Member</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={newStaffName}
                    onChange={(e) => setNewStaffName(e.target.value)}
                    className="px-2.5 py-1.5 border rounded-lg bg-white"
                  />
                  <input
                    type="email"
                    placeholder="Staff Email"
                    value={newStaffEmail}
                    onChange={(e) => setNewStaffEmail(e.target.value)}
                    className="px-2.5 py-1.5 border rounded-lg bg-white font-mono"
                  />
                  <select
                    value={newStaffRole}
                    onChange={(e) => setNewStaffRole(e.target.value)}
                    className="px-2.5 py-1.5 border rounded-lg bg-white font-sans"
                  >
                    <option value="Support Agent">Support Agent</option>
                    <option value="Warehouse Dispatcher">Warehouse Dispatcher</option>
                    <option value="SEO Content Writer">SEO Content Writer</option>
                  </select>
                </div>
                <button
                  onClick={handleAddStaff}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold"
                >
                  Send Access Invitation
                </button>
              </div>
            </div>
          )}

          {/* 5. PAYMENTS */}
          {activeSection === 'payments' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b pb-3">
                <h3 className="text-sm font-black text-gray-800">Payment Gateways Settings</h3>
                <p className="text-xs text-gray-500">Configure public payment channels integrated in your checkout pages.</p>
              </div>

              <div className="space-y-4 text-xs font-sans">
                <div className="border border-gray-150 p-4 rounded-xl bg-slate-50/30 space-y-3">
                  <span className="font-bold text-gray-800 block">EasyPaisa Wallet Credentials</span>
                  <input
                    type="text"
                    value={payEasyPaisaNo}
                    onChange={(e) => setPayEasyPaisaNo(e.target.value)}
                    className="px-3 py-1.5 border rounded bg-white w-full max-w-sm font-mono"
                  />
                </div>

                <div className="border border-gray-150 p-4 rounded-xl bg-slate-50/30 space-y-3">
                  <span className="font-bold text-gray-800 block">JazzCash Merchant Code</span>
                  <input
                    type="text"
                    value={payJazzCashNo}
                    onChange={(e) => setPayJazzCashNo(e.target.value)}
                    className="px-3 py-1.5 border rounded bg-white w-full max-w-sm font-mono"
                  />
                </div>

                <div className="border border-gray-150 p-4 rounded-xl bg-slate-50/30 space-y-3">
                  <span className="font-bold text-gray-800 block">Direct Bank Transfer Instruction</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={payCogsBank}
                      onChange={(e) => setPayCogsBank(e.target.value)}
                      className="px-3 py-1.5 border rounded bg-white"
                      placeholder="Bank Title"
                    />
                    <input
                      type="text"
                      value={payCogsIBAN}
                      onChange={(e) => setPayCogsIBAN(e.target.value)}
                      className="px-3 py-1.5 border rounded bg-white font-mono"
                      placeholder="PK21 HABB..."
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleSavePayments}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg cursor-pointer"
                >
                  Save Gateway Details
                </button>
              </div>
            </div>
          )}

          {/* 6. CHECKOUT */}
          {activeSection === 'checkout' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b pb-3">
                <h3 className="text-sm font-black text-gray-800">Checkout Customizations</h3>
                <p className="text-xs text-gray-500">Determine form rules shoppers follow during site checkout.</p>
              </div>

              <div className="space-y-3 text-xs text-gray-700 font-sans">
                <div className="flex items-center justify-between p-3 border rounded-xl bg-slate-50/50">
                  <div className="space-y-0.5">
                    <span className="font-bold text-gray-800 block">Require Customer Phone Number</span>
                    <p className="text-gray-400">Essential in Pakistan to coordinate COD deliveries via courier riders.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={reqPhone}
                    onChange={(e) => setReqPhone(e.target.checked)}
                    className="w-4 h-4 accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-3 border rounded-xl bg-slate-50/50">
                  <div className="space-y-0.5">
                    <span className="font-bold text-gray-800 block">Require Postal/Zip Code</span>
                    <p className="text-gray-400">Can be disabled for simplified Pakistani city selection checkouts.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={reqPostal}
                    onChange={(e) => setReqPostal(e.target.checked)}
                    className="w-4 h-4 accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-3 border rounded-xl bg-slate-50/50">
                  <div className="space-y-0.5">
                    <span className="font-bold text-gray-800 block">Interactive Auto-Complete Cities list</span>
                    <p className="text-gray-400">Renders auto-select list for Karachi, Lahore, Islamabad, etc. to prevent typos.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoCompleteCities}
                    onChange={(e) => setAutoCompleteCities(e.target.checked)}
                    className="w-4 h-4 accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5 pt-2">
                  <label className="font-bold text-gray-800 block">Checkout Custom Message Notice</label>
                  <textarea
                    rows={3}
                    value={checkoutNotice}
                    onChange={(e) => setCheckoutNotice(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleSaveCheckout}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg cursor-pointer"
                >
                  Publish Checkout Settings
                </button>
              </div>
            </div>
          )}

          {/* 7. CUSTOMER ACCOUNTS */}
          {activeSection === 'accounts' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b pb-3">
                <h3 className="text-sm font-black text-gray-800">Customer Accounts Setup</h3>
                <p className="text-xs text-gray-500">Configure how buyers authenticate and view order history timeline.</p>
              </div>

              <div className="space-y-3 text-xs text-gray-700 font-sans">
                <div className="flex items-center justify-between p-3 border rounded-xl bg-slate-50/50">
                  <div className="space-y-0.5">
                    <span className="font-bold text-gray-800 block">Require Login to Purchase</span>
                    <p className="text-gray-400">If checked, shoppers must log in before adding items to checkout.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={reqLogin}
                    onChange={(e) => setReqLogin(e.target.checked)}
                    className="w-4 h-4 accent-indigo-600"
                  />
                </div>

                <div className="flex items-center justify-between p-3 border rounded-xl bg-slate-50/50">
                  <div className="space-y-0.5">
                    <span className="font-bold text-gray-800 block">Allow OTP Login via Local SMS Gateways</span>
                    <p className="text-gray-400">Highly recommended in Pakistan. Eliminates passwords with instant pin codes.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={otpLoginEnabled}
                    onChange={(e) => setOtpLoginEnabled(e.target.checked)}
                    className="w-4 h-4 accent-indigo-600"
                  />
                </div>

                <div className="space-y-1 pt-2">
                  <label className="font-bold text-gray-800 block">Welcome Loyalty Credit / Coupon Value</label>
                  <input
                    type="text"
                    value={welcomeDiscountValue}
                    onChange={(e) => setWelcomeDiscountValue(e.target.value)}
                    className="w-full max-w-sm px-3 py-1.5 border rounded-lg focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleSaveAccounts}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg cursor-pointer"
                >
                  Save Accounts Policies
                </button>
              </div>
            </div>
          )}

          {/* 8. SHIPPING AND DELIVERY */}
          {activeSection === 'shipping' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b pb-3">
                <h3 className="text-sm font-black text-gray-800">Shipping Rates & Dispatchers</h3>
                <p className="text-xs text-gray-500">Coordinate regional delivery tariffs and choose fallback couriers.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Standard National Shipping Cost (Rs.)</label>
                  <input
                    type="number"
                    value={defaultShippingRate}
                    onChange={(e) => setDefaultShippingRate(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-bold mb-1">Free Shipping Threshold Target (Rs.)</label>
                  <input
                    type="number"
                    value={freeShippingThreshold}
                    onChange={(e) => setFreeShippingThreshold(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-gray-700 font-bold mb-1">Preferred Dispatch Api Integration API</label>
                  <select
                    value={selectedCourierPartner}
                    onChange={(e) => setSelectedCourierPartner(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg bg-white"
                  >
                    <option value="PostEx">PostEx API Auto Booker Portal</option>
                    <option value="Leopard">Leopards Cargo Portal Courier</option>
                    <option value="TCS">TCS Cash On Delivery Network</option>
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleSaveShipping}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg cursor-pointer"
                >
                  Publish Shipping Profile
                </button>
              </div>
            </div>
          )}

          {/* 9. TAXES AND DUTIES */}
          {activeSection === 'taxes' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b pb-3">
                <h3 className="text-sm font-black text-gray-800">Taxes, NTN & Federal Board of Revenue (FBR)</h3>
                <p className="text-xs text-gray-500">Configure regulatory tax filings, sales tax values and invoice printing NTN details.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Merchant Registered NTN Number</label>
                  <input
                    type="text"
                    value={merchantNTN}
                    onChange={(e) => setMerchantNTN(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-bold mb-1">FBR General Sales Tax (GST) Rate %</label>
                  <input
                    type="number"
                    value={salesTaxPercent}
                    onChange={(e) => setSalesTaxPercent(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg font-mono"
                  />
                </div>

                <div className="sm:col-span-2 flex items-center justify-between p-3 border rounded-xl bg-slate-50/50">
                  <div className="space-y-0.5">
                    <span className="font-bold text-gray-800 block">Include Sales Tax in Catalog Display Prices</span>
                    <p className="text-gray-400">Highly recommended to avoid customer checkout friction during local sales.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={includeTaxInPrice}
                    onChange={(e) => setIncludeTaxInPrice(e.target.checked)}
                    className="w-4 h-4 accent-indigo-600"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleSaveTaxes}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg cursor-pointer"
                >
                  Publish Tax Ledger settings
                </button>
              </div>
            </div>
          )}

          {/* 10. LOCATIONS */}
          {activeSection === 'locations' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b pb-3">
                <h3 className="text-sm font-black text-gray-800">Multi-warehouse Location Hubs</h3>
                <p className="text-xs text-gray-500">Track and prioritize stock from multiple locations across Pakistan.</p>
              </div>

              <div className="space-y-3">
                {locations.map(loc => (
                  <div key={loc.id} className="flex justify-between items-center p-3.5 border rounded-xl text-xs font-sans bg-slate-50/50">
                    <div className="space-y-1">
                      <span className="font-bold text-gray-800 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                        {loc.name}
                      </span>
                      <p className="text-gray-400 font-mono text-[11px]">{loc.address}</p>
                    </div>
                    <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded font-mono font-bold text-[10px]">
                      {loc.type}
                    </span>
                  </div>
                ))}
              </div>

              {/* Add warehouse */}
              <div className="border p-4 rounded-xl space-y-3 text-xs bg-indigo-50/10">
                <span className="font-bold text-gray-800 block">Configure New Depot / Outlet Store</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Depot Name (e.g., Faisalabad Hub Outlet)"
                    value={newLocName}
                    onChange={(e) => setNewLocName(e.target.value)}
                    className="px-2.5 py-1.5 border rounded-lg bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Physical Postal Address"
                    value={newLocAddr}
                    onChange={(e) => setNewLocAddr(e.target.value)}
                    className="px-2.5 py-1.5 border rounded-lg bg-white"
                  />
                </div>
                <button
                  onClick={handleAddLocation}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold"
                >
                  Activate Warehouse Location
                </button>
              </div>
            </div>
          )}

          {/* 11. MARKETS */}
          {activeSection === 'markets' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b pb-3">
                <h3 className="text-sm font-black text-gray-800">Markets & International Sales</h3>
                <p className="text-xs text-gray-500">Configure regional domains, exchange rates and allow overseas checkouts.</p>
              </div>

              <div className="space-y-3 text-xs font-sans">
                <div className="flex items-center justify-between p-3 border rounded-xl bg-slate-50/50">
                  <div className="space-y-0.5">
                    <span className="font-bold text-gray-800 block">Enable International Shopping Cart Checkouts</span>
                    <p className="text-gray-400">If enabled, international shipping rules apply & currency converts to USD.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={allowGlobalShipping}
                    onChange={(e) => setAllowGlobalShipping(e.target.checked)}
                    className="w-4 h-4 accent-indigo-600"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-bold mb-1">Fallback USD exchange rate (PKR)</label>
                  <input
                    type="number"
                    value={usdExchangeRate}
                    onChange={(e) => setUsdExchangeRate(Number(e.target.value))}
                    className="w-48 px-3 py-1.5 border rounded font-mono font-bold"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => notifySuccess('Exchange rate currency converters locked!')}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg cursor-pointer"
                >
                  Save Markets Rules
                </button>
              </div>
            </div>
          )}

          {/* 12. APPS */}
          {activeSection === 'apps' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b pb-3">
                <h3 className="text-sm font-black text-gray-800">Plugin Store Permissions</h3>
                <p className="text-xs text-gray-500">Enable or disable third-party integrated application access scripts.</p>
              </div>

              <div className="space-y-3 text-xs font-sans">
                {activeApps.map(app => (
                  <div key={app.id} className="flex justify-between items-center p-3 border rounded-xl bg-slate-50/50">
                    <span className="font-bold text-gray-800">{app.name}</span>
                    <button
                      onClick={() => {
                        setActiveApps(activeApps.map(a => a.id === app.id ? { ...a, enabled: !a.enabled } : a));
                      }}
                      className={`px-3 py-1 rounded text-[10px] font-bold font-mono uppercase border cursor-pointer ${
                        app.enabled
                          ? 'bg-indigo-650 text-indigo-700 border-indigo-200 bg-indigo-50'
                          : 'bg-white text-gray-400 border-gray-200'
                      }`}
                    >
                      {app.enabled ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 13. CHANNELS */}
          {activeSection === 'channels' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b pb-3">
                <h3 className="text-sm font-black text-gray-800">Sales Channels Sync</h3>
                <p className="text-xs text-gray-500">Connect catalogs dynamically across TikTok, Instagram, and local WhatsApp shops.</p>
              </div>

              <div className="space-y-3 font-sans text-xs">
                {channels.map(ch => (
                  <div key={ch.id} className="flex justify-between items-center p-3.5 border rounded-xl bg-slate-50/50">
                    <div className="space-y-0.5">
                      <span className="font-bold text-gray-800 block">{ch.name}</span>
                      <p className="text-gray-400 font-mono text-[10px]">Audience reach: {ch.reach}</p>
                    </div>

                    <button
                      onClick={() => {
                        setChannels(channels.map(item => item.id === ch.id ? { ...item, active: !item.active } : item));
                      }}
                      className={`px-3 py-1 rounded text-[10px] font-bold font-mono uppercase border cursor-pointer ${
                        ch.active
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white text-gray-400 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      {ch.active ? 'Connected' : 'Setup Sync'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 14. DOMAINS */}
          {activeSection === 'domains' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b pb-3">
                <h3 className="text-sm font-black text-gray-800">Custom Brand Domain & SSL</h3>
                <p className="text-xs text-gray-500">Redirect shoppers from your-brand.buypak.pk to your-brand.pk with active SSL certificates.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Primary Custom Domain Name</label>
                  <input
                    type="text"
                    value={customDomain}
                    onChange={(e) => setCustomDomain(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-bold mb-1">SSL Certificate Status</label>
                  <div className="px-3 py-2 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-lg font-bold flex items-center gap-1.5">
                    <Check className="w-4 h-4" />
                    Let's Encrypt SHA-256 SSL Active
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleSaveDomain}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg cursor-pointer"
                >
                  Verify DNS Mapping (CName/A Record)
                </button>
              </div>
            </div>
          )}

          {/* 15. EVENTS */}
          {activeSection === 'events' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b pb-3">
                <h3 className="text-sm font-black text-gray-800">Customer Events & Ad Pixels</h3>
                <p className="text-xs text-gray-500">Track purchase conversions dynamically on Facebook, TikTok and Google Analytics.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Meta/Facebook Pixel ID</label>
                  <input
                    type="text"
                    placeholder="Enter Meta Pixel ID..."
                    value={fbPixelId}
                    onChange={(e) => setFbPixelId(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg font-mono"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-bold mb-1">TikTok Business Pixel ID</label>
                  <input
                    type="text"
                    placeholder="TikTok Pixel Code..."
                    value={tiktokPixelId}
                    onChange={(e) => setTiktokPixelId(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-gray-700 font-bold mb-1">Google Analytics 4 Tracking Code (GA4)</label>
                  <input
                    type="text"
                    value={ga4Id}
                    onChange={(e) => setGa4Id(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleSavePixels}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg cursor-pointer"
                >
                  Save Pixel Identifiers
                </button>
              </div>
            </div>
          )}

          {/* 16. NOTIFICATIONS */}
          {activeSection === 'notifications' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b pb-3">
                <h3 className="text-sm font-black text-gray-800">Automated SMS & Alerts templates</h3>
                <p className="text-xs text-gray-500">Customize automated message texts delivered when courier packages are dispatched.</p>
              </div>

              <div className="space-y-3 font-sans text-xs">
                <label className="font-bold text-gray-800 block">Outbound SMS Shipment text layout</label>
                <textarea
                  rows={4}
                  value={dispatchSmsTemplate}
                  onChange={(e) => setDispatchSmsTemplate(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:border-indigo-500 focus:outline-hidden font-mono text-[11px]"
                />
                <span className="text-[10px] text-gray-400 block">Available tags: <code className="bg-gray-100 px-1 rounded">{"{{order_number}}"}</code>, <code className="bg-gray-100 px-1 rounded">{"{{courier}}"}</code>, <code className="bg-gray-100 px-1 rounded">{"{{tracking_number}}"}</code></span>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleSaveNotifications}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg cursor-pointer"
                >
                  Publish Alerts Configurations
                </button>
              </div>
            </div>
          )}

          {/* 17. METAFIELDS */}
          {activeSection === 'metafields' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b pb-3">
                <h3 className="text-sm font-black text-gray-800">Metafields & Custom Attributes</h3>
                <p className="text-xs text-gray-500">Define localized custom fields on product pages (e.g., Stitching type, Fabric type).</p>
              </div>

              <div className="space-y-3">
                {metafields.map(m => (
                  <div key={m.key} className="flex justify-between items-center p-3 border rounded-xl text-xs font-sans bg-slate-50/50">
                    <div className="space-y-1">
                      <span className="font-bold text-gray-800 font-mono text-[11px] block">{m.namespace}.{m.key}</span>
                      <p className="text-gray-400 text-[10px]">{m.description}</p>
                    </div>
                    <span className="bg-slate-200 text-slate-800 px-2 py-0.5 rounded font-mono font-bold text-[9px] uppercase">
                      {m.type}
                    </span>
                  </div>
                ))}
              </div>

              {/* Add Metafield */}
              <div className="border p-4 rounded-xl space-y-3 text-xs bg-indigo-50/10">
                <span className="font-bold text-gray-800 block">Add Custom Metafield Schema</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Key (e.g., washing_instruction)"
                    value={newMetaKey}
                    onChange={(e) => setNewMetaKey(e.target.value)}
                    className="px-2.5 py-1.5 border rounded-lg bg-white font-mono"
                  />
                  <select
                    value={newMetaType}
                    onChange={(e) => setNewMetaType(e.target.value)}
                    className="px-2.5 py-1.5 border rounded-lg bg-white"
                  >
                    <option value="Single line text">Single line text</option>
                    <option value="Multi-line text">Multi-line text</option>
                    <option value="Number">Number Integer</option>
                  </select>
                </div>
                <button
                  onClick={handleAddMetafield}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold"
                >
                  Create Metafield Key
                </button>
              </div>
            </div>
          )}

          {/* 18. LANGUAGES */}
          {activeSection === 'languages' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b pb-3">
                <h3 className="text-sm font-black text-gray-800">Languages & Urdu Translations</h3>
                <p className="text-xs text-gray-500">Provide native Urdu language storefront translation toggle for local buyers.</p>
              </div>

              <div className="space-y-3 text-xs font-sans">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Primary Display Language</label>
                  <select
                    value={defaultLang}
                    onChange={(e) => setDefaultLang(e.target.value as any)}
                    className="w-48 px-3 py-1.5 border rounded bg-white"
                  >
                    <option value="en">English (default)</option>
                    <option value="ur">اردو (Urdu localized)</option>
                  </select>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-xl bg-slate-50/50">
                  <div className="space-y-0.5">
                    <span className="font-bold text-gray-800 block">Auto-translate Checkout Page Labels to Urdu</span>
                    <p className="text-gray-400">Renders inputs like "Shipping Address" to "ڈیلیوری کا پتہ" to improve conversion rate.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={translateCheckout}
                    onChange={(e) => setTranslateCheckout(e.target.checked)}
                    className="w-4 h-4 accent-indigo-600"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => notifySuccess('Language translation dictionary updated!')}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg cursor-pointer"
                >
                  Confirm Language Profile
                </button>
              </div>
            </div>
          )}

          {/* 19. CUSTOMER PRIVACY */}
          {activeSection === 'privacy' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b pb-3">
                <h3 className="text-sm font-black text-gray-800">Customer Privacy & Security</h3>
                <p className="text-xs text-gray-500">Adhere to local consumer protection acts and general privacy cookie standards.</p>
              </div>

              <div className="space-y-3 text-xs font-sans">
                <div className="flex items-center justify-between p-3 border rounded-xl bg-slate-50/50">
                  <div className="space-y-0.5">
                    <span className="font-bold text-gray-800 block">Show Cookie Consent Opt-in banner</span>
                    <p className="text-gray-400">Informs buyers about browser tracking pixels for ethical shopping analytics.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={cookieConsentActive}
                    onChange={(e) => setCookieConsentActive(e.target.checked)}
                    className="w-4 h-4 accent-indigo-600"
                  />
                </div>

                <div className="flex items-center justify-between p-3 border rounded-xl bg-slate-50/50">
                  <div className="space-y-0.5">
                    <span className="font-bold text-gray-800 block">Enforce Punjab/Sindh Consumer Protection Act</span>
                    <p className="text-gray-400">Forces explicit checkmarks affirming buyer returns rights before checkout completion.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={pakConsumerProtection}
                    onChange={(e) => setPakConsumerProtection(e.target.checked)}
                    className="w-4 h-4 accent-indigo-600"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => notifySuccess('Privacy & local compliance regulations updated!')}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg cursor-pointer"
                >
                  Save Privacy Guidelines
                </button>
              </div>
            </div>
          )}

          {/* 20. POLICIES */}
          {activeSection === 'policies' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b pb-3">
                <h3 className="text-sm font-black text-gray-800">Legal Store Policies</h3>
                <p className="text-xs text-gray-500">Create, edit and display policies for product refunds, shipping times, and client terms.</p>
              </div>

              <div className="space-y-4 text-xs font-sans text-gray-700">
                <div className="space-y-1.5">
                  <span className="font-bold text-gray-800 block">COD Refund & Fabric Exchange Policy</span>
                  <textarea
                    rows={4}
                    value={refundPolicy}
                    onChange={(e) => setRefundPolicy(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:border-indigo-500 focus:outline-hidden text-[11px]"
                  />
                </div>

                <div className="space-y-1.5 font-sans">
                  <span className="font-bold text-gray-800 block">Terms of Service</span>
                  <textarea
                    rows={4}
                    value={termsOfService}
                    onChange={(e) => setTermsOfService(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:border-indigo-500 focus:outline-hidden text-[11px]"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleSavePolicies}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg cursor-pointer"
                >
                  Save Legal Policies
                </button>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
