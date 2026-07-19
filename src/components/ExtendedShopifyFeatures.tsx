import React, { useState, useMemo } from 'react';
import { Product, Order, Customer, Expense, MerchantStore } from '../types';
import { 
  CreditCard, Truck, Users, Sparkles, Code, AppWindow, ShieldCheck, 
  MapPin, Settings, DollarSign, Smartphone, Database, Check, 
  AlertCircle, ChevronRight, Play, RefreshCw, Barcode, Printer, 
  Trash2, ShoppingCart, UserPlus, Phone, MessageSquare, Clipboard,
  TrendingUp, Percent, ArrowUpRight, ArrowDownRight, Tag, Globe, HelpCircle,
  FileText, Plus, Shield, CheckCircle2, AlertTriangle, Layers, BookOpen, ExternalLink, RefreshCwIcon
} from 'lucide-react';

interface ExtendedFeaturesProps {
  store: MerchantStore;
  products: Product[];
  orders: Order[];
  customers: Customer[];
  expenses: Expense[];
  onUpdateProducts: (prods: Product[]) => void;
  onUpdateOrders: (ords: Order[]) => void;
  onUpdateCustomers: (custs: Customer[]) => void;
  onUpdateExpenses: (exps: Expense[]) => void;
  activeFeatureTab: 'pos' | 'shipping' | 'payments' | 'crm' | 'multivendor' | 'finance' | 'apps_themes';
}

export default function ExtendedShopifyFeatures({
  store,
  products,
  orders,
  customers,
  expenses,
  onUpdateProducts,
  onUpdateOrders,
  onUpdateCustomers,
  onUpdateExpenses,
  activeFeatureTab
}: ExtendedFeaturesProps) {

  // ==========================================
  // STATE DEFINITIONS
  // ==========================================

  // 1. POS Terminal States
  const [posCart, setPosCart] = useState<{ product: Product; qty: number }[]>([]);
  const [posSearch, setPosSearch] = useState('');
  const [posCategory, setPosCategory] = useState<string>('All');
  const [posCustomerName, setPosCustomerName] = useState('');
  const [posCustomerPhone, setPosCustomerPhone] = useState('');
  const [posDiscountCode, setPosDiscountCode] = useState('');
  const [posDiscountApplied, setPosDiscountApplied] = useState(0); // value in Rs
  const [posCashReceived, setPosCashReceived] = useState<string>('');
  const [completedPOSReceipt, setCompletedPOSReceipt] = useState<any | null>(null);

  // 2. Shipping Configuration States
  const [couriers, setCouriers] = useState([
    { name: 'PostEx Courier', active: true, desc: 'Dynamic COD fulfillment & instant payouts' },
    { name: 'Leopard Courier', active: true, desc: 'Nationwide premium COD parcels deliveries' },
    { name: 'TCS Express', active: false, desc: 'Rapid red-box delivery networks' },
    { name: 'M&P Logistics', active: false, desc: 'Affordable commercial deliveries' },
    { name: 'Trax Logistics', active: false, desc: 'Excellent remote area coverage' },
    { name: 'Call Courier', active: false, desc: 'Fast cash remittance' },
    { name: 'BlueEX', active: false, desc: 'E-commerce shipping pioneer' },
    { name: 'Rider Courier', active: false, desc: 'Instant tech-enabled last mile' },
    { name: 'Daewoo Express', active: false, desc: 'Inter-city terminal shipping' },
    { name: 'Ship Anywhere API', active: false, desc: 'Unified multi-courier aggregator integration' }
  ]);
  const [shippingRates, setShippingRates] = useState([
    { city: 'Karachi Hub', standardWeight: 'Up to 1KG', rate: 200 },
    { city: 'Lahore Hub', standardWeight: 'Up to 1KG', rate: 150 },
    { city: 'Islamabad / Rawalpindi', standardWeight: 'Up to 1KG', rate: 180 },
    { city: 'Peshawar Hub', standardWeight: 'Up to 1KG', rate: 250 },
    { city: 'Faisalabad / Multan', standardWeight: 'Up to 1KG', rate: 220 },
    { city: 'Rest of Pakistan (Remote)', standardWeight: 'Up to 1KG', rate: 280 }
  ]);
  const [simulatingTracking, setSimulatingTracking] = useState(false);
  const [trackingSimulationLog, setTrackingSimulationLog] = useState<string[]>([
    'PostEx API: Received booking data for LC9928173',
    'PostEx Hub Lahore: Parcel sorted & bagged',
    'Rider dispatched: Rawalpindi Hub dispatch outbound'
  ]);

  // 3. Payment Gateways Configurations
  const [gateways, setGateways] = useState([
    { id: 'cod', name: 'Cash On Delivery (COD)', active: true, desc: '95% of orders in Pakistan. No extra keys required.', fields: ['Fulfillment instructions'] },
    { id: 'easypaisa', name: 'EasyPaisa Merchant', active: false, desc: 'Instant direct wallet transfer. Sandbox verified.', fields: ['Easypaisa Wallet Mobile Number', 'Merchant API ID Key'] },
    { id: 'jazzcash', name: 'JazzCash Wallet Checkout', active: false, desc: 'Direct secure wallet payment APIs integration.', fields: ['JazzCash Merchant Account ID', 'Hash Seed Key'] },
    { id: 'bank_transfer', name: 'Manual Bank Transfer Verification', active: false, desc: 'Provide IBAN & bank instructions to shoppers.', fields: ['Bank Name', 'Account Title Name', 'IBAN String'] },
    { id: 'stripe', name: 'Stripe Global Card Payments', active: false, desc: 'Accept credit & debit cards from overseas consumers.', fields: ['Publishable Client API Key', 'Stripe Secret Token'] }
  ]);
  const [gatewayFormValues, setGatewayFormValues] = useState<Record<string, string>>({
    'easypaisa_Easypaisa Wallet Mobile Number': '03451234567',
    'bank_transfer_Bank Name': 'Habib Bank Limited (HBL)',
    'bank_transfer_Account Title Name': 'BuyPak Retailers Ltd',
    'bank_transfer_IBAN String': 'PK52 HABB 0001 2345 6789 0123'
  });
  const [pendingVerifications, setPendingVerifications] = useState([
    { id: 'pv-1', orderNo: 'BP-1004', amount: 4800, customer: 'Adeel Chaudhry', bank: 'EasyPaisa Transfer', utr: 'UTR998231221', date: '2026-07-19' },
    { id: 'pv-2', orderNo: 'BP-1008', amount: 11200, customer: 'Maryam Bibi', bank: 'Alfalah App Transfer', utr: 'BAF-LC-88329', date: '2026-07-18' }
  ]);

  // 4. CRM & Customer Leads Workspace
  const [supportTickets, setSupportTickets] = useState([
    { id: 't-101', subject: 'Size exchange request (Large to Medium)', status: 'Open', priority: 'High', customer: 'Ayesha Khan', phone: '03009988221', date: '2026-07-19' },
    { id: 't-102', subject: 'Delay in Leopards Faisalabad Hub delivery', status: 'In-Progress', priority: 'Medium', customer: 'Imran Shah', phone: '03218877665', date: '2026-07-18' },
    { id: 't-103', subject: 'Wrong SKU delivered in Eid Kurta order', status: 'Open', priority: 'High', customer: 'Zainab Jameel', phone: '03335554443', date: '2026-07-19' },
    { id: 't-104', subject: 'Address change query before dispatch', status: 'Solved', priority: 'Low', customer: 'Bilal Ahmed', phone: '03456677881', date: '2026-07-17' }
  ]);
  const [newTicketSubject, setNewTicketSubject] = useState('');
  const [newTicketCustomer, setNewTicketCustomer] = useState('');
  const [newTicketPhone, setNewTicketPhone] = useState('');
  const [whatsappTemplate, setWhatsappTemplate] = useState(
    'Assalamu Alaikum {{customer_name}},\n\nYour order #{{order_number}} from ' + store.name + ' has been confirmed successfully!\n\n📦 Total Cash to Pay: Rs. {{total_amount}}\n🚚 Shipped via: {{courier_name}}\n📌 Track link: https://buypak.pk/t/{{tracking_number}}\n\nThank you for shopping local!'
  );
  const [whatsappPreviewResult, setWhatsappPreviewResult] = useState('');

  // 5. Multi-Vendor Marketplace Center
  const [subVendors, setSubVendors] = useState([
    { id: 'v-1', company: 'Khaadi Authorized Outlet', representative: 'Shabbir Shah', email: 'shabbir@khaadi-reseller.pk', commission: 12, balance: 34500, orders: 18 },
    { id: 'v-2', company: 'Lawn Depot Faisalabad', representative: 'Mian Bashir', email: 'bashir@lawnfaisalabad.com', commission: 10, balance: 52100, orders: 24 },
    { id: 'v-3', company: 'Sana Safinaz Reseller Multan', representative: 'Fiza Batool', email: 'fiza@ssmultan.com', commission: 15, balance: 18400, orders: 8 }
  ]);
  const [newVendorName, setNewVendorName] = useState('');
  const [newVendorRep, setNewVendorRep] = useState('');
  const [newVendorComm, setNewVendorComm] = useState(10);
  const [newVendorEmail, setNewVendorEmail] = useState('');

  // 6. Finance & TAX Ledger States
  const [xmlExportedText, setXmlExportedText] = useState<string | null>(null);

  // 7. App & Themes Marketplace
  const [installedApps, setInstalledApps] = useState<string[]>(['seo_optimizer']);
  const [activeThemeId, setActiveThemeId] = useState<string>('theme_indigo');

  const appsList = [
    { id: 'seo_optimizer', name: 'BuyPak SEO & XML Optimizer', desc: 'Instantly generate XML sitemaps, robots.txt & JSON-LD schemas.', cost: 'Free Plan', developer: 'BuyPak Core' },
    { id: 'whatsapp_popup', name: 'WhatsApp Floating Ordering Pop-up', desc: 'Allow visitors to purchase instantly via WhatsApp 1-click.', cost: 'Rs. 499 / mo', developer: 'Digitify Labs' },
    { id: 'abandoned_cart_sms', name: 'Auto Abandoned Cart SMS Recovery', desc: 'Triggers SMS via local gateways (Teleport/Nexmo) for unpaid carts.', cost: 'Rs. 850 / mo', developer: 'Pakistan SMS API' },
    { id: 'bulk_excel_importer', name: 'Bulk Product Excel Importer', desc: 'Map Excel or CSV file columns to import 10,000+ SKUs in minutes.', cost: 'Free Plan', developer: 'BuyPak Core' }
  ];

  const themesList = [
    { id: 'theme_indigo', name: 'Default Clean Utility Theme', desc: 'Optimized for local lightning-fast loading speeds even on 3G cellular.', status: 'Active' },
    { id: 'theme_serif', name: 'Elegance Playfair Serif Theme', desc: 'Gorgeous display typography matching premium local couture & bridal wear houses.', status: 'Install Layout' },
    { id: 'theme_dark', name: 'Cosmic Glow Dark Theme', desc: 'A stunning modern dark background optimized for premium Pakistani electronic gadgets.', status: 'Install Layout' }
  ];

  // ==========================================
  // HANDLERS & COMPUTATIONS
  // ==========================================

  // Categories list for POS
  const categoriesList = useMemo(() => {
    const list = new Set<string>();
    products.forEach(p => {
      if (p.category) list.add(p.category);
    });
    return ['All', ...Array.from(list)];
  }, [products]);

  // Filter products for POS
  const posFilteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchSearch = p.title.toLowerCase().includes(posSearch.toLowerCase()) || p.sku.toLowerCase().includes(posSearch.toLowerCase());
      const matchCategory = posCategory === 'All' || p.category === posCategory;
      return matchSearch && matchCategory && p.status === 'published';
    });
  }, [products, posSearch, posCategory]);

  // POS Add to Cart
  const handlePOSAddToCart = (product: Product) => {
    const existing = posCart.find(item => item.product.id === product.id);
    if (existing) {
      if (existing.qty < product.availableStock) {
        setPosCart(posCart.map(item => item.product.id === product.id ? { ...item, qty: item.qty + 1 } : item));
      }
    } else {
      if (product.availableStock > 0) {
        setPosCart([...posCart, { product, qty: 1 }]);
      }
    }
  };

  // POS Remove Cart Item
  const handlePOSRemoveItem = (prodId: string) => {
    setPosCart(posCart.filter(item => item.product.id !== prodId));
  };

  // POS Update Cart Qty
  const handlePOSUpdateQty = (prodId: string, q: number) => {
    const target = posCart.find(item => item.product.id === prodId);
    if (!target) return;
    if (q <= 0) {
      handlePOSRemoveItem(prodId);
    } else if (q <= target.product.availableStock) {
      setPosCart(posCart.map(item => item.product.id === prodId ? { ...item, qty: q } : item));
    }
  };

  // POS Calculations
  const posSubtotal = useMemo(() => {
    return posCart.reduce((sum, item) => sum + (item.product.price * item.qty), 0);
  }, [posCart]);

  // Apply POS promo code
  const handleApplyPOSDiscount = () => {
    if (posDiscountCode.toUpperCase() === 'EID2026') {
      const discounted = Math.round(posSubtotal * 0.1);
      setPosDiscountApplied(discounted);
    } else if (posDiscountCode.toUpperCase() === 'COD100') {
      setPosDiscountApplied(100);
    } else {
      setPosDiscountApplied(0);
    }
  };

  const posTotal = useMemo(() => {
    const calculated = posSubtotal - posDiscountApplied;
    return calculated < 0 ? 0 : calculated;
  }, [posSubtotal, posDiscountApplied]);

  const posChangeReturn = useMemo(() => {
    const cashNum = Number(posCashReceived);
    if (isNaN(cashNum) || cashNum < posTotal) return 0;
    return cashNum - posTotal;
  }, [posCashReceived, posTotal]);

  // Complete POS sale checkout
  const handlePOSCheckout = () => {
    if (posCart.length === 0) return;
    
    const customerName = posCustomerName || 'Walk-in Retail Customer';
    const customerPhone = posCustomerPhone || '03000000000';
    const finalOrderNumber = 'BP-POS-' + Math.floor(1000 + Math.random() * 9000);
    
    // 1. Deduct actual product stocks
    const updatedProducts = products.map(p => {
      const cartItem = posCart.find(item => item.product.id === p.id);
      if (cartItem) {
        return {
          ...p,
          stock: p.stock - cartItem.qty,
          availableStock: p.availableStock - cartItem.qty,
          salesCount: p.salesCount + cartItem.qty
        };
      }
      return p;
    });
    
    // 2. Generate clean order items list
    const orderItems = posCart.map(item => ({
      productId: item.product.id,
      productTitle: item.product.title,
      quantity: item.qty,
      price: item.product.price,
      costPerItem: item.product.costPerItem,
      image: item.product.images[0]
    }));

    // 3. Create a new completed Order object
    const newOrder: Order = {
      id: 'ord-pos-' + Math.random().toString(36).substr(2, 9),
      orderNumber: finalOrderNumber,
      date: new Date().toISOString(),
      customerId: 'cust-pos-walkin',
      customerName,
      customerPhone,
      customerWhatsapp: customerPhone,
      province: 'Punjab',
      city: 'Lahore Hub',
      area: 'POS Retail Spot',
      address: 'Shop Spot Counter Checkout',
      items: orderItems,
      subtotal: posSubtotal,
      shippingCharges: 0,
      discountAmount: posDiscountApplied,
      totalAmount: posTotal,
      status: 'completed',
      confirmationStatus: 'confirmed',
      courier: {
        name: 'None',
        status: 'delivered'
      },
      timeline: [
        {
          id: 'pos-tl-1',
          status: 'completed',
          date: new Date().toISOString(),
          notes: 'Walk-in retail order billed at physical POS cash register.',
          operator: 'Fulfillment Terminal Cashier'
        }
      ]
    };

    // 4. Update parent states
    onUpdateProducts(updatedProducts);
    onUpdateOrders([newOrder, ...orders]);

    // Save for receipt screen
    setCompletedPOSReceipt({
      orderNumber: finalOrderNumber,
      date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString(),
      items: posCart,
      subtotal: posSubtotal,
      discount: posDiscountApplied,
      total: posTotal,
      cashReceived: Number(posCashReceived) || posTotal,
      changeReturn: posChangeReturn,
      customerName,
      customerPhone
    });

    // Clear register cart
    setPosCart([]);
    setPosCustomerName('');
    setPosCustomerPhone('');
    setPosDiscountCode('');
    setPosDiscountApplied(0);
    setPosCashReceived('');
  };

  // Toggle courier service
  const handleToggleCourier = (idx: number) => {
    const updated = [...couriers];
    updated[idx].active = !updated[idx].active;
    setCouriers(updated);
  };

  // Update shipping rates in table
  const handleUpdateRate = (idx: number, newRate: number) => {
    const updated = [...shippingRates];
    updated[idx].rate = newRate;
    setShippingRates(updated);
  };

  // Simulate courier delivery tracking updates
  const handleSimulateTracking = () => {
    setSimulatingTracking(true);
    setTimeout(() => {
      setTrackingSimulationLog(prev => [
        `PostEx Dispatch [${new Date().toLocaleTimeString()}]: Dispatched out for delivery to Customer address.`,
        `Rider Phone call logged: Verified available cash amount Rs. 3,500.`,
        ...prev
      ]);
      setSimulatingTracking(false);
    }, 1500);
  };

  // Toggle payment gateways
  const handleToggleGateway = (id: string) => {
    setGateways(gateways.map(g => g.id === id ? { ...g, active: !g.active } : g));
  };

  // Verify custom manual bank transfers
  const handleVerifyBankPayment = (id: string, orderNo: string, amount: number) => {
    // Confirm target order is marked as confirmed/paid
    const updatedOrders = orders.map(o => {
      if (o.orderNumber === orderNo) {
        return {
          ...o,
          status: 'confirmed' as const,
          timeline: [
            ...o.timeline,
            {
              id: 'pay-ver-' + Math.random(),
              status: 'confirmed',
              date: new Date().toISOString(),
              notes: `Manual bank payment of Rs. ${amount.toLocaleString()} verified successfully by merchant administrator.`,
              operator: 'Merchant Ledger Auditor'
            }
          ]
        };
      }
      return o;
    });
    onUpdateOrders(updatedOrders);
    setPendingVerifications(pendingVerifications.filter(pv => pv.id !== id));
  };

  // WhatsApp Alert customizer template builder
  const handleSimulateWhatsAppPreview = () => {
    let preview = whatsappTemplate
      .replace('{{customer_name}}', 'Haris Mehmood')
      .replace('{{order_number}}', 'BP-9921')
      .replace('{{total_amount}}', '3,450')
      .replace('{{courier_name}}', 'PostEx COD Express')
      .replace('{{tracking_number}}', 'PX88721092');
    setWhatsappPreviewResult(preview);
  };

  // Add Support Ticket
  const handleAddSupportTicket = () => {
    if (!newTicketSubject || !newTicketCustomer) return;
    const tick = {
      id: 't-' + Math.floor(105 + Math.random() * 900),
      subject: newTicketSubject,
      status: 'Open',
      priority: 'Medium',
      customer: newTicketCustomer,
      phone: newTicketPhone || '03001234567',
      date: new Date().toISOString().split('T')[0]
    };
    setSupportTickets([tick, ...supportTickets]);
    setNewTicketSubject('');
    setNewTicketCustomer('');
    setNewTicketPhone('');
  };

  // Resolve Support Ticket
  const handleResolveTicket = (id: string) => {
    setSupportTickets(supportTickets.map(t => t.id === id ? { ...t, status: 'Solved' } : t));
  };

  // Add Multi-vendor Reseller
  const handleAddVendor = () => {
    if (!newVendorName || !newVendorRep) return;
    const vend = {
      id: 'v-' + (subVendors.length + 1),
      company: newVendorName,
      representative: newVendorRep,
      email: newVendorEmail || `${newVendorRep.toLowerCase().replace(' ', '')}@outlet.pk`,
      commission: Number(newVendorComm),
      balance: 0,
      orders: 0
    };
    setSubVendors([...subVendors, vend]);
    setNewVendorName('');
    setNewVendorRep('');
    setNewVendorComm(10);
    setNewVendorEmail('');
  };

  // Settle Sub-vendor payouts
  const handlePayoutVendor = (id: string, name: string, payoutAmount: number) => {
    if (payoutAmount <= 0) return;
    
    // Reduce balance
    setSubVendors(subVendors.map(v => v.id === id ? { ...v, balance: 0 } : v));

    // Register operational outflow expense automatically
    const payoutExpense: Expense = {
      id: 'exp-pv-' + Math.random().toString(36).substr(2, 9),
      category: 'Salaries',
      amount: payoutAmount,
      date: new Date().toISOString().split('T')[0],
      description: `Marketplace Vendor Payout: ${name} settled ledger.`
    };
    onUpdateExpenses([...expenses, payoutExpense]);
  };

  // XML FBR File Generator
  const handleGenerateFbrXml = () => {
    const rawSales = orders.filter(o => o.status === 'completed' || o.status === 'delivered').reduce((s,o)=>s+o.totalAmount, 0);
    const taxPaid = Math.round(rawSales * 0.17);
    const xml = `<?xml version="1.0" encoding="utf-8"?>
<FbrInvoiceDeclaration>
  <MerchantId>${store.id}</MerchantId>
  <StoreSubdomain>${store.subdomain}</StoreSubdomain>
  <FbrReportingPeriod>July 2026</FbrReportingPeriod>
  <TotalSalesRevenuePKR>${rawSales}</TotalSalesRevenuePKR>
  <FederalSalesTaxRate>17%</FederalSalesTaxRate>
  <AssessedFbrTaxPKR>${taxPaid}</AssessedFbrTaxPKR>
  <ValidationStatus>Verified_Fbr_Sandbox</ValidationStatus>
</FbrInvoiceDeclaration>`;
    setXmlExportedText(xml);
  };

  // 1-Click Install Apps
  const handleInstallApp = (id: string) => {
    if (installedApps.includes(id)) {
      setInstalledApps(installedApps.filter(appId => appId !== id));
    } else {
      setInstalledApps([...installedApps, id]);
    }
  };

  // Compute actual Profit & Loss statement
  const pnlReport = useMemo(() => {
    const sales = orders
      .filter(o => o.status !== 'cancelled' && o.status !== 'returned')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    const cogs = orders
      .filter(o => o.status !== 'cancelled' && o.status !== 'returned')
      .reduce((sum, o) => {
        return sum + o.items.reduce((s, item) => s + (item.costPerItem * item.quantity), 0);
      }, 0);

    const operatingExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const taxAssessed = Math.round(sales * 0.17);
    const rtoCourierPenalties = orders.filter(o => o.status === 'returned').length * 250; // flat 250 Rs courier RTO cost in Pak
    const grossProfit = sales - cogs;
    const actualNetProfit = grossProfit - operatingExpenses - rtoCourierPenalties;

    return {
      sales,
      cogs,
      grossProfit,
      operatingExpenses,
      rtoCourierPenalties,
      taxAssessed,
      actualNetProfit
    };
  }, [orders, expenses]);


  return (
    <div id="extended-features-root" className="space-y-6">

      {/* ================================================================= */}
      {/* 1. INTERACTIVE POS TERMINAL */}
      {/* ================================================================= */}
      {activeFeatureTab === 'pos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="feature-pos-terminal">
          
          {/* Left Column: Product Grid */}
          <div className="lg:col-span-7 bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-4">
            
            <div className="flex flex-col sm:flex-row gap-3 justify-between sm:items-center">
              <div>
                <h3 className="text-base font-bold text-gray-900 flex items-center gap-1.5">
                  <Barcode className="w-5 h-5 text-indigo-600" />
                  POS Retail Billing Counter
                </h3>
                <p className="text-xs text-gray-400">Process offline walk-in sales & instantly deduct catalog stock.</p>
              </div>

              <div className="flex gap-2 max-w-xs w-full">
                <input
                  type="text"
                  placeholder="Search products / SKUs..."
                  value={posSearch}
                  onChange={(e) => setPosSearch(e.target.value)}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs"
                />
              </div>
            </div>

            {/* Category tabs */}
            <div className="flex gap-1 overflow-x-auto pb-1.5 border-b border-gray-100">
              {categoriesList.map(cat => (
                <button
                  key={cat}
                  onClick={() => setPosCategory(cat)}
                  className={`px-3 py-1 text-[10px] font-bold font-mono uppercase rounded-lg border transition-all shrink-0 cursor-pointer ${
                    posCategory === cat
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-gray-50 text-gray-500 border-gray-100 hover:bg-gray-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Product items list */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[480px] overflow-y-auto pr-1">
              {posFilteredProducts.length === 0 ? (
                <div className="col-span-full py-12 text-center text-xs text-gray-400">No active products found.</div>
              ) : (
                posFilteredProducts.map(p => (
                  <div 
                    key={p.id}
                    onClick={() => handlePOSAddToCart(p)}
                    className="group border border-gray-100 rounded-xl p-2.5 hover:border-indigo-200 hover:shadow-2xs transition-all cursor-pointer bg-slate-50/50 flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="w-full aspect-square bg-white rounded-lg overflow-hidden border border-gray-100/50">
                        <img 
                          referrerPolicy="no-referrer"
                          src={p.images[0]} 
                          alt={p.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-all"
                        />
                      </div>
                      <h4 className="text-xs font-bold text-gray-800 line-clamp-1 group-hover:text-indigo-600">{p.title}</h4>
                      <p className="text-[9px] text-gray-400 font-mono">SKU: {p.sku}</p>
                    </div>

                    <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-gray-100/30">
                      <span className="text-[11px] font-bold text-indigo-600 font-mono">Rs. {p.price.toLocaleString()}</span>
                      <span className={`text-[9px] font-bold px-1 py-0.5 rounded ${
                        p.availableStock > 5 ? 'bg-indigo-50 text-indigo-700' : 'bg-red-50 text-red-600'
                      }`}>
                        {p.availableStock} Left
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right Column: Register Summary */}
          <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-gray-100 shadow-3xs flex flex-col justify-between min-h-[550px]">
            <div className="space-y-4">
              <div className="pb-3 border-b border-gray-100 flex justify-between items-center">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 font-mono flex items-center gap-1">
                  <ShoppingCart className="w-4 h-4 text-indigo-600" />
                  Cart Register ({posCart.reduce((s,i)=>s+i.qty, 0)})
                </h4>
                <button 
                  onClick={() => setPosCart([])}
                  className="text-[10px] font-bold text-red-500 hover:underline cursor-pointer"
                >
                  Clear Cart
                </button>
              </div>

              {/* Cart List */}
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {posCart.length === 0 ? (
                  <div className="py-8 text-center text-xs text-gray-400 font-sans">
                    Register is empty. Click on items on the left to bill.
                  </div>
                ) : (
                  posCart.map(item => (
                    <div key={item.product.id} className="flex gap-3 bg-gray-50 p-2 rounded-lg border border-gray-100 items-center justify-between text-xs">
                      <div className="flex gap-2 items-center min-w-0">
                        <img referrerPolicy="no-referrer" src={item.product.images[0]} alt="" className="w-8 h-8 rounded object-cover border" />
                        <div className="min-w-0">
                          <h5 className="font-bold text-gray-800 truncate">{item.product.title}</h5>
                          <span className="text-[10px] text-gray-400 font-mono">Rs. {item.product.price.toLocaleString()}</span>
                        </div>
                      </div>

                      {/* Qty controls */}
                      <div className="flex items-center gap-2">
                        <div className="flex items-center border rounded bg-white font-semibold">
                          <button 
                            onClick={() => handlePOSUpdateQty(item.product.id, item.qty - 1)}
                            className="px-2 py-0.5 text-gray-500 hover:bg-gray-100"
                          >
                            -
                          </button>
                          <span className="px-2 py-0.5 text-[11px] font-mono">{item.qty}</span>
                          <button 
                            onClick={() => handlePOSUpdateQty(item.product.id, item.qty + 1)}
                            className="px-2 py-0.5 text-gray-500 hover:bg-gray-100"
                          >
                            +
                          </button>
                        </div>
                        <button 
                          onClick={() => handlePOSRemoveItem(item.product.id)}
                          className="text-gray-400 hover:text-red-500 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Walk-in Customer Info */}
              <div className="border-t border-gray-100 pt-3 space-y-2 text-xs">
                <span className="font-semibold text-gray-600 block">Customer Profiles Setup</span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Full Name (optional)"
                    value={posCustomerName}
                    onChange={(e) => setPosCustomerName(e.target.value)}
                    className="px-2.5 py-1.5 border rounded-lg bg-gray-50/50"
                  />
                  <input
                    type="text"
                    placeholder="WhatsApp No. (03xxxxxxxxx)"
                    value={posCustomerPhone}
                    onChange={(e) => setPosCustomerPhone(e.target.value)}
                    className="px-2.5 py-1.5 border rounded-lg bg-gray-50/50 font-mono"
                  />
                </div>
              </div>

              {/* Discount / Coupon Codes */}
              <div className="flex gap-2 text-xs">
                <input
                  type="text"
                  placeholder="Promo (EID2026 for 10% off)"
                  value={posDiscountCode}
                  onChange={(e) => setPosDiscountCode(e.target.value)}
                  className="flex-1 px-2.5 py-1.5 border rounded-lg bg-gray-50/50 uppercase font-mono"
                />
                <button
                  onClick={handleApplyPOSDiscount}
                  className="px-3 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-lg font-bold hover:bg-indigo-100 transition-all cursor-pointer"
                >
                  Apply
                </button>
              </div>
            </div>

            {/* Calculations & Checkout action */}
            <div className="border-t border-gray-100 pt-4 space-y-3 mt-6">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal Amount:</span>
                  <span className="font-mono font-semibold">Rs. {posSubtotal.toLocaleString()}</span>
                </div>
                {posDiscountApplied > 0 && (
                  <div className="flex justify-between text-indigo-600 font-semibold">
                    <span>Discount code applied:</span>
                    <span className="font-mono">- Rs. {posDiscountApplied.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-black text-gray-900 border-t border-dashed border-gray-100 pt-2">
                  <span>Total Amount Due:</span>
                  <span className="font-mono text-base text-indigo-600">Rs. {posTotal.toLocaleString()}</span>
                </div>
              </div>

              {/* Cash Return calculator */}
              <div className="grid grid-cols-2 gap-2 text-xs items-center bg-gray-50 p-2.5 rounded-lg border border-gray-100/50">
                <div>
                  <label className="block text-[10px] text-gray-400 uppercase font-mono mb-1">Cash Received (Rs.)</label>
                  <input
                    type="text"
                    placeholder={posTotal.toString()}
                    value={posCashReceived}
                    onChange={(e) => setPosCashReceived(e.target.value)}
                    className="w-full px-2 py-1.5 border rounded font-mono font-bold bg-white text-gray-800"
                  />
                </div>
                <div>
                  <span className="block text-[10px] text-gray-400 uppercase font-mono mb-1">Change Return</span>
                  <span className="text-sm font-black font-mono text-emerald-600 block pt-1">
                    Rs. {posChangeReturn.toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                disabled={posCart.length === 0}
                onClick={handlePOSCheckout}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-sans font-bold text-xs disabled:opacity-50 transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Complete POS Cash Sale
              </button>
            </div>
          </div>

          {/* Receipt Modal */}
          {completedPOSReceipt && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
              <div className="bg-white rounded-xl border border-gray-200 p-6 w-full max-w-sm shadow-xl space-y-4 font-mono text-[11px] relative">
                <button 
                  onClick={() => setCompletedPOSReceipt(null)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-xs font-bold"
                >
                  ✕
                </button>
                <div className="text-center space-y-1">
                  <h4 className="text-sm font-bold text-gray-900 tracking-wider">🇵🇰 {store.name}</h4>
                  <p className="text-[10px] text-gray-500">Shop Spot Counter POS Invoice</p>
                  <p className="text-[9px] text-gray-400">Date: {completedPOSReceipt.date}</p>
                  <p className="text-[9px] text-gray-400">Invoice Ref: {completedPOSReceipt.orderNumber}</p>
                </div>

                <div className="border-t border-b border-dashed border-gray-200 py-2.5 space-y-1 text-[10px]">
                  <div>Cashier Terminal: SPOT-01</div>
                  <div>Customer: {completedPOSReceipt.customerName}</div>
                  {completedPOSReceipt.customerPhone !== '03000000000' && <div>WhatsApp: +{completedPOSReceipt.customerPhone}</div>}
                </div>

                <div className="space-y-1.5">
                  {completedPOSReceipt.items.map((item: any) => (
                    <div key={item.product.id} className="flex justify-between">
                      <span className="truncate max-w-[180px]">{item.product.title} (x{item.qty})</span>
                      <span>Rs. {(item.product.price * item.qty).toLocaleString()}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-dashed border-gray-200 pt-2 space-y-1">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>Rs. {completedPOSReceipt.subtotal.toLocaleString()}</span>
                  </div>
                  {completedPOSReceipt.discount > 0 && (
                    <div className="flex justify-between text-indigo-600">
                      <span>Promo Discount:</span>
                      <span>- Rs. {completedPOSReceipt.discount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-black text-gray-900 text-xs border-t border-gray-100 pt-1">
                    <span>Total Bill:</span>
                    <span>Rs. {completedPOSReceipt.total.toLocaleString()}</span>
                  </div>
                </div>

                <div className="space-y-1 text-[10px] text-gray-500 pt-1.5">
                  <div className="flex justify-between">
                    <span>Cash Tendered:</span>
                    <span>Rs. {completedPOSReceipt.cashReceived.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Change Returned:</span>
                    <span>Rs. {completedPOSReceipt.changeReturn.toLocaleString()}</span>
                  </div>
                </div>

                <div className="text-center pt-4 border-t border-dashed border-gray-200 text-[10px] text-gray-400 space-y-1">
                  <p>Developed with ❤️ by BuyPak Pakistan</p>
                  <p>Tax assessed: 17% FBR inclusive</p>
                </div>

                <button
                  onClick={() => {
                    alert("Sending command to local thermal print receipt spooler...");
                    setCompletedPOSReceipt(null);
                  }}
                  className="w-full py-2 bg-slate-900 text-white rounded font-sans text-xs font-bold hover:bg-slate-800 transition-all cursor-pointer"
                >
                  Print Paper Invoice
                </button>
              </div>
            </div>
          )}

        </div>
      )}

      {/* ================================================================= */}
      {/* 2. SHIPPING INTEGRATION CENTER */}
      {/* ================================================================= */}
      {activeFeatureTab === 'shipping' && (
        <div className="space-y-6" id="feature-shipping-center">
          
          {/* Header Banner */}
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-3xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-1.5">
                <Truck className="w-5 h-5 text-indigo-600" />
                Shipping & Couriers Core Integration
              </h3>
              <p className="text-xs text-gray-400">Instantly integrate top Pakistani cash on delivery couriers and customize city rates.</p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleSimulateTracking}
                disabled={simulatingTracking}
                className="px-3.5 py-1.5 bg-indigo-50 text-indigo-700 border border-indigo-100 hover:bg-indigo-100 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${simulatingTracking ? 'animate-spin' : ''}`} />
                {simulatingTracking ? 'Simulating...' : 'Simulate Delivery Updates'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* 10 Pakistani Couriers toggle lists */}
            <div className="lg:col-span-7 space-y-4">
              {/* Credentials & API Integration Status Card */}
              <div className="bg-slate-50 border border-gray-100 rounded-xl p-4 space-y-3">
                <span className="font-bold text-gray-800 uppercase font-mono tracking-wider text-[10px] block">🔒 Credentials Sync Status (Sourced from Settings)</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-white p-3 rounded-lg border border-gray-100 flex items-center justify-between">
                    <div>
                      <span className="font-bold block text-gray-800">PostEx API Endpoint</span>
                      <span className="font-mono text-[9px] text-gray-400">
                        {store.postExApiKey ? `CONNECTED (PX-API-***${store.postExApiKey.slice(-4)})` : '⚠️ MISSING API KEY'}
                      </span>
                    </div>
                    <div className={`w-2.5 h-2.5 rounded-full ${store.postExApiKey ? 'bg-emerald-500' : 'bg-red-400'}`} />
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-gray-100 flex items-center justify-between">
                    <div>
                      <span className="font-bold block text-gray-800">Leopards API Endpoint</span>
                      <span className="font-mono text-[9px] text-gray-400">
                        {store.leopardApiKey ? `CONNECTED (LEO-API-***${store.leopardApiKey.slice(-4)})` : '⚠️ MISSING API KEY'}
                      </span>
                    </div>
                    <div className={`w-2.5 h-2.5 rounded-full ${store.leopardApiKey ? 'bg-emerald-500' : 'bg-red-400'}`} />
                  </div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 font-mono">Available Couriers (10 Integrated Services)</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
                  {couriers.map((cour, idx) => {
                    // Smart detection of default partner configured in StoreSettingsPanel
                    const isDefault = 
                      (cour.name.toLowerCase().includes('postex') && store.selectedCourierPartner === 'PostEx') ||
                      (cour.name.toLowerCase().includes('leopard') && store.selectedCourierPartner === 'Leopard Courier') ||
                      (cour.name.toLowerCase().includes('tcs') && store.selectedCourierPartner === 'TCS');

                    return (
                      <div key={cour.name} className={`flex flex-col justify-between p-3 border rounded-xl bg-slate-50/50 relative ${
                        isDefault ? 'border-indigo-400 ring-1 ring-indigo-100' : 'border-gray-100'
                      }`}>
                        {isDefault && (
                          <span className="absolute -top-2 right-3 bg-indigo-600 text-white font-mono uppercase font-black text-[7px] px-1.5 py-0.5 rounded shadow-xs tracking-wider">
                            Default Partner
                          </span>
                        )}
                        <div className="space-y-1.5 mb-2">
                          <span className="text-xs font-bold text-gray-800 flex items-center gap-1">
                            {cour.name}
                            {isDefault && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                          </span>
                          <p className="text-[10px] text-gray-400 leading-normal">{cour.desc}</p>
                          
                          {cour.name.toLowerCase().includes('postex') && store.postExApiKey && (
                            <span className="text-[8px] font-mono font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-1 rounded block w-max">
                              🔒 Keys Verified
                            </span>
                          )}
                          {cour.name.toLowerCase().includes('leopard') && store.leopardApiKey && (
                            <span className="text-[8px] font-mono font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-1 rounded block w-max">
                              🔒 Shipper ID Sync ({store.leopardShipperId || 'Demo'})
                            </span>
                          )}
                        </div>

                        <div className="flex justify-end pt-2 border-t border-gray-100/50">
                          <button
                            onClick={() => handleToggleCourier(idx)}
                            className={`px-2.5 py-1 rounded text-[10px] font-bold font-mono uppercase border transition-all cursor-pointer ${
                              cour.active
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-gray-100 text-gray-400 border-gray-200 hover:bg-gray-200'
                            }`}
                          >
                            {cour.active ? 'Active' : 'Disabled'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            {/* City shipping rates and tracking log */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* City Rates */}
              <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 font-mono">City-wise COD Shipping Rules (Flat Rates)</h4>
                
                <div className="space-y-2 text-xs font-sans">
                  {shippingRates.map((rateObj, idx) => (
                    <div key={rateObj.city} className="flex justify-between items-center p-2 border-b border-gray-50 last:border-0 pb-2">
                      <div>
                        <span className="font-bold text-gray-800">{rateObj.city}</span>
                        <p className="text-[10px] text-gray-400 font-mono">Weight cap: {rateObj.standardWeight}</p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="text-gray-400 font-semibold">Rs.</span>
                        <input
                          type="number"
                          value={rateObj.rate}
                          onChange={(e) => handleUpdateRate(idx, Number(e.target.value))}
                          className="w-16 px-2 py-1 border border-gray-200 rounded font-mono font-bold text-center"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Simulation logs */}
              <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 font-mono flex items-center gap-1">
                  <Database className="w-4 h-4 text-indigo-500" />
                  Live Aggregator Webhook Sandbox Logs
                </h4>
                
                <div className="bg-slate-900 text-slate-300 font-mono text-[10px] p-3 rounded-lg space-y-2 h-[120px] overflow-y-auto leading-relaxed">
                  {trackingSimulationLog.map((log, i) => (
                    <div key={i} className="border-l border-indigo-500 pl-2">
                      {log}
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 3. PAYMENT GATEWAYS CORE */}
      {/* ================================================================= */}
      {activeFeatureTab === 'payments' && (
        <div className="space-y-6" id="feature-payments-config">
          
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-3xs">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-1.5">
              <CreditCard className="w-5 h-5 text-indigo-600" />
              Pakistani Checkout Payment Gateways
            </h3>
            <p className="text-xs text-gray-400 mt-1">Configure checkout options. Users will see active gateways during site order checkouts.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Gateways Config cards */}
            <div className="lg:col-span-7 bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 font-mono">Gateway Channels Setup</h4>
              
              <div className="space-y-4">
                {gateways.map(gate => (
                  <div key={gate.id} className="border border-gray-100 rounded-xl p-4 space-y-3 bg-slate-50/20">
                    <div className="flex justify-between items-center">
                      <div className="space-y-0.5">
                        <span className="text-sm font-bold text-gray-800 block">{gate.name}</span>
                        <p className="text-[11px] text-gray-400">{gate.desc}</p>
                      </div>

                      <button
                        onClick={() => handleToggleGateway(gate.id)}
                        className={`px-3 py-1 rounded text-[10px] font-bold font-mono uppercase border cursor-pointer ${
                          gate.active
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-gray-400 border-gray-200 hover:bg-gray-100'
                        }`}
                      >
                        {gate.active ? 'Enabled' : 'Disabled'}
                      </button>
                    </div>

                    {/* Render extra dynamic inputs if active */}
                    {gate.active && gate.fields.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-sans pt-2 border-t border-gray-100/50">
                        {gate.fields.map(field => {
                          const valKey = `${gate.id}_${field}`;
                          return (
                            <div key={field}>
                              <label className="block text-gray-500 mb-1">{field}</label>
                              <input
                                type="text"
                                value={gatewayFormValues[valKey] || ''}
                                onChange={(e) => setGatewayFormValues({ ...gatewayFormValues, [valKey]: e.target.value })}
                                placeholder="Configure settings..."
                                className="w-full px-2 py-1.5 border border-gray-200 rounded font-mono"
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Manual bank ledger approval workspace */}
            <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-4">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 font-mono">
                  Manual Bank / Wallet Verifications Pool
                </h4>
                <p className="text-[11px] text-gray-400">Validate manual IBAN bank screenshot transfers submitted by shoppers.</p>
              </div>

              <div className="space-y-3">
                {pendingVerifications.length === 0 ? (
                  <div className="py-12 text-center text-xs text-gray-400 border border-dashed border-gray-100 rounded-xl">
                    All submitted bank deposits verified. Excellent audit health!
                  </div>
                ) : (
                  pendingVerifications.map(pv => (
                    <div key={pv.id} className="border border-gray-100 rounded-xl p-3 space-y-3 bg-indigo-50/20 text-xs">
                      <div className="flex justify-between font-bold text-gray-800">
                        <span>Order #{pv.orderNo}</span>
                        <span className="text-indigo-700 font-mono">Rs. {pv.amount.toLocaleString()}</span>
                      </div>

                      <div className="space-y-1 text-[11px] text-gray-500">
                        <div>Customer: <span className="font-semibold text-gray-700">{pv.customer}</span></div>
                        <div>Wallet / Bank: <span className="font-mono">{pv.bank}</span></div>
                        <div>Receipt/Ref UTR: <code className="bg-white px-1 border rounded">{pv.utr}</code></div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            if (confirm(`Approve payment of Rs. ${pv.amount.toLocaleString()} for ${pv.orderNo}?`)) {
                              handleVerifyBankPayment(pv.id, pv.orderNo, pv.amount);
                            }
                          }}
                          className="flex-1 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-bold text-[10px] transition-all cursor-pointer"
                        >
                          Approve Payment & Confirmed
                        </button>
                        <button
                          onClick={() => setPendingVerifications(pendingVerifications.filter(item => item.id !== pv.id))}
                          className="px-2.5 py-1 border border-red-200 text-red-600 hover:bg-red-50 rounded text-[10px] cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 4. CRM & LEADS MANAGEMENT */}
      {/* ================================================================= */}
      {activeFeatureTab === 'crm' && (
        <div className="space-y-6" id="feature-crm-workspace">
          
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-3xs">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-1.5">
              <Users className="w-5 h-5 text-indigo-600" />
              WhatsApp CRM & Support Ticket Center
            </h3>
            <p className="text-xs text-gray-400 mt-1">Manage active shoppers complaints, coordinate ticket logs, and write pre-coded templates.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* WhatsApp automation template designer */}
            <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 font-mono">WhatsApp Auto-Alert Customizer</h4>
              
              <div className="space-y-2 text-xs">
                <textarea
                  value={whatsappTemplate}
                  onChange={(e) => setWhatsappTemplate(e.target.value)}
                  rows={8}
                  className="w-full px-3 py-2 border rounded-lg font-mono leading-relaxed focus:outline-hidden focus:border-indigo-500"
                />

                <span className="text-[10px] text-gray-400 block font-sans">
                  Available tags: <code className="bg-gray-100 p-0.5 rounded">{"{{customer_name}}"}</code>, <code className="bg-gray-100 p-0.5 rounded">{"{{order_number}}"}</code>, <code className="bg-gray-100 p-0.5 rounded">{"{{total_amount}}"}</code>, <code className="bg-gray-100 p-0.5 rounded">{"{{courier_name}}"}</code>, <code className="bg-gray-100 p-0.5 rounded">{"{{tracking_number}}"}</code>
                </span>

                <button
                  onClick={handleSimulateWhatsAppPreview}
                  className="w-full py-2 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-lg hover:bg-indigo-100 transition-all font-bold cursor-pointer"
                >
                  Generate Realistic Simulation Preview
                </button>
              </div>

              {whatsappPreviewResult && (
                <div className="border border-green-200 bg-green-50/30 rounded-xl p-4.5 space-y-2.5 text-xs animate-fade-in">
                  <div className="flex justify-between items-center pb-2 border-b border-green-100 text-green-800 font-bold">
                    <span>📱 Smartphone Preview</span>
                    <span>Whatsapp Inc.</span>
                  </div>
                  <div className="bg-white p-3 border border-green-100 rounded-lg shadow-3xs text-[11px] leading-relaxed text-gray-800 whitespace-pre-wrap">
                    {whatsappPreviewResult}
                  </div>
                </div>
              )}
            </div>

            {/* Support Tickets management panel */}
            <div className="lg:col-span-7 bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 font-mono">Customer Support Tickets ({supportTickets.length})</h4>
                
                {/* Minimal inline Ticket form triggers */}
                <div className="flex gap-2 max-w-sm w-full">
                  <input
                    type="text"
                    placeholder="Ticket subject..."
                    value={newTicketSubject}
                    onChange={(e) => setNewTicketSubject(e.target.value)}
                    className="flex-1 px-2 py-1 text-xs border rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="Customer..."
                    value={newTicketCustomer}
                    onChange={(e) => setNewTicketCustomer(e.target.value)}
                    className="w-24 px-2 py-1 text-xs border rounded-lg"
                  />
                  <button
                    onClick={handleAddSupportTicket}
                    className="px-2.5 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="space-y-3.5 max-h-[380px] overflow-y-auto pr-1">
                {supportTickets.map(ticket => (
                  <div key={ticket.id} className="flex flex-col sm:flex-row justify-between sm:items-center p-3 border border-gray-100 rounded-xl bg-slate-50/30 gap-3">
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-gray-400 font-bold">#{ticket.id}</span>
                        <h5 className="font-bold text-gray-800">{ticket.subject}</h5>
                      </div>
                      <div className="text-[11px] text-gray-500">
                        Reporter: <span className="font-semibold text-gray-700">{ticket.customer}</span> ({ticket.phone}) | Logged: {ticket.date}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase ${
                        ticket.priority === 'High' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {ticket.priority}
                      </span>

                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase ${
                        ticket.status === 'Open' ? 'bg-amber-50 text-amber-600 border border-amber-100' : 
                        ticket.status === 'Solved' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-blue-50 text-blue-600 border border-blue-100'
                      }`}>
                        {ticket.status}
                      </span>

                      {ticket.status !== 'Solved' && (
                        <button
                          onClick={() => handleResolveTicket(ticket.id)}
                          className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                          title="Mark Resolved"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 5. MULTI-VENDOR MARKETPLACE CORE */}
      {/* ================================================================= */}
      {activeFeatureTab === 'multivendor' && (
        <div className="space-y-6" id="feature-multivendor">
          
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-3xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-1.5">
                <Layers className="w-5 h-5 text-indigo-600" />
                Multi-Vendor Resellers & Payouts Center
              </h3>
              <p className="text-xs text-gray-400 mt-1">Enable secondary vendors to display and list items. Audit sub-vendor commission ledger pools easily.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Create vendor registration profile */}
            <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 font-mono">Register Sub-Vendor Account</h4>
              
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-gray-600 mb-1">Outlet Company Brand Name</label>
                  <input
                    type="text"
                    value={newVendorName}
                    onChange={(e) => setNewVendorName(e.target.value)}
                    placeholder="e.g. Lawn Depot Peshawar"
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-gray-600 mb-1">Rep Name</label>
                    <input
                      type="text"
                      value={newVendorRep}
                      onChange={(e) => setNewVendorRep(e.target.value)}
                      placeholder="e.g. Haroon Mehmood"
                      className="w-full px-3 py-1.5 border border-gray-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-600 mb-1">Commission Split (%)</label>
                    <input
                      type="number"
                      value={newVendorComm}
                      onChange={(e) => setNewVendorComm(Number(e.target.value))}
                      className="w-full px-3 py-1.5 border border-gray-200 rounded-lg font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-600 mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={newVendorEmail}
                    onChange={(e) => setNewVendorEmail(e.target.value)}
                    placeholder="contact@outlet.pk"
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg font-mono"
                  />
                </div>

                <button
                  onClick={handleAddVendor}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all cursor-pointer"
                >
                  Authorize Marketplace Vendor
                </button>
              </div>
            </div>

            {/* List & Ledger Payout splits */}
            <div className="lg:col-span-7 bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 font-mono">Active Sub-Vendors Commission splits</h4>
              
              <div className="space-y-3.5">
                {subVendors.map(vend => (
                  <div key={vend.id} className="border border-gray-100 rounded-xl p-3.5 space-y-3 bg-slate-50/30 text-xs">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-sm font-bold text-gray-800 block">{vend.company}</span>
                        <span className="text-[10px] text-gray-400 font-mono">Authorize Split: {vend.commission}% commission | Rep: {vend.representative}</span>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-bold text-gray-900 block font-mono">Rs. {vend.balance.toLocaleString()}</span>
                        <span className="text-[9px] text-emerald-600 font-semibold uppercase tracking-wider block">Due splits balance</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-gray-100/50">
                      <span className="text-[10px] text-gray-500">Sales count: <strong className="text-gray-700 font-mono">{vend.orders} orders processed</strong></span>
                      
                      <button
                        disabled={vend.balance === 0}
                        onClick={() => {
                          if (confirm(`Process and settle Rs. ${vend.balance.toLocaleString()} split payout to ${vend.company}?`)) {
                            handlePayoutVendor(vend.id, vend.company, vend.balance);
                          }
                        }}
                        className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded text-[10px] font-bold transition-all disabled:opacity-50 cursor-pointer"
                      >
                        Settle & Pay Out Vendor
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 6. FINANCE, TAXES, & GENERAL LEDGERS */}
      {/* ================================================================= */}
      {activeFeatureTab === 'finance' && (
        <div className="space-y-6" id="feature-finance-reports">
          
          {/* Main Profit Metrics Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            
            <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-1">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Gross Revenues (COD)</span>
              <h4 className="text-lg md:text-xl font-black text-gray-900 font-mono">Rs. {pnlReport.sales.toLocaleString()}</h4>
              <p className="text-[9px] text-emerald-600 flex items-center gap-0.5"><ArrowUpRight className="w-3 h-3" /> Sales processed</p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-1">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Cost of Sales (COGS)</span>
              <h4 className="text-lg md:text-xl font-black text-red-600 font-mono">Rs. {pnlReport.cogs.toLocaleString()}</h4>
              <p className="text-[9px] text-gray-400">Inventory cost value</p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-1">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Couriers RTO Penalties</span>
              <h4 className="text-lg md:text-xl font-black text-amber-600 font-mono">Rs. {pnlReport.rtoCourierPenalties.toLocaleString()}</h4>
              <p className="text-[9px] text-amber-600">Failed / returned orders pro-rata</p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-3xs bg-slate-900 border-slate-800 text-white space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Audited Net Profit</span>
              <h4 className="text-lg md:text-xl font-black text-indigo-400 font-mono">Rs. {pnlReport.actualNetProfit.toLocaleString()}</h4>
              <p className="text-[9px] text-slate-400">P&L clean final net asset value</p>
            </div>

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Dynamic Profit & Loss general sheet */}
            <div className="lg:col-span-7 bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 font-mono">Audited July 2026 Profit & Loss Ledger Sheet</h4>
              
              <div className="space-y-2.5 text-xs font-sans">
                <div className="flex justify-between items-center p-2 bg-gray-50 rounded-lg">
                  <span className="font-semibold text-gray-700">1. Total Revenue from Deliveries</span>
                  <span className="font-mono text-gray-900 font-bold">Rs. {pnlReport.sales.toLocaleString()}</span>
                </div>

                <div className="flex justify-between items-center p-2 border-b border-gray-100">
                  <span className="text-gray-500 pl-2">Less: Product manufacturing & packaging cost (COGS)</span>
                  <span className="font-mono text-red-600">- Rs. {pnlReport.cogs.toLocaleString()}</span>
                </div>

                <div className="flex justify-between items-center p-2 bg-gray-50/40 rounded-lg">
                  <span className="font-bold text-gray-800">Gross Margins Balance</span>
                  <span className="font-mono text-gray-950 font-black">Rs. {pnlReport.grossProfit.toLocaleString()}</span>
                </div>

                <div className="flex justify-between items-center p-2 border-b border-gray-100">
                  <span className="text-gray-500 pl-2">Less: Advertising operational outflows logged</span>
                  <span className="font-mono text-red-600">- Rs. {pnlReport.operatingExpenses.toLocaleString()}</span>
                </div>

                <div className="flex justify-between items-center p-2 border-b border-gray-100">
                  <span className="text-gray-500 pl-2">Less: Courier RTO service charge penalty overheads</span>
                  <span className="font-mono text-red-600">- Rs. {pnlReport.rtoCourierPenalties.toLocaleString()}</span>
                </div>

                <div className="flex justify-between items-center p-2.5 bg-indigo-50 border border-indigo-100 rounded-lg">
                  <span className="font-black text-indigo-900">Audited General Net Profit</span>
                  <span className="font-mono text-indigo-700 font-black">Rs. {pnlReport.actualNetProfit.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* FBR Federal Tax calculation tool */}
            <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-4">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 font-mono">Federal FBR Assessed Tax Ledger Tool</h4>
                <p className="text-[11px] text-gray-400 mt-1">Automatically assess 17% Federal Sales Tax on deliveries & generate FBR sandbox filings XML data.</p>
              </div>

              <div className="space-y-3 text-xs bg-slate-50 p-4 rounded-xl border border-gray-100">
                <div className="flex justify-between text-gray-600">
                  <span>Assessed Federal Sales Tax Rate:</span>
                  <span className="font-bold font-mono">17.0% (FBR Rule)</span>
                </div>
                <div className="flex justify-between text-gray-900 font-bold border-t border-gray-200/50 pt-2 text-xs">
                  <span>Assessed FBR Tax Amount:</span>
                  <span className="font-mono text-indigo-600 text-sm font-black">Rs. {pnlReport.taxAssessed.toLocaleString()}</span>
                </div>

                <button
                  onClick={handleGenerateFbrXml}
                  className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-all mt-4 cursor-pointer"
                >
                  <Code className="w-4 h-4" />
                  Compile XML Declaration
                </button>
              </div>

              {xmlExportedText && (
                <div className="space-y-2 animate-fade-in">
                  <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 font-bold">
                    <span>declaration_fbr_july_2026.xml</span>
                    <button 
                      onClick={() => {
                        alert("Tax statement XML successfully exported to clipboard!");
                        setXmlExportedText(null);
                      }} 
                      className="text-indigo-600 hover:underline cursor-pointer"
                    >
                      Export to FBR portal
                    </button>
                  </div>
                  <pre className="p-3 bg-slate-950 text-emerald-400 font-mono text-[9px] rounded-lg border leading-relaxed h-[130px] overflow-auto select-all">
                    {xmlExportedText}
                  </pre>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 7. APP STORE & THEMES MARKETPLACE */}
      {/* ================================================================= */}
      {activeFeatureTab === 'apps_themes' && (
        <div className="space-y-6" id="feature-apps-themes">
          
          {/* Apps Marketplace Directory Section */}
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-1.5">
                <AppWindow className="w-5 h-5 text-indigo-600" />
                BuyPak App Extensions Store (1-Click Installs)
              </h3>
              <p className="text-xs text-gray-400">Unlock automated local capabilities like Meta pixel integrations, automated SMS retargeters, and floating WhatsApp widgets.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {appsList.map(app => {
                const isInstalled = installedApps.includes(app.id);
                return (
                  <div key={app.id} className="border border-gray-100 rounded-xl p-4 flex gap-4 hover:border-indigo-100 transition-all bg-slate-50/20">
                    <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg self-start">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div className="space-y-1 flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-xs font-bold text-gray-800 block">{app.name}</span>
                          <span className="text-[10px] text-gray-400">Dev: {app.developer} | Plan: {app.cost}</span>
                        </div>

                        <button
                          onClick={() => handleInstallApp(app.id)}
                          className={`px-2.5 py-1 rounded text-[10px] font-bold font-mono uppercase border cursor-pointer ${
                            isInstalled
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          {isInstalled ? 'Installed' : 'Install'}
                        </button>
                      </div>
                      <p className="text-[11px] text-gray-400 leading-relaxed font-sans">{app.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Premium Storefront layout themes */}
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-1.5">
                <Layers className="w-5 h-5 text-indigo-600" />
                Premium Pakistani Storefront Themes Market
              </h3>
              <p className="text-xs text-gray-400">Set beautiful visual presets. Fully localized with English and Urdu dual language capability switches.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {themesList.map(th => {
                const isActive = activeThemeId === th.id;
                return (
                  <div key={th.id} className="border border-gray-100 rounded-xl p-4 space-y-4 flex flex-col justify-between bg-slate-50/10">
                    <div className="space-y-1.5">
                      <div className="w-full aspect-[16/10] bg-slate-900 rounded-lg flex items-center justify-center border text-[10px] font-mono font-bold text-slate-500">
                        {th.id === 'theme_indigo' && '🇵🇰 DEFAULT INDIGO UTILITY'}
                        {th.id === 'theme_serif' && '🎨 ELEGANT PLAYFAIR SERIF'}
                        {th.id === 'theme_dark' && '🌌 COSMIC GLOW DARK'}
                      </div>
                      <h4 className="text-xs font-bold text-gray-800">{th.name}</h4>
                      <p className="text-[11px] text-gray-400 leading-normal">{th.desc}</p>
                    </div>

                    <button
                      onClick={() => {
                        setActiveThemeId(th.id);
                        alert(`Successfully configured and set active layout to "${th.name}" for your storefront tenant!`);
                      }}
                      className={`w-full py-2 rounded text-xs font-bold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 font-extrabold'
                          : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {isActive ? '✓ Active Store Theme' : 'Activate Layout'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
