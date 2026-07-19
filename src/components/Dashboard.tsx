import React, { useState, useMemo, useEffect } from 'react';
import { MerchantStore, Product, Order, Customer, Expense, AutomationRule } from '../types';
import { PAKISTAN_CITIES } from '../data/mockData';
import { 
  TrendingUp, ShoppingBag, Clock, CheckCircle, Package, Truck, XCircle, AlertTriangle, 
  DollarSign, Percent, Users, MapPin, Eye, Search, Filter, Plus, FileText, Printer, 
  Trash2, Phone, MessageSquare, ShieldAlert, Sparkles, PlusCircle, Check, MapPinIcon,
  RefreshCw, ArrowLeftRight
} from 'lucide-react';
import ExtendedShopifyFeatures from './ExtendedShopifyFeatures';

interface DashboardProps {
  store: MerchantStore;
  products: Product[];
  orders: Order[];
  customers: Customer[];
  expenses: Expense[];
  onUpdateProducts: (prods: Product[]) => void;
  onUpdateOrders: (ords: Order[]) => void;
  onUpdateCustomers: (custs: Customer[]) => void;
  onUpdateExpenses: (exps: Expense[]) => void;
  onTriggerAI: () => void;
  activeTab?: any;
  setActiveTab?: (tab: any) => void;
}

export default function Dashboard({
  store,
  products,
  orders,
  customers,
  expenses,
  onUpdateProducts,
  onUpdateOrders,
  onUpdateCustomers,
  onUpdateExpenses,
  onTriggerAI,
  activeTab: propsActiveTab,
  setActiveTab: propsSetActiveTab
}: DashboardProps) {
  
  // Tab Routing
  type DashboardTab = 
    | 'overview' | 'orders' | 'products' | 'customers' | 'expenses'
    | 'pos' | 'shipping' | 'payments' | 'crm' | 'multivendor' | 'finance' | 'apps_themes';

  const [internalTab, setInternalTab] = useState<DashboardTab>('overview');
  const activeTab = (propsActiveTab as DashboardTab) || internalTab;
  const setActiveTab = propsSetActiveTab || setInternalTab;

  // Search & Filter state
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilterStatus, setOrderFilterStatus] = useState<string>('all');
  const [productSearch, setProductSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Form states for creating products / expenses
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [newProduct, setNewProduct] = useState({
    title: '',
    description: '',
    price: 3500,
    compareAtPrice: 4500,
    costPerItem: 1500,
    images: ['https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&q=80'],
    category: 'Kurtas',
    brand: store.name,
    sku: '',
    stock: 50,
    tags: 'Stitched, Summer'
  });

  const [showAddExpenseModal, setShowAddExpenseModal] = useState(false);
  const [newExpense, setNewExpense] = useState({
    category: 'Facebook Ads' as Expense['category'],
    amount: 5000,
    date: new Date().toISOString().split('T')[0],
    description: ''
  });

  // ---------------- RETURN / EXCHANGE WORKFLOW STATES ----------------
  const [isInitiatingReturn, setIsInitiatingReturn] = useState(false);
  const [returnType, setReturnType] = useState<'return' | 'exchange'>('return');
  const [returnReason, setReturnReason] = useState<'wrong_size' | 'damaged' | 'not_as_described' | 'defective' | 'other'>('wrong_size');
  const [returnReasonDetails, setReturnReasonDetails] = useState('');
  const [returnSelectedItems, setReturnSelectedItems] = useState<Record<string, { selected: boolean; quantity: number }>>({});
  const [returnRefundAmount, setReturnRefundAmount] = useState<number>(0);
  const [exchangeSearchQuery, setExchangeSearchQuery] = useState('');
  const [exchangeSelectedItems, setExchangeSelectedItems] = useState<any[]>([]);
  const [restockReturnedItems, setRestockReturnedItems] = useState(true);

  // Auto-reset and populate form inputs when an order is selected/closed
  useEffect(() => {
    if (selectedOrder) {
      const initialItems: Record<string, { selected: boolean; quantity: number }> = {};
      selectedOrder.items.forEach((item) => {
        const key = item.variantId ? `${item.productId}-${item.variantId}` : item.productId;
        initialItems[key] = { selected: false, quantity: item.quantity };
      });
      setReturnSelectedItems(initialItems);
      setReturnRefundAmount(0);
      setIsInitiatingReturn(false);
      setReturnType('return');
      setReturnReason('wrong_size');
      setReturnReasonDetails('');
      setExchangeSearchQuery('');
      setExchangeSelectedItems([]);
      setRestockReturnedItems(true);
    } else {
      setIsInitiatingReturn(false);
      setReturnType('return');
      setReturnReason('wrong_size');
      setReturnReasonDetails('');
      setReturnSelectedItems({});
      setReturnRefundAmount(0);
      setExchangeSearchQuery('');
      setExchangeSelectedItems([]);
      setRestockReturnedItems(true);
    }
  }, [selectedOrder?.id]);

  // Search exchange items from current store catalog
  const exchangeSearchResults = useMemo(() => {
    if (!exchangeSearchQuery.trim()) return [];
    return products.filter(p => 
      p.title.toLowerCase().includes(exchangeSearchQuery.toLowerCase()) || 
      p.sku.toLowerCase().includes(exchangeSearchQuery.toLowerCase())
    ).slice(0, 5);
  }, [products, exchangeSearchQuery]);

  const handleAddExchangeItem = (prod: Product, variantId?: string, variantTitle?: string) => {
    const price = variantId ? (prod.variants.find(v => v.id === variantId)?.price || prod.price) : prod.price;
    const existing = exchangeSelectedItems.find(item => 
      item.productId === prod.id && item.variantId === variantId
    );

    if (existing) {
      setExchangeSelectedItems(exchangeSelectedItems.map(item => 
        (item.productId === prod.id && item.variantId === variantId)
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setExchangeSelectedItems([...exchangeSelectedItems, {
        productId: prod.id,
        productTitle: prod.title,
        variantId,
        variantTitle,
        quantity: 1,
        price,
        image: prod.images[0]
      }]);
    }
  };

  const handleRemoveExchangeItem = (prodId: string, variantId?: string) => {
    setExchangeSelectedItems(exchangeSelectedItems.filter(item => 
      !(item.productId === prodId && item.variantId === variantId)
    ));
  };

  const handleSaveReturnRequest = () => {
    if (!selectedOrder) return;

    const itemsToReturn = selectedOrder.items.filter(item => {
      const key = item.variantId ? `${item.productId}-${item.variantId}` : item.productId;
      return returnSelectedItems[key]?.selected;
    }).map(item => {
      const key = item.variantId ? `${item.productId}-${item.variantId}` : item.productId;
      const qty = returnSelectedItems[key]?.quantity || 1;
      return {
        productId: item.productId,
        productTitle: item.productTitle,
        variantId: item.variantId,
        variantTitle: item.variantTitle,
        quantity: qty,
        price: item.price,
        image: item.image
      };
    });

    if (itemsToReturn.length === 0) {
      alert('Please select at least one item to return/exchange.');
      return;
    }

    const returnRequestObj = {
      id: 'ret-' + Math.random().toString(36).substr(2, 9),
      type: returnType,
      reason: returnReason,
      reasonDetails: returnReasonDetails,
      items: itemsToReturn,
      refundAmount: returnType === 'return' ? returnRefundAmount : 0,
      exchangeItems: returnType === 'exchange' ? exchangeSelectedItems : [],
      status: 'pending' as const,
      reverseLogistics: {
        courierName: 'None' as const,
        status: 'pending' as const
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const notes = `Created Return/Exchange request (${returnType.toUpperCase()}) for ${itemsToReturn.map(i => `${i.productTitle} (x${i.quantity})`).join(', ')}. Reason: ${returnReason}.`;
    
    const timelineEvent = {
      id: 'ot-' + Math.random().toString(36).substr(2, 9),
      status: selectedOrder.status,
      date: new Date().toISOString(),
      notes,
      operator: 'Merchant Admin'
    };

    const updatedOrders = orders.map(o => {
      if (o.id === selectedOrder.id) {
        return {
          ...o,
          returnRequest: returnRequestObj,
          timeline: [...o.timeline, timelineEvent]
        };
      }
      return o;
    });

    onUpdateOrders(updatedOrders);
    setSelectedOrder(updatedOrders.find(o => o.id === selectedOrder.id) || null);
    setIsInitiatingReturn(false);
  };

  const handleBookReverseCourier = (orderId: string, courierName: 'PostEx' | 'Leopard Courier' | 'TCS') => {
    const updatedOrders = orders.map(o => {
      if (o.id === orderId && o.returnRequest) {
        const trackingNumber = `REV-${courierName.substring(0, 2).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;
        const returnRequestObj = {
          ...o.returnRequest,
          status: 'picked_up' as const,
          reverseLogistics: {
            courierName,
            trackingNumber,
            status: 'manifested' as const,
            labelUrl: 'https://images.unsplash.com/photo-1557200134-90327ee9fafa?w=500&q=80'
          },
          updatedAt: new Date().toISOString()
        };

        const notes = `Reverse logistics booked via ${courierName}. Waybill: ${trackingNumber}.`;
        const timelineEvent = {
          id: 'ot-' + Math.random().toString(36).substr(2, 9),
          status: o.status,
          date: new Date().toISOString(),
          notes,
          operator: 'Merchant Admin'
        };

        return {
          ...o,
          returnRequest: returnRequestObj,
          timeline: [...o.timeline, timelineEvent]
        };
      }
      return o;
    });

    onUpdateOrders(updatedOrders);
    if (selectedOrder?.id === orderId) {
      setSelectedOrder(updatedOrders.find(o => o.id === orderId) || null);
    }
  };

  const handleSimulateReverseCourierUpdate = (orderId: string) => {
    const updatedOrders = orders.map(o => {
      if (o.id === orderId && o.returnRequest && o.returnRequest.reverseLogistics) {
        const currentStatus = o.returnRequest.reverseLogistics.status;
        let nextStatus: 'pending' | 'manifested' | 'picked_up' | 'in_transit' | 'delivered' | 'returned' | 'failed' = 'pending';
        let returnReqStatus = o.returnRequest.status;
        let notes = '';

        if (currentStatus === 'manifested' || currentStatus === 'pending') {
          nextStatus = 'picked_up';
          returnReqStatus = 'picked_up';
          notes = `Courier picked up the return package from customer.`;
        } else if (currentStatus === 'picked_up') {
          nextStatus = 'in_transit';
          returnReqStatus = 'picked_up';
          notes = `Return parcel in transit back to the warehouse.`;
        } else if (currentStatus === 'in_transit') {
          nextStatus = 'delivered';
          returnReqStatus = 'received';
          notes = `Return parcel delivered to the warehouse. Ready to inspect and restock!`;
        } else {
          nextStatus = 'delivered';
          returnReqStatus = 'received';
          notes = `Return parcel is already delivered.`;
        }

        const returnRequestObj = {
          ...o.returnRequest,
          status: returnReqStatus,
          reverseLogistics: {
            ...o.returnRequest.reverseLogistics,
            status: nextStatus
          },
          updatedAt: new Date().toISOString()
        };

        const timelineEvent = {
          id: 'ot-' + Math.random().toString(36).substr(2, 9),
          status: o.status,
          date: new Date().toISOString(),
          notes: `[Reverse Logistics] ${notes}`,
          operator: 'Courier Partner'
        };

        return {
          ...o,
          returnRequest: returnRequestObj,
          timeline: [...o.timeline, timelineEvent]
        };
      }
      return o;
    });

    onUpdateOrders(updatedOrders);
    if (selectedOrder?.id === orderId) {
      setSelectedOrder(updatedOrders.find(o => o.id === orderId) || null);
    }
  };

  const handleUpdateReturnRequestStatus = (orderId: string, nextStatus: any) => {
    const updatedOrders = orders.map(o => {
      if (o.id === orderId && o.returnRequest) {
        const returnRequestObj = {
          ...o.returnRequest,
          status: nextStatus,
          updatedAt: new Date().toISOString()
        };

        const notes = `Return/Exchange request status updated to: ${nextStatus.toUpperCase()}.`;
        const timelineEvent = {
          id: 'ot-' + Math.random().toString(36).substr(2, 9),
          status: o.status,
          date: new Date().toISOString(),
          notes,
          operator: 'Merchant Admin'
        };

        return {
          ...o,
          returnRequest: returnRequestObj,
          timeline: [...o.timeline, timelineEvent]
        };
      }
      return o;
    });

    onUpdateOrders(updatedOrders);
    if (selectedOrder?.id === orderId) {
      setSelectedOrder(updatedOrders.find(o => o.id === orderId) || null);
    }
  };

  const handleCompleteReturnRequest = (orderId: string) => {
    const targetOrder = orders.find(o => o.id === orderId);
    if (!targetOrder || !targetOrder.returnRequest) return;

    const req = targetOrder.returnRequest;
    
    // 1. Restock returned items if requested
    let updatedProducts = [...products];
    if (restockReturnedItems) {
      updatedProducts = updatedProducts.map(prod => {
        let isUpdated = false;
        const updatedVariants = prod.variants.map(v => {
          const matchingRetItem = req.items.find(ri => ri.productId === prod.id && ri.variantId === v.id);
          if (matchingRetItem) {
            isUpdated = true;
            return {
              ...v,
              stock: v.stock + matchingRetItem.quantity,
              availableStock: v.availableStock + matchingRetItem.quantity
            };
          }
          return v;
        });

        const matchingRetProductNoVariant = req.items.find(ri => ri.productId === prod.id && !ri.variantId);
        let extraStock = 0;
        if (matchingRetProductNoVariant) {
          isUpdated = true;
          extraStock = matchingRetProductNoVariant.quantity;
        }

        if (isUpdated) {
          return {
            ...prod,
            stock: prod.stock + extraStock,
            availableStock: prod.availableStock + extraStock,
            variants: updatedVariants
          };
        }
        return prod;
      });
    }

    // 2. If exchange, deduct stock for exchange items
    if (req.type === 'exchange' && req.exchangeItems) {
      updatedProducts = updatedProducts.map(prod => {
        let isUpdated = false;
        const updatedVariants = prod.variants.map(v => {
          const matchingExItem = req.exchangeItems?.find(ei => ei.productId === prod.id && ei.variantId === v.id);
          if (matchingExItem) {
            isUpdated = true;
            return {
              ...v,
              stock: Math.max(0, v.stock - matchingExItem.quantity),
              availableStock: Math.max(0, v.availableStock - matchingExItem.quantity)
            };
          }
          return v;
        });

        const matchingExProductNoVariant = req.exchangeItems?.find(ei => ei.productId === prod.id && !ei.variantId);
        let deductStock = 0;
        if (matchingExProductNoVariant) {
          isUpdated = true;
          deductStock = matchingExProductNoVariant.quantity;
        }

        if (isUpdated) {
          return {
            ...prod,
            stock: Math.max(0, prod.stock - deductStock),
            availableStock: Math.max(0, prod.availableStock - deductStock),
            variants: updatedVariants
          };
        }
        return prod;
      });
    }

    onUpdateProducts(updatedProducts);

    // 3. Update customer info: increment return count
    const updatedCustomers = customers.map(cust => {
      if (cust.id === targetOrder.customerId) {
        return {
          ...cust,
          returnCount: cust.returnCount + 1,
          timeline: [
            {
              id: 'ctl-' + Math.random().toString(36).substr(2, 9),
              type: 'status_changed' as const,
              title: `Order #${targetOrder.orderNumber} Returned/Exchanged`,
              description: `Completed ${req.type} request. Items returned: ${req.items.map(i => `${i.productTitle} (x${i.quantity})`).join(', ')}.`,
              date: new Date().toISOString(),
              operator: 'Merchant Admin'
            },
            ...cust.timeline
          ]
        };
      }
      return cust;
    });
    onUpdateCustomers(updatedCustomers);

    // 4. Update order and returnRequest status
    const nextOrderStatus: Order['status'] = req.type === 'return' ? 'returned' : 'completed';
    const notes = `Completed ${req.type.toUpperCase()} process. Order status changed to ${nextOrderStatus.toUpperCase()}.${restockReturnedItems ? ' Returned items restocked into inventory.' : ''}`;
    
    const timelineEvent = {
      id: 'ot-' + Math.random().toString(36).substr(2, 9),
      status: nextOrderStatus,
      date: new Date().toISOString(),
      notes,
      operator: 'Merchant Admin'
    };

    const updatedOrders = orders.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          status: nextOrderStatus,
          returnRequest: {
            ...o.returnRequest!,
            status: 'completed' as const,
            updatedAt: new Date().toISOString()
          },
          timeline: [...o.timeline, timelineEvent]
        };
      }
      return o;
    });

    onUpdateOrders(updatedOrders);
    if (selectedOrder?.id === orderId) {
      setSelectedOrder(updatedOrders.find(o => o.id === orderId) || null);
    }
  };

  const handleCancelReturnRequest = (orderId: string) => {
    const updatedOrders = orders.map(o => {
      if (o.id === orderId) {
        const { returnRequest, ...rest } = o;
        const timelineEvent = {
          id: 'ot-' + Math.random().toString(36).substr(2, 9),
          status: o.status,
          date: new Date().toISOString(),
          notes: 'Return/Exchange request cancelled by Merchant Admin.',
          operator: 'Merchant Admin'
        };
        return {
          ...rest,
          timeline: [...o.timeline, timelineEvent]
        };
      }
      return o;
    });

    onUpdateOrders(updatedOrders);
    if (selectedOrder?.id === orderId) {
      setSelectedOrder(updatedOrders.find(o => o.id === orderId) || null);
    }
  };

  // Calculate high-fidelity KPIs
  const kpis = useMemo(() => {
    const totalSales = orders
      .filter(o => o.status !== 'cancelled' && o.status !== 'returned')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    const confirmedOrders = orders.filter(o => o.status === 'confirmed').length;
    const packedOrders = orders.filter(o => o.status === 'packed').length;
    const shippedOrders = orders.filter(o => o.status === 'shipped').length;
    const deliveredOrders = orders.filter(o => o.status === 'delivered' || o.status === 'completed').length;
    const cancelledOrders = orders.filter(o => o.status === 'cancelled').length;
    const returnedOrders = orders.filter(o => o.status === 'returned').length;

    // Financial calculations
    const cogs = orders
      .filter(o => o.status !== 'cancelled' && o.status !== 'returned')
      .reduce((sum, o) => {
        return sum + o.items.reduce((s, item) => s + (item.costPerItem * item.quantity), 0);
      }, 0);

    const totalOperatingExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = totalSales - cogs - totalOperatingExpenses;
    const returningCustomerRate = customers.length > 0 
      ? Math.round((customers.filter(c => c.orderCount > 1).length / customers.length) * 100) 
      : 0;

    const returnRate = totalOrders > 0 ? Math.round((returnedOrders / totalOrders) * 100) : 0;

    return {
      totalSales,
      totalOrders,
      pendingOrders,
      confirmedOrders,
      packedOrders,
      shippedOrders,
      deliveredOrders,
      cancelledOrders,
      returnedOrders,
      cogs,
      totalOperatingExpenses,
      netProfit,
      returningCustomerRate,
      returnRate
    };
  }, [orders, expenses, customers]);

  // Order status workflow controls
  const handleUpdateOrderStatus = (orderId: string, nextStatus: Order['status'], notes: string = '') => {
    const updated = orders.map(o => {
      if (o.id === orderId) {
        const timelineEvent = {
          id: 'ot-' + Math.random().toString(36).substr(2, 9),
          status: nextStatus,
          date: new Date().toISOString(),
          notes: notes || `Status updated to ${nextStatus}`,
          operator: 'Merchant Admin'
        };
        return {
          ...o,
          status: nextStatus,
          timeline: [...o.timeline, timelineEvent]
        };
      }
      return o;
    });
    onUpdateOrders(updated);
    if (selectedOrder?.id === orderId) {
      setSelectedOrder(updated.find(o => o.id === orderId) || null);
    }
  };

  // Customer verification workflow
  const handleVerifyCustomer = (orderId: string, verifyStatus: Order['confirmationStatus']) => {
    const updated = orders.map(o => {
      if (o.id === orderId) {
        const notes = `Customer verification updated to ${verifyStatus}`;
        const timelineEvent = {
          id: 'ot-' + Math.random().toString(36).substr(2, 9),
          status: o.status,
          date: new Date().toISOString(),
          notes,
          operator: 'Merchant Admin'
        };
        return {
          ...o,
          confirmationStatus: verifyStatus,
          timeline: [...o.timeline, timelineEvent]
        };
      }
      return o;
    });
    onUpdateOrders(updated);
    if (selectedOrder?.id === orderId) {
      setSelectedOrder(updated.find(o => o.id === orderId) || null);
    }
  };

  // Simulated Courier booking API (PostEx / Leopard Courier)
  const handleBookCourier = (orderId: string, courierName: 'PostEx' | 'Leopard Courier') => {
    const trackingNumber = courierName === 'PostEx' 
      ? 'PX' + Math.floor(100000000 + Math.random() * 900000000)
      : 'LC' + Math.floor(100000000 + Math.random() * 900000000);
    
    const labelUrl = '#';
    
    const updated = orders.map(o => {
      if (o.id === orderId) {
        const notes = `Manifested automatically with ${courierName}. Tracking ID: ${trackingNumber}`;
        const timelineEvent = {
          id: 'ot-' + Math.random().toString(36).substr(2, 9),
          status: 'shipped',
          date: new Date().toISOString(),
          notes,
          operator: 'Courier API System'
        };
        return {
          ...o,
          status: 'shipped' as const,
          courier: {
            name: courierName,
            trackingNumber,
            shipmentId: 'SH-CR-' + Math.floor(10000 + Math.random() * 90000),
            labelUrl,
            status: 'manifested' as const
          },
          timeline: [...o.timeline, timelineEvent]
        };
      }
      return o;
    });

    onUpdateOrders(updated);
    if (selectedOrder?.id === orderId) {
      setSelectedOrder(updated.find(o => o.id === orderId) || null);
    }
  };

  // Add Product handler
  const handleAddProduct = () => {
    const prod: Product = {
      id: 'prod-' + Math.random().toString(36).substr(2, 9),
      title: newProduct.title,
      description: newProduct.description || 'Premium item.',
      price: Number(newProduct.price),
      compareAtPrice: Number(newProduct.compareAtPrice),
      costPerItem: Number(newProduct.costPerItem),
      images: newProduct.images,
      category: newProduct.category,
      brand: newProduct.brand,
      tags: newProduct.tags.split(',').map(t => t.trim()),
      sku: newProduct.sku || 'SKU-' + Math.floor(1000 + Math.random() * 9000),
      barcode: Math.floor(100000000 + Math.random() * 900000000).toString(),
      stock: Number(newProduct.stock),
      availableStock: Number(newProduct.stock),
      reservedStock: 0,
      damagedStock: 0,
      variants: [],
      status: 'published',
      salesCount: 0
    };
    onUpdateProducts([...products, prod]);
    setShowAddProductModal(false);
  };

  // Add Expense handler
  const handleAddExpense = () => {
    const exp: Expense = {
      id: 'exp-' + Math.random().toString(36).substr(2, 9),
      ...newExpense,
      amount: Number(newExpense.amount)
    };
    onUpdateExpenses([...expenses, exp]);
    setShowAddExpenseModal(false);
  };

  // Delete Expense handler
  const handleDeleteExpense = (id: string) => {
    onUpdateExpenses(expenses.filter(e => e.id !== id));
  };

  // Filtered orders list
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchSearch = o.orderNumber.toLowerCase().includes(orderSearch.toLowerCase()) || 
                          o.customerName.toLowerCase().includes(orderSearch.toLowerCase()) ||
                          o.customerPhone.includes(orderSearch);
      let matchStatus = false;
      if (orderFilterStatus === 'all') {
        matchStatus = true;
      } else if (orderFilterStatus === 'returns') {
        matchStatus = o.returnRequest !== undefined;
      } else {
        matchStatus = o.status === orderFilterStatus;
      }
      return matchSearch && matchStatus;
    });
  }, [orders, orderSearch, orderFilterStatus]);

  // Filtered products list
  const filteredProducts = useMemo(() => {
    return products.filter(p => p.title.toLowerCase().includes(productSearch.toLowerCase()) || p.sku.toLowerCase().includes(productSearch.toLowerCase()));
  }, [products, productSearch]);

  // Expenses categories distribution for visual rendering
  const expensesDistribution = useMemo(() => {
    const totals: Record<string, number> = {};
    expenses.forEach(e => {
      totals[e.category] = (totals[e.category] || 0) + e.amount;
    });
    return Object.entries(totals).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  return (
    <div className="space-y-6" id="merchant-dashboard-root">
      
      {/* Dynamic Header displaying active view title and description */}
      {!propsActiveTab ? (
        /* Grouped High-Fidelity Navigation Tabs if fallback active */
        <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-3xs space-y-3">
          {/* Row 1: Core Operations */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2.5 border-b border-gray-100/50">
            <div className="flex gap-1.5 flex-wrap items-center">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono mr-1.5">Core Ops</span>
              {([
                { id: 'overview', label: '📊 Overview' },
                { id: 'orders', label: '📦 Orders' },
                { id: 'products', label: '👚 Catalog SKUs' },
                { id: 'customers', label: '👥 Customers' },
                { id: 'expenses', label: '💸 Outflows Log' }
              ] as const).map(tab => (
                <button
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                    activeTab === tab.id 
                      ? 'bg-indigo-600 text-white shadow-3xs font-bold' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* AI Writer shortcut */}
            <button
              onClick={onTriggerAI}
              className="px-3.5 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-100 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              AI Writing Assistant
            </button>
          </div>

          {/* Row 2: Local Pakistani Adaptations */}
          <div className="flex gap-1.5 flex-wrap items-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono mr-1.5">Local Pack</span>
            {[
              { id: 'pos', label: '🛍️ POS Terminals' },
              { id: 'shipping', label: '🚚 Courier Dispatch' },
              { id: 'payments', label: '💳 Payment Hub' },
              { id: 'crm', label: '💬 CRM & Whatsapp' },
              { id: 'multivendor', label: '👥 Marketplace' },
              { id: 'finance', label: '📈 P&L Tax Ledger' },
              { id: 'apps_themes', label: '🔌 Apps & Theme Store' }
            ].map(tab => (
              <button
                key={tab.id}
                id={`nav-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                  activeTab === tab.id 
                    ? 'bg-indigo-600 text-white shadow-3xs font-bold' 
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* Beautiful Premium Header matching modern SaaS layouts */
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl border border-gray-200/80 shadow-3xs">
          <div>
            <h2 className="text-xl font-bold font-sans tracking-tight text-slate-900 flex items-center gap-2">
              {activeTab === 'overview' && '📊 Business Overview & Live Analytics'}
              {activeTab === 'orders' && '📦 Order Management & Logistics'}
              {activeTab === 'products' && '👚 Catalog SKUs & Active Stock'}
              {activeTab === 'customers' && '👥 Customer CRM & Loyalty Ledgers'}
              {activeTab === 'expenses' && '💸 Operating Outflows Ledger'}
              {activeTab === 'pos' && '🛍️ Retail POS Terminal'}
              {activeTab === 'shipping' && '🚚 Courier Channels & APIs'}
              {activeTab === 'payments' && '💳 Multi-Gateway Payment Hub'}
              {activeTab === 'crm' && '💬 WhatsApp confirmation Engine'}
              {activeTab === 'multivendor' && '👥 Multi-Vendor Marketplace'}
              {activeTab === 'finance' && '📈 Financial P&L Spreadsheet'}
              {activeTab === 'apps_themes' && '🔌 Plugin Marketplace & Themes'}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {activeTab === 'overview' && 'Real-time performance trends, operational metrics, net margins, and profit calculations.'}
              {activeTab === 'orders' && 'Fulfill, confirm, print flyers, and manage reverse logistics & returns from a single desk.'}
              {activeTab === 'products' && 'Create products, variants, edit prices, and manage active warehouse physical quantities.'}
              {activeTab === 'customers' && 'Track lifetime customer value, purchase histories, and individual timeline action events.'}
              {activeTab === 'expenses' && 'Record advertising costs, warehouse rentals, and software subscriptions to calculate actual ROI.'}
              {activeTab === 'pos' && 'Simulate real-time barcoded walk-in billing and physical retail sales logs.'}
              {activeTab === 'shipping' && 'Set custom shipping prices, enable free thresholds, and configure API integrations.'}
              {activeTab === 'payments' && 'Enable Easypaisa, JazzCash, bank deposits, and edit client-facing checkout conditions.'}
              {activeTab === 'crm' && 'Monitor interactive auto-dispatched WhatsApp verification blocks and template stats.'}
              {activeTab === 'multivendor' && 'Assign sellers to products, calculate payout structures, and view isolated vendor sales.'}
              {activeTab === 'finance' && 'Generate FBR-compliant tax forms, export complete reports, and balance operational sheets.'}
              {activeTab === 'apps_themes' && 'Browse premium eCommerce features, integrate add-ons, or swap templates instantly.'}
            </p>
          </div>
          
          {activeTab === 'overview' && (
            <div className="flex gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold font-sans bg-emerald-50 text-emerald-800 border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Node Sync Active
              </span>
            </div>
          )}
        </div>
      )}

      {/* ==================== OVERVIEW TAB ==================== */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-fade-in" id="tab-overview-content">
          
          {/* Main KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Sales */}
            <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-gray-500 font-sans uppercase">Total Sales Revenue</span>
                <TrendingUp className="w-4 h-4 text-emerald-500" />
              </div>
              <h3 className="text-xl md:text-2xl font-black text-gray-900 font-sans">Rs. {kpis.totalSales.toLocaleString()}</h3>
              <p className="text-[10px] text-gray-400 font-mono">Excluding cancelled/returned orders</p>
            </div>

            {/* Total Orders */}
            <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-gray-500 font-sans uppercase">Total Store Orders</span>
                <ShoppingBag className="w-4 h-4 text-indigo-600" />
              </div>
              <h3 className="text-xl md:text-2xl font-black text-gray-900 font-sans">{kpis.totalOrders}</h3>
              <p className="text-[10px] text-gray-400 font-mono">All checkout transactions</p>
            </div>

            {/* Operating Expenses */}
            <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-gray-500 font-sans uppercase">Operating Expenses</span>
                <XCircle className="w-4 h-4 text-red-500" />
              </div>
              <h3 className="text-xl md:text-2xl font-black text-gray-900 font-sans">Rs. {kpis.totalOperatingExpenses.toLocaleString()}</h3>
              <p className="text-[10px] text-red-500 font-semibold font-sans">Meta/TikTok Ads, rent, packing</p>
            </div>

            {/* Actual Net Profit */}
            <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-1.5 bg-linear-to-br from-indigo-50/10 to-slate-50/10 border-indigo-100/50">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-indigo-700 font-sans uppercase">Actual Net Profit</span>
                <DollarSign className="w-4 h-4 text-indigo-600" />
              </div>
              <h3 className="text-xl md:text-2xl font-black text-indigo-900 font-sans">Rs. {kpis.netProfit.toLocaleString()}</h3>
              <p className="text-[10px] text-indigo-700 font-medium font-sans">Calculated: Sales - COGS - Expenses</p>
            </div>

          </div>

          {/* Detailed Pipeline Status Row */}
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-3xs space-y-4">
            <h4 className="text-xs font-bold text-gray-500 font-mono uppercase tracking-wider">COD Fulfillment Funnel</h4>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
              <div className="p-3 border border-gray-100 rounded-lg text-center space-y-1">
                <span className="text-[10px] font-bold text-gray-400 font-mono block">PENDING VERIFY</span>
                <span className="text-lg font-extrabold text-amber-600 block">{kpis.pendingOrders}</span>
              </div>
              <div className="p-3 border border-gray-100 rounded-lg text-center space-y-1">
                <span className="text-[10px] font-bold text-gray-400 font-mono block">CONFIRMED</span>
                <span className="text-lg font-extrabold text-blue-600 block">{kpis.confirmedOrders}</span>
              </div>
              <div className="p-3 border border-gray-100 rounded-lg text-center space-y-1">
                <span className="text-[10px] font-bold text-gray-400 font-mono block">PACKED FLYERS</span>
                <span className="text-lg font-extrabold text-purple-600 block">{kpis.packedOrders}</span>
              </div>
              <div className="p-3 border border-gray-100 rounded-lg text-center space-y-1">
                <span className="text-[10px] font-bold text-gray-400 font-mono block">IN TRANSIT</span>
                <span className="text-lg font-extrabold text-indigo-600 block">{kpis.shippedOrders}</span>
              </div>
              <div className="p-3 border border-gray-100 rounded-lg text-center space-y-1">
                <span className="text-[10px] font-bold text-gray-400 font-mono block">DELIVERED</span>
                <span className="text-lg font-extrabold text-emerald-600 block">{kpis.deliveredOrders}</span>
              </div>
              <div className="p-3 border border-gray-100 rounded-lg text-center space-y-1 bg-red-50/20 border-red-100/50">
                <span className="text-[10px] font-bold text-red-400 font-mono block">RETURNS ({kpis.returnRate}%)</span>
                <span className="text-lg font-extrabold text-red-600 block">{kpis.returnedOrders}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Sales Graph - Custom responsive SVG */}
            <div className="lg:col-span-8 bg-white p-6 rounded-xl border border-gray-100 shadow-3xs space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-sm font-bold text-gray-800">Operational Cashflow Dynamics</h4>
                  <p className="text-[10px] text-gray-400 font-sans">Fulfillment performance relative to customer return trends</p>
                </div>
                <span className="text-xs bg-gray-100 px-2 py-0.5 rounded font-bold font-mono">Past 7 Days</span>
              </div>

              {/* Graphical representation of sales vs expenses */}
              <div className="h-48 w-full border-b border-gray-100 relative pt-4 flex items-end justify-between">
                
                {/* Horizontal grid lines */}
                <div className="absolute inset-x-0 top-1/4 border-t border-gray-100/50"></div>
                <div className="absolute inset-x-0 top-2/4 border-t border-gray-100/50"></div>
                <div className="absolute inset-x-0 top-3/4 border-t border-gray-100/50"></div>

                {/* Bars representing daily sales and expenses */}
                {[
                  { day: 'Mon', sales: 12000, expenses: 4000 },
                  { day: 'Tue', sales: 18000, expenses: 6000 },
                  { day: 'Wed', sales: 8500, expenses: 3000 },
                  { day: 'Thu', sales: 25000, expenses: 12000 },
                  { day: 'Fri', sales: 14000, expenses: 5000 },
                  { day: 'Sat', sales: 32000, expenses: 15000 },
                  { day: 'Sun', sales: 21000, expenses: 8000 }
                ].map((item, idx) => {
                  const salesHeight = (item.sales / 35000) * 100;
                  const expHeight = (item.expenses / 35000) * 100;
                  return (
                    <div key={idx} className="flex flex-col items-center flex-1 h-full justify-end group cursor-pointer relative">
                      {/* Tooltip */}
                      <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 bg-gray-900 text-white text-[9px] p-1.5 rounded-sm pointer-events-none z-10 space-y-0.5 font-mono">
                        <div>Sales: Rs. {item.sales}</div>
                        <div>Exp: Rs. {item.expenses}</div>
                      </div>

                      {/* Bar stacks */}
                      <div className="w-6 flex gap-0.5 items-end h-full">
                        <div style={{ height: `${salesHeight}%` }} className="bg-indigo-600 hover:opacity-85 w-2.5 rounded-t-xs transition-all"></div>
                        <div style={{ height: `${expHeight}%` }} className="bg-red-400 hover:opacity-85 w-2.5 rounded-t-xs transition-all"></div>
                      </div>
                      <span className="text-[10px] font-mono font-semibold text-gray-400 mt-2 block">{item.day}</span>
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-4 items-center justify-center text-xs font-semibold">
                <div className="flex items-center gap-1.5 text-gray-600"><span className="w-3 h-3 bg-indigo-600 rounded-xs"></span> COD Sales Revenue</div>
                <div className="flex items-center gap-1.5 text-gray-600"><span className="w-3 h-3 bg-red-400 rounded-xs"></span> Operational Expenses</div>
              </div>
            </div>

            {/* Expenses Distribution list */}
            <div className="lg:col-span-4 bg-white p-6 rounded-xl border border-gray-100 shadow-3xs space-y-4">
              <h4 className="text-sm font-bold text-gray-800">Operational Outflow Structure</h4>
              <div className="space-y-3.5">
                {expensesDistribution.map((item, idx) => {
                  const totalExp = kpis.totalOperatingExpenses || 1;
                  const percentage = Math.round((item.value / totalExp) * 100);
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between items-center text-xs font-semibold">
                        <span className="text-gray-600 font-sans">{item.name}</span>
                        <span className="text-gray-900 font-mono">Rs. {item.value.toLocaleString()} ({percentage}%)</span>
                      </div>
                      <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                        <div style={{ width: `${percentage}%` }} className="bg-indigo-600 h-full"></div>
                      </div>
                    </div>
                  );
                })}

                {expensesDistribution.length === 0 && (
                  <p className="text-xs text-gray-400 text-center py-10">No operational expenses added yet.</p>
                )}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ==================== ORDERS TAB ==================== */}
      {activeTab === 'orders' && (
        <div className="space-y-4 animate-fade-in" id="tab-orders-content">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center bg-white p-4 rounded-xl border border-gray-100 shadow-3xs">
            <div className="flex gap-2 flex-1 max-w-md">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search by order #, phone, customer..."
                  className="w-full pl-9 pr-4 py-1.5 border border-gray-200 rounded-lg text-xs font-sans focus:outline-hidden focus:border-indigo-500"
                />
              </div>
              <select
                value={orderFilterStatus}
                onChange={(e) => setOrderFilterStatus(e.target.value)}
                className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:outline-hidden"
              >
                <option value="all">All Statuses</option>
                <option value="returns">🔄 Return/Exchange Registry</option>
                <option value="pending">Pending confirmation</option>
                <option value="confirmed">Confirmed</option>
                <option value="packed">Packed</option>
                <option value="shipped">In Transit (Courier)</option>
                <option value="delivered">Delivered</option>
                <option value="returned">Returned</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            
            <div className="text-[10px] font-bold text-gray-400 font-mono uppercase tracking-wide self-center">
              Viewing {filteredOrders.length} of {orders.length} orders
            </div>
          </div>

          {/* Orders Table */}
          <div className="bg-white border border-gray-200/80 rounded-xl overflow-hidden shadow-3xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-[10px] font-bold text-gray-500 font-mono uppercase tracking-wider">
                  <th className="p-4">Order #</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">City</th>
                  <th className="p-4">Items / Total</th>
                  <th className="p-4">Verify Status</th>
                  <th className="p-4">Courier / Waybill</th>
                  <th className="p-4">Fulfillment State</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
                {filteredOrders.map(order => (
                  <tr key={order.id} className="hover:bg-gray-50/50 transition-all">
                    <td className="p-4">
                      <div className="font-bold font-mono text-gray-900 flex items-center gap-1.5">
                        {order.orderNumber}
                        {order.returnRequest && (
                          <span className={`px-1.5 py-0.5 rounded-sm text-[8px] font-black uppercase tracking-wider font-mono ${
                            order.returnRequest.type === 'exchange' ? 'bg-indigo-100 text-indigo-800 border border-indigo-200' : 'bg-rose-100 text-rose-800 border border-rose-200'
                          }`} title={`Active ${order.returnRequest.type} request`}>
                            {order.returnRequest.type === 'exchange' ? 'EXCH' : 'RET'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="font-semibold text-gray-800">{order.customerName}</div>
                      <div className="text-[10px] text-gray-400 font-mono">{order.customerPhone}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-semibold">{order.city}</div>
                      <div className="text-[10px] text-gray-400 font-sans">{order.province}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-medium text-gray-800 truncate max-w-xs">{order.items.map(i => `${i.productTitle} (x${i.quantity})`).join(', ')}</div>
                      <div className="font-bold text-indigo-600 font-mono mt-0.5">Rs. {order.totalAmount.toLocaleString()}</div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        order.confirmationStatus === 'confirmed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                        order.confirmationStatus === 'called' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                        order.confirmationStatus === 'whatsapp_sent' ? 'bg-teal-50 text-teal-700 border border-teal-100' :
                        order.confirmationStatus === 'no_response' ? 'bg-yellow-50 text-yellow-700 border border-yellow-100' :
                        order.confirmationStatus === 'fake_order' ? 'bg-red-50 text-red-700 border border-red-100' :
                        'bg-gray-50 text-gray-500 border border-gray-150'
                      }`}>
                        {order.confirmationStatus}
                      </span>
                    </td>
                    <td className="p-4">
                      {order.courier.name !== 'None' ? (
                        <div className="space-y-0.5">
                          <span className="font-bold text-blue-900 text-[11px] block">{order.courier.name}</span>
                          <span className="font-mono text-[10px] text-gray-500 block">{order.courier.trackingNumber}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400 font-sans text-[11px]">Unbooked</span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        order.status === 'completed' || order.status === 'delivered' ? 'bg-emerald-100 text-emerald-800' :
                        order.status === 'shipped' ? 'bg-indigo-100 text-indigo-800' :
                        order.status === 'packed' ? 'bg-purple-100 text-purple-800' :
                        order.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                        order.status === 'returned' ? 'bg-red-100 text-red-800' :
                        order.status === 'cancelled' ? 'bg-gray-100 text-gray-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="px-3 py-1 bg-gray-100 hover:bg-indigo-600 hover:text-white rounded text-[11px] font-bold text-gray-700 transition-all cursor-pointer"
                      >
                        Inspect / Dispatch
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-gray-400">
                      No matching checkout logs found in multi-tenant segment.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== PRODUCTS TAB ==================== */}
      {activeTab === 'products' && (
        <div className="space-y-4 animate-fade-in" id="tab-products-content">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center bg-white p-4 rounded-xl border border-gray-100 shadow-3xs">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search products by title, SKU..."
                className="w-full pl-9 pr-4 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-hidden"
              />
            </div>
            <button
              id="btn-add-product"
              onClick={() => setShowAddProductModal(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              Add Product
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map(p => (
              <div key={p.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-3xs flex flex-col justify-between">
                <div>
                  <div className="aspect-video bg-gray-100 relative overflow-hidden">
                    <img src={p.images[0]} className="w-full h-full object-cover" />
                    {p.stock < 10 && (
                      <div className="absolute top-2.5 right-2.5 bg-red-500 text-white text-[10px] font-bold font-mono px-2 py-0.5 rounded flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> LOW STOCK
                      </div>
                    )}
                  </div>
                  
                  <div className="p-4 space-y-2">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <span className="text-[9px] font-bold font-mono uppercase bg-gray-100 px-1.5 py-0.5 rounded text-gray-500">{p.category}</span>
                        <h4 className="text-sm font-bold text-gray-800 mt-1 line-clamp-1">{p.title}</h4>
                      </div>
                      <span className="text-sm font-black text-indigo-600 font-mono shrink-0">Rs. {p.price.toLocaleString()}</span>
                    </div>

                    <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{p.description}</p>

                    <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-gray-100 text-[10px] font-mono text-gray-500">
                      <div>
                        <span className="block font-bold text-gray-700">{p.stock}</span>
                        <span>Total Stock</span>
                      </div>
                      <div>
                        <span className="block font-bold text-gray-700">{p.availableStock}</span>
                        <span>Available</span>
                      </div>
                      <div>
                        <span className="block font-bold text-indigo-600">{p.reservedStock}</span>
                        <span>Reserved</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs">
                  <span className="font-mono text-gray-400">SKU: {p.sku}</span>
                  <span className="font-semibold text-gray-700">Sales: {p.salesCount || 0} units</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== CUSTOMERS TAB ==================== */}
      {activeTab === 'customers' && (
        <div className="bg-white border border-gray-200/80 rounded-xl overflow-hidden shadow-3xs animate-fade-in" id="tab-customers-content">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-[10px] font-bold text-gray-500 font-mono uppercase tracking-wider">
                <th className="p-4">Customer Details</th>
                <th className="p-4">WhatsApp contact</th>
                <th className="p-4">Address</th>
                <th className="p-4">LifeTime Value (LTV)</th>
                <th className="p-4">Total Orders Placed</th>
                <th className="p-4">Returned Shipments</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
              {customers.map(cust => (
                <tr key={cust.id} className="hover:bg-gray-50/50 transition-all">
                  <td className="p-4">
                    <div className="font-bold text-gray-800">{cust.name}</div>
                    <div className="text-[10px] text-gray-400 font-mono">{cust.email}</div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1.5 text-emerald-600 font-semibold font-mono">
                      <MessageSquare className="w-3.5 h-3.5" />
                      +{cust.whatsapp}
                    </div>
                  </td>
                  <td className="p-4 max-w-xs">
                    {cust.addresses[0] ? (
                      <div>
                        <div className="truncate font-medium">{cust.addresses[0].address}</div>
                        <div className="text-[10px] text-gray-400 font-sans">{cust.addresses[0].city}, {cust.addresses[0].province}</div>
                      </div>
                    ) : (
                      <span className="text-gray-400">No address recorded</span>
                    )}
                  </td>
                  <td className="p-4 font-bold text-gray-900 font-mono">Rs. {cust.lifetimeValue.toLocaleString()}</td>
                  <td className="p-4 font-semibold font-mono text-center">{cust.orderCount}</td>
                  <td className="p-4">
                    {cust.returnCount > 0 ? (
                      <span className="px-2 py-0.5 bg-red-100 text-red-800 rounded text-[10px] font-bold font-mono flex items-center gap-1 w-fit">
                        <AlertTriangle className="w-3 h-3" /> {cust.returnCount} Return(s)
                      </span>
                    ) : (
                      <span className="text-emerald-600 font-semibold font-mono">0 Returns</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ==================== EXPENSES TAB ==================== */}
      {activeTab === 'expenses' && (
        <div className="space-y-4 animate-fade-in" id="tab-expenses-content">
          <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-100 shadow-3xs">
            <div>
              <h4 className="text-sm font-bold text-gray-800">Operational Expenses Logs</h4>
              <p className="text-[10px] text-gray-400 font-sans">Meta Pixel & TikTok Ad spend totals can be manually entered here.</p>
            </div>
            <button
              onClick={() => setShowAddExpenseModal(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              Add Outflow Log
            </button>
          </div>

          <div className="bg-white border border-gray-200/80 rounded-xl overflow-hidden shadow-3xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-[10px] font-bold text-gray-500 font-mono uppercase tracking-wider">
                  <th className="p-4">Expense Category</th>
                  <th className="p-4">Amount (Rs.)</th>
                  <th className="p-4">Log Date</th>
                  <th className="p-4">Fulfillment Details</th>
                  <th className="p-4 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
                {expenses.map(exp => (
                  <tr key={exp.id} className="hover:bg-gray-50/50 transition-all">
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        exp.category.includes('Ads') ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                        exp.category === 'Courier Charges' ? 'bg-yellow-50 text-yellow-700 border border-yellow-100' :
                        exp.category === 'Rent' || exp.category === 'Salaries' ? 'bg-purple-50 text-purple-700 border border-purple-100' :
                        'bg-gray-50 text-gray-500 border border-gray-150'
                      }`}>
                        {exp.category}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-gray-950 font-mono">Rs. {exp.amount.toLocaleString()}</td>
                    <td className="p-4 font-mono text-gray-500">{exp.date}</td>
                    <td className="p-4 font-medium text-gray-600 italic">"{exp.description || 'No description provided'}"</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDeleteExpense(exp.id)}
                        className="p-1 text-red-500 hover:bg-red-50 hover:text-red-600 rounded transition-all cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== ORDER INSPECT MODAL ==================== */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto animate-fade-in" id="order-inspect-modal">
          <div className="bg-white rounded-xl border border-gray-200 p-6 w-full max-w-4xl shadow-xl space-y-6 max-h-[90vh] overflow-y-auto">
            
            {/* Header */}
            <div className="flex justify-between items-start border-b border-gray-100 pb-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="text-base font-black text-gray-900 font-mono">Fulfillment Center: {selectedOrder.orderNumber}</h3>
                  <span className="text-[10px] font-mono text-gray-400 bg-gray-100 px-2 py-0.5 rounded font-bold">{selectedOrder.date.substring(0, 10)}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Province: {selectedOrder.province} | City: {selectedOrder.city} | Area: {selectedOrder.area}</p>
              </div>
              <button 
                onClick={() => setSelectedOrder(null)}
                className="text-gray-400 hover:text-gray-900 text-lg font-bold font-mono cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Flow verification, Order items, invoice */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Manual Customer Verification */}
                <div className="bg-amber-50/25 border border-amber-200/60 p-4 rounded-xl space-y-3">
                  <h4 className="text-xs font-bold text-amber-900 font-sans uppercase tracking-wide flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-amber-700" />
                    Customer Verification Pipeline (Cash on Delivery)
                  </h4>
                  <p className="text-[11px] text-amber-800 leading-relaxed font-sans">
                    Call this customer or send a WhatsApp reminder to confirm their address details and verify they want to proceed before booking the courier.
                  </p>
                  
                  <div className="flex flex-wrap gap-2 pt-1">
                    <a
                      href={`tel:${selectedOrder.customerPhone}`}
                      onClick={() => handleVerifyCustomer(selectedOrder.id, 'called')}
                      className="px-3 py-1.5 bg-white border border-amber-200 text-amber-800 rounded-lg text-xs font-bold flex items-center gap-1 hover:bg-amber-50/50 transition-all"
                    >
                      <Phone className="w-3.5 h-3.5 text-amber-600" /> Call Customer
                    </a>
                    <a
                      href={`https://wa.me/${selectedOrder.customerWhatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleVerifyCustomer(selectedOrder.id, 'whatsapp_sent')}
                      className="px-3 py-1.5 bg-white border border-emerald-200 text-emerald-800 rounded-lg text-xs font-bold flex items-center gap-1 hover:bg-emerald-50/30 transition-all"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-600" /> WhatsApp Template
                    </a>
                    <button
                      onClick={() => handleVerifyCustomer(selectedOrder.id, 'confirmed')}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" /> Mark Confirmed
                    </button>
                    <button
                      onClick={() => handleVerifyCustomer(selectedOrder.id, 'fake_order')}
                      className="px-3 py-1.5 bg-red-50 border border-red-100 hover:bg-red-100 text-red-700 rounded-lg text-xs font-bold transition-all cursor-pointer"
                    >
                      Mark Fake Order
                    </button>
                  </div>
                </div>

                {/* Courier Booking API Segment */}
                {selectedOrder.status !== 'shipped' && selectedOrder.status !== 'completed' && selectedOrder.status !== 'delivered' && selectedOrder.status !== 'returned' && (
                  <div className="bg-blue-50/35 border border-blue-200/50 p-4 rounded-xl space-y-3.5">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-bold text-blue-950 font-mono uppercase tracking-wide flex items-center gap-1.5">
                        <Truck className="w-4 h-4 text-blue-700 animate-bounce" />
                        SIMULATE COURIER API MANIFESTATION
                      </h4>
                      {store.selectedCourierPartner && store.selectedCourierPartner !== 'None' && (
                        <span className="bg-indigo-100 text-indigo-800 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border border-indigo-200 uppercase">
                          Default: {store.selectedCourierPartner}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-blue-800 leading-relaxed font-sans">
                      Select courier company to dispatch the COD package. This creates a shipment in the respective courier portal via API and updates COD collection reports.
                    </p>
 
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <button
                          onClick={() => handleBookCourier(selectedOrder.id, 'PostEx')}
                          className={`w-full py-2 px-3 text-white font-sans font-bold text-xs rounded-lg transition-all shadow-xs cursor-pointer ${
                            store.selectedCourierPartner === 'PostEx'
                              ? 'bg-indigo-600 hover:bg-indigo-700 ring-2 ring-indigo-200'
                              : 'bg-indigo-500 hover:bg-indigo-600 opacity-90'
                          }`}
                        >
                          Book via PostEx COD {store.selectedCourierPartner === 'PostEx' ? '⭐' : ''}
                        </button>
                        <span className="block text-[9px] text-center font-mono text-gray-400">
                          {store.postExApiKey ? '🔒 Connected (Live API Mode)' : '⚠️ Sandbox Simulated Mode'}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <button
                          onClick={() => handleBookCourier(selectedOrder.id, 'Leopard Courier')}
                          className={`w-full py-2 px-3 text-white font-sans font-bold text-xs rounded-lg transition-all shadow-xs cursor-pointer ${
                            store.selectedCourierPartner === 'Leopard Courier'
                              ? 'bg-blue-600 hover:bg-blue-700 ring-2 ring-blue-200'
                              : 'bg-blue-500 hover:bg-blue-600 opacity-90'
                          }`}
                        >
                          Book via Leopards API {store.selectedCourierPartner === 'Leopard Courier' ? '⭐' : ''}
                        </button>
                        <span className="block text-[9px] text-center font-mono text-gray-400">
                          {store.leopardApiKey ? `🔒 Live (Shipper ID: ${store.leopardShipperId || 'Demo'})` : '⚠️ Sandbox Simulated Mode'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Items and Totals */}
                <div className="space-y-3.5">
                  <h4 className="text-xs font-bold text-gray-500 font-mono uppercase">Ordered Items</h4>
                  <div className="space-y-2">
                    {selectedOrder.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-gray-50/50 p-3 rounded-lg border border-gray-100">
                        <div className="flex items-center gap-3">
                          <img src={item.image} className="w-10 h-10 object-cover rounded bg-white border border-gray-100 shrink-0" />
                          <div>
                            <span className="font-semibold text-gray-900 text-xs block">{item.productTitle}</span>
                            {item.variantTitle && <span className="text-[10px] text-gray-400 font-mono block">{item.variantTitle}</span>}
                          </div>
                        </div>
                        <span className="text-xs font-bold text-gray-800 font-mono">Rs. {item.price.toLocaleString()} x {item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-gray-100 pt-3 space-y-1 text-xs text-right text-gray-500 font-sans">
                    <div>Subtotal: <span className="font-mono text-gray-900 font-semibold">Rs. {selectedOrder.subtotal.toLocaleString()}</span></div>
                    <div>Shipping Charges: <span className="font-mono text-gray-900 font-semibold">Rs. {selectedOrder.shippingCharges.toLocaleString()}</span></div>
                    {selectedOrder.discountAmount > 0 && <div className="text-indigo-600">Discounts Applied: <span className="font-mono font-bold">- Rs. {selectedOrder.discountAmount.toLocaleString()}</span></div>}
                    <div className="text-sm font-bold text-gray-950 mt-1">Total COD Amount: <span className="font-mono text-indigo-600 text-base font-black">Rs. {selectedOrder.totalAmount.toLocaleString()}</span></div>
                  </div>
                </div>

                {/* 🔄 Returns & Exchanges Segment */}
                <div className="bg-slate-50 border border-slate-200 p-5 rounded-xl space-y-4 shadow-3xs">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                    <h4 className="text-xs font-bold text-slate-800 font-mono uppercase tracking-wide flex items-center gap-1.5">
                      <RefreshCw className="w-4 h-4 text-slate-600 animate-spin-slow" />
                      RETURNS & EXCHANGES OPERATOR
                    </h4>
                    {selectedOrder.returnRequest && (
                      <span className={`text-[10px] font-mono font-black px-2 py-0.5 rounded uppercase ${
                        selectedOrder.returnRequest.type === 'exchange' ? 'bg-indigo-100 text-indigo-800 border border-indigo-200' : 'bg-rose-100 text-rose-800 border border-rose-200'
                      }`}>
                        {selectedOrder.returnRequest.type} request
                      </span>
                    )}
                  </div>

                  {/* CASE 1: No Return Request has been registered yet */}
                  {!selectedOrder.returnRequest && !isInitiatingReturn && (
                    <div className="space-y-3">
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        Initiate reverse logistics, product exchanges, or issue store credit/refund logs for returned or refused Cash on Delivery shipments.
                      </p>
                      <button
                        onClick={() => setIsInitiatingReturn(true)}
                        className="w-full py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> File New Return / Exchange
                      </button>
                    </div>
                  )}

                  {/* CASE 2: Creation Form is Active */}
                  {isInitiatingReturn && (
                    <div className="space-y-4 text-xs">
                      {/* Return/Exchange Type Toggles */}
                      <div>
                        <span className="block font-semibold text-slate-700 mb-1.5">Select Request Type</span>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setReturnType('return')}
                            className={`py-1.5 px-3 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                              returnType === 'return'
                                ? 'bg-rose-50 border-rose-300 text-rose-800 ring-2 ring-rose-100'
                                : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            🔄 Return & Refund
                          </button>
                          <button
                            type="button"
                            onClick={() => setReturnType('exchange')}
                            className={`py-1.5 px-3 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                              returnType === 'exchange'
                                ? 'bg-indigo-50 border-indigo-300 text-indigo-800 ring-2 ring-indigo-100'
                                : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            <ArrowLeftRight className="w-3.5 h-3.5 inline mr-1" /> Product Exchange
                          </button>
                        </div>
                      </div>

                      {/* Select Items to Return */}
                      <div className="space-y-2">
                        <span className="block font-semibold text-slate-700">Select Items to Return</span>
                        <div className="space-y-2 bg-white border border-slate-200 rounded-lg p-3 max-h-48 overflow-y-auto">
                          {selectedOrder.items.map((item, idx) => {
                            const key = item.variantId ? `${item.productId}-${item.variantId}` : item.productId;
                            const isChecked = returnSelectedItems[key]?.selected || false;
                            const currentQty = returnSelectedItems[key]?.quantity || 1;

                            return (
                              <div key={idx} className="flex items-center justify-between gap-3 p-1.5 border-b border-gray-100 last:border-0">
                                <div className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={(e) => {
                                      const updated = { ...returnSelectedItems };
                                      updated[key] = { ...updated[key], selected: e.target.checked };
                                      setReturnSelectedItems(updated);

                                      let refundSum = 0;
                                      selectedOrder.items.forEach((it) => {
                                        const itKey = it.variantId ? `${it.productId}-${it.variantId}` : it.productId;
                                        if (itKey === key ? e.target.checked : updated[itKey]?.selected) {
                                          refundSum += it.price * (itKey === key ? currentQty : (updated[itKey]?.quantity || 1));
                                        }
                                      });
                                      setReturnRefundAmount(refundSum);
                                    }}
                                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5 cursor-pointer"
                                  />
                                  <div className="text-[11px]">
                                    <span className="font-semibold block text-slate-800">{item.productTitle}</span>
                                    {item.variantTitle && <span className="text-[9px] text-gray-400 font-mono block">{item.variantTitle}</span>}
                                  </div>
                                </div>

                                {isChecked && (
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[9px] text-gray-400 font-mono">Qty:</span>
                                    <select
                                      value={currentQty}
                                      onChange={(e) => {
                                        const val = Number(e.target.value);
                                        const updated = { ...returnSelectedItems };
                                        updated[key] = { ...updated[key], quantity: val };
                                        setReturnSelectedItems(updated);

                                        let refundSum = 0;
                                        selectedOrder.items.forEach((it) => {
                                          const itKey = it.variantId ? `${it.productId}-${it.variantId}` : it.productId;
                                          if (updated[itKey]?.selected) {
                                            refundSum += it.price * (itKey === key ? val : (updated[itKey]?.quantity || 1));
                                          }
                                        });
                                        setReturnRefundAmount(refundSum);
                                      }}
                                      className="py-0.5 px-1 bg-white border border-gray-200 rounded text-[10px] font-bold focus:outline-hidden"
                                    >
                                      {Array.from({ length: item.quantity }, (_, i) => i + 1).map((q) => (
                                        <option key={q} value={q}>{q}</option>
                                      ))}
                                    </select>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Reason & Comments */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">Return Reason</label>
                          <select
                            value={returnReason}
                            onChange={(e) => setReturnReason(e.target.value as any)}
                            className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg focus:outline-hidden text-xs"
                          >
                            <option value="wrong_size">Wrong Size / Fit</option>
                            <option value="damaged">Damaged on Arrival</option>
                            <option value="not_as_described">Not as Described</option>
                            <option value="defective">Defective / Faulty</option>
                            <option value="other">Other Reason</option>
                          </select>
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">Refund Amount (Rs.)</label>
                          <input
                            type="number"
                            disabled={returnType !== 'return'}
                            value={returnRefundAmount}
                            onChange={(e) => setReturnRefundAmount(Number(e.target.value))}
                            className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg focus:outline-hidden font-mono text-xs disabled:bg-slate-100 disabled:text-slate-400"
                            placeholder="Rs."
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Reason Details / Comments</label>
                        <textarea
                          rows={2}
                          value={returnReasonDetails}
                          onChange={(e) => setReturnReasonDetails(e.target.value)}
                          placeholder="e.g. Fabric color doesn't match images, sleeves are too short."
                          className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg focus:outline-hidden text-xs"
                        />
                      </div>

                      {/* EXCHANGE ITEMS SELECTION */}
                      {returnType === 'exchange' && (
                        <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-3 space-y-2.5">
                          <span className="block font-bold text-indigo-950 text-[11px] uppercase tracking-wider">📦 Selected Exchange Replacement Items</span>
                          
                          {/* Search products for exchange */}
                          <div className="relative">
                            <input
                              type="text"
                              value={exchangeSearchQuery}
                              onChange={(e) => setExchangeSearchQuery(e.target.value)}
                              placeholder="Search catalog for replacement product..."
                              className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:outline-hidden"
                            />
                            {exchangeSearchResults.length > 0 && (
                              <div className="absolute left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-md z-20 max-h-40 overflow-y-auto">
                                {exchangeSearchResults.map((prod) => (
                                  <div key={prod.id} className="p-2 border-b border-gray-50 last:border-b-0">
                                    <div className="flex justify-between items-center text-[11px]">
                                      <span className="font-semibold text-gray-800">{prod.title} (Rs. {prod.price})</span>
                                      {prod.variants.length === 0 ? (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            handleAddExchangeItem(prod);
                                            setExchangeSearchQuery('');
                                          }}
                                          className="px-2 py-0.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-bold text-[9px] cursor-pointer"
                                        >
                                          + Add
                                        </button>
                                      ) : null}
                                    </div>
                                    {prod.variants.length > 0 && (
                                      <div className="flex flex-wrap gap-1 mt-1">
                                        {prod.variants.map((v) => (
                                          <button
                                            key={v.id}
                                            type="button"
                                            onClick={() => {
                                              handleAddExchangeItem(prod, v.id, v.title);
                                              setExchangeSearchQuery('');
                                            }}
                                            className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded font-mono text-[9px] cursor-pointer"
                                          >
                                            {v.title} (+Rs. {v.price})
                                          </button>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* List of replacement items */}
                          <div className="space-y-1.5 max-h-36 overflow-y-auto">
                            {exchangeSelectedItems.length === 0 ? (
                              <p className="text-[10px] text-indigo-700/70 italic text-center py-2">No replacement items added yet.</p>
                            ) : (
                              exchangeSelectedItems.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center bg-white p-2 rounded-lg border border-indigo-100/60 text-[11px]">
                                  <div>
                                    <span className="font-semibold text-slate-800 block">{item.productTitle}</span>
                                    {item.variantTitle && <span className="text-[9px] text-gray-400 font-mono block">{item.variantTitle}</span>}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-indigo-700 font-mono">Rs. {item.price.toLocaleString()}</span>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveExchangeItem(item.productId, item.variantId)}
                                      className="text-red-500 hover:text-red-700 font-bold font-mono cursor-pointer"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      )}

                      {/* Action buttons */}
                      <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                        <button
                          type="button"
                          onClick={() => setIsInitiatingReturn(false)}
                          className="px-3.5 py-1.5 bg-white border border-gray-200 hover:bg-gray-50 text-slate-700 rounded-lg font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveReturnRequest}
                          className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold shadow-xs cursor-pointer"
                        >
                          Save Return Request
                        </button>
                      </div>
                    </div>
                  )}

                  {/* CASE 3: Active Return Request Details and Tracker */}
                  {selectedOrder.returnRequest && (
                    <div className="space-y-4 text-xs">
                      {/* Return Request Overview */}
                      <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3">
                        <div className="flex justify-between items-start text-[11px]">
                          <div>
                            <span className="text-gray-400 block font-mono text-[10px]">Reason</span>
                            <span className="font-bold text-slate-800 capitalize">{selectedOrder.returnRequest.reason.replace('_', ' ')}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-gray-400 block font-mono text-[10px]">Submitted At</span>
                            <span className="font-bold text-slate-800">{selectedOrder.returnRequest.createdAt.substring(0, 10)}</span>
                          </div>
                        </div>

                        {selectedOrder.returnRequest.reasonDetails && (
                          <div className="bg-slate-50 p-2.5 rounded-lg text-[11px] italic text-slate-600">
                            "{selectedOrder.returnRequest.reasonDetails}"
                          </div>
                        )}

                        <div className="space-y-1">
                          <span className="block text-[10px] font-mono text-gray-400 uppercase">Items to Return</span>
                          <div className="space-y-1">
                            {selectedOrder.returnRequest.items.map((item, idx) => (
                              <div key={idx} className="flex justify-between font-semibold text-slate-700 text-[11px]">
                                <span>{item.productTitle} {item.variantTitle ? `(${item.variantTitle})` : ''}</span>
                                <span className="font-mono">Rs. {item.price.toLocaleString()} x {item.quantity}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {selectedOrder.returnRequest.type === 'return' && (
                          <div className="border-t border-gray-100 pt-2 flex justify-between items-center text-[11px]">
                            <span className="font-bold text-slate-700">Total Refund Logged:</span>
                            <span className="font-bold font-mono text-rose-600 text-sm">Rs. {selectedOrder.returnRequest.refundAmount?.toLocaleString()}</span>
                          </div>
                        )}

                        {selectedOrder.returnRequest.type === 'exchange' && selectedOrder.returnRequest.exchangeItems && (
                          <div className="border-t border-gray-100 pt-2 space-y-1">
                            <span className="block text-[10px] font-mono text-gray-400 uppercase">Replacement Items Requested</span>
                            <div className="space-y-1">
                              {selectedOrder.returnRequest.exchangeItems.map((item, idx) => (
                                <div key={idx} className="flex justify-between font-semibold text-indigo-700 text-[11px]">
                                  <span>{item.productTitle} {item.variantTitle ? `(${item.variantTitle})` : ''}</span>
                                  <span className="font-mono">Rs. {item.price.toLocaleString()} x {item.quantity}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Request Status Badges / Stepper */}
                      <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-800">Return Request Status:</span>
                          <span className={`px-2 py-0.5 rounded font-bold font-mono text-[10px] border uppercase ${
                            selectedOrder.returnRequest.status === 'completed'
                              ? 'bg-emerald-100 border-emerald-200 text-emerald-800'
                              : selectedOrder.returnRequest.status === 'rejected'
                              ? 'bg-red-100 border-red-200 text-red-800'
                              : 'bg-amber-100 border-amber-200 text-amber-800'
                          }`}>
                            {selectedOrder.returnRequest.status}
                          </span>
                        </div>

                        {/* Request action controls */}
                        {selectedOrder.returnRequest.status === 'pending' && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleUpdateReturnRequestStatus(selectedOrder.id, 'approved')}
                              className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-3xs cursor-pointer"
                            >
                              Approve Request
                            </button>
                            <button
                              onClick={() => handleUpdateReturnRequestStatus(selectedOrder.id, 'rejected')}
                              className="flex-1 py-1.5 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-bold hover:bg-red-100/50 transition-all cursor-pointer"
                            >
                              Reject Request
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Reverse Logistics Tracking Module */}
                      {selectedOrder.returnRequest.status !== 'rejected' && (
                        <div className="bg-indigo-50/40 border border-indigo-100 rounded-xl p-4 space-y-3">
                          <h5 className="font-bold text-indigo-950 font-mono text-[11px] uppercase tracking-wide flex items-center gap-1.5">
                            <Truck className="w-4 h-4 text-indigo-600 animate-bounce" />
                            REVERSE LOGISTICS & PICKUP TRACKING
                          </h5>

                          {/* No Courier Booked Yet */}
                          {selectedOrder.returnRequest.reverseLogistics.courierName === 'None' ? (
                            <div className="space-y-2.5">
                              <p className="text-[10px] text-indigo-900/80 leading-relaxed">
                                Book a reverse courier manifest to send a rider to the customer's doorstep to pick up the returned items.
                              </p>
                              <div className="grid grid-cols-3 gap-2">
                                <button
                                  onClick={() => handleBookReverseCourier(selectedOrder.id, 'PostEx')}
                                  className="py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold rounded-lg transition-all shadow-3xs cursor-pointer"
                                >
                                  Book PostEx Rev
                                </button>
                                <button
                                  onClick={() => handleBookReverseCourier(selectedOrder.id, 'Leopard Courier')}
                                  className="py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold rounded-lg transition-all shadow-3xs cursor-pointer"
                                >
                                  Book Leopards Rev
                                </button>
                                <button
                                  onClick={() => handleBookReverseCourier(selectedOrder.id, 'TCS')}
                                  className="py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold rounded-lg transition-all shadow-3xs cursor-pointer"
                                >
                                  Book TCS Rev
                                </button>
                              </div>
                            </div>
                          ) : (
                            /* Courier Booked: Display Shipping Status and Simulation Controls */
                            <div className="space-y-3 bg-white p-3 rounded-lg border border-indigo-100/60">
                              <div className="flex justify-between items-center text-[11px]">
                                <div>
                                  <span className="text-gray-400 block font-mono text-[9px]">Courier Partner</span>
                                  <span className="font-bold text-slate-800">{selectedOrder.returnRequest.reverseLogistics.courierName}</span>
                                </div>
                                <div className="text-right">
                                  <span className="text-gray-400 block font-mono text-[9px]">Reverse Tracking ID</span>
                                  <span className="font-mono font-bold text-indigo-700">{selectedOrder.returnRequest.reverseLogistics.trackingNumber}</span>
                                </div>
                              </div>

                              <div className="flex justify-between items-center pt-2 border-t border-gray-100 text-[11px]">
                                <span className="font-bold text-slate-700">Parcel Transit Status:</span>
                                <span className="bg-indigo-100 text-indigo-800 text-[9px] font-bold font-mono px-1.5 py-0.5 rounded border border-indigo-200 uppercase">
                                  {selectedOrder.returnRequest.reverseLogistics.status}
                                </span>
                              </div>

                              {/* Simulate updates */}
                              {selectedOrder.returnRequest.reverseLogistics.status !== 'delivered' && (
                                <button
                                  onClick={() => handleSimulateReverseCourierUpdate(selectedOrder.id)}
                                  className="w-full mt-1 py-1 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded border border-slate-200 font-sans font-semibold text-[10px] flex items-center justify-center gap-1 cursor-pointer"
                                >
                                  <RefreshCw className="w-3 h-3 text-slate-600" /> Simulate Courier Pickup & Transit Steps
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Completing Return Requests */}
                      {selectedOrder.returnRequest.status !== 'completed' && (
                        <div className="bg-slate-100 p-4 rounded-xl border border-slate-200/80 space-y-3">
                          <h5 className="font-bold text-slate-800 font-mono text-[10px] uppercase">Processing Options</h5>
                          
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              id="restock-returned-items"
                              checked={restockReturnedItems}
                              onChange={(e) => setRestockReturnedItems(e.target.checked)}
                              className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer"
                            />
                            <label htmlFor="restock-returned-items" className="text-[11px] font-semibold text-slate-700 cursor-pointer select-none">
                              Restock returned products back into active inventory
                            </label>
                          </div>

                          <div className="flex gap-2 pt-1">
                            <button
                              onClick={() => handleCompleteReturnRequest(selectedOrder.id)}
                              className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" /> Complete Return & Sync
                            </button>
                            <button
                              onClick={() => handleCancelReturnRequest(selectedOrder.id)}
                              className="px-3.5 py-2 bg-white hover:bg-red-50 text-red-600 rounded-lg border border-red-200 text-xs font-bold transition-all cursor-pointer"
                              title="Delete request"
                            >
                              Reset Request
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

              </div>

              {/* Right Column: Workflow update, Order Timeline logs, Printable flyers */}
              <div className="lg:col-span-5 space-y-6 border-t lg:border-t-0 lg:border-l border-gray-100 pt-6 lg:pt-0 lg:pl-6">
                
                {/* Manual Fulfillment status workflow override */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-gray-500 font-mono uppercase">Fulfillment Manual Override</h4>
                  <select
                    value={selectedOrder.status}
                    onChange={(e) => handleUpdateOrderStatus(selectedOrder.id, e.target.value as any)}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white font-sans focus:outline-hidden"
                  >
                    <option value="pending">Pending Confirmation</option>
                    <option value="confirmed">Confirmed / Verified</option>
                    <option value="packed">Packed in flyer</option>
                    <option value="shipped">Shipped (In Transit)</option>
                    <option value="delivered">Delivered by Rider</option>
                    <option value="completed">Completed / COD Settled</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="returned">Returned (Refused)</option>
                  </select>
                </div>

                {/* Invoice and Flyer PDF simulation print buttons */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold text-gray-500 font-mono uppercase">Print center</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => alert(`Printing Sales Invoice for Order ${selectedOrder.orderNumber}`)}
                      className="p-2 border border-gray-200 hover:border-gray-400 rounded-lg text-xs font-semibold flex items-center gap-1 justify-center hover:bg-gray-50 transition-all cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> Print Invoice
                    </button>
                    <button
                      onClick={() => alert(`Printing Shipping Label / Waybill for Courier delivery`)}
                      className="p-2 border border-gray-200 hover:border-gray-400 rounded-lg text-xs font-semibold flex items-center gap-1 justify-center hover:bg-gray-50 transition-all cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" /> Packing Slip
                    </button>
                  </div>
                </div>

                {/* Timeline History log */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-gray-500 font-mono uppercase">Timeline logs ({selectedOrder.timeline.length})</h4>
                  <div className="space-y-3 max-h-56 overflow-y-auto pr-2">
                    {selectedOrder.timeline.map((event, idx) => (
                      <div key={event.id} className="relative pl-4 border-l border-indigo-500 text-[11px] leading-relaxed">
                        <span className="absolute left-[-4.5px] top-1 w-2.5 h-2.5 rounded-full bg-indigo-500 border-2 border-white"></span>
                        <div className="flex justify-between font-bold text-gray-800">
                          <span>{event.status.toUpperCase()}</span>
                          <span className="font-mono text-[9px] text-gray-400 font-normal">{event.date.substring(11, 16)}</span>
                        </div>
                        <p className="text-gray-500 italic">"{event.notes}"</p>
                        <span className="block text-[9px] text-gray-400 font-semibold mt-0.5">— operator: {event.operator}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>

          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddProductModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-xl border border-gray-200 p-6 w-full max-w-lg shadow-lg space-y-4">
            <div>
              <h4 className="text-base font-bold text-gray-900">Add New Product SKU</h4>
              <p className="text-xs text-gray-500">Add an catalog item in this store segment.</p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-600 mb-1">Product Title</label>
                <input
                  type="text"
                  value={newProduct.title}
                  onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-lg focus:outline-hidden"
                  placeholder="Zari Lawn Shirt"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">Category</label>
                  <input
                    type="text"
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">Brand Name</label>
                  <input
                    type="text"
                    value={newProduct.brand}
                    onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">Initial Stock</label>
                  <input
                    type="number"
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({ ...newProduct, stock: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">Price (Rs.)</label>
                  <input
                    type="number"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">Compare Price (Rs.)</label>
                  <input
                    type="number"
                    value={newProduct.compareAtPrice}
                    onChange={(e) => setNewProduct({ ...newProduct, compareAtPrice: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">Cost Per Item (Rs.)</label>
                  <input
                    type="number"
                    value={newProduct.costPerItem}
                    onChange={(e) => setNewProduct({ ...newProduct, costPerItem: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-600 mb-1">Demo Image Link</label>
                <input
                  type="text"
                  value={newProduct.images[0]}
                  onChange={(e) => setNewProduct({ ...newProduct, images: [e.target.value] })}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-lg focus:outline-hidden font-mono"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowAddProductModal(false)}
                className="flex-1 py-2 border border-gray-200 text-gray-600 rounded-lg font-semibold hover:bg-gray-50 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleAddProduct}
                className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold text-xs cursor-pointer"
              >
                Create SKU
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Expense Modal */}
      {showAddExpenseModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-xl border border-gray-200 p-6 w-full max-w-md shadow-lg space-y-4">
            <div>
              <h4 className="text-base font-bold text-gray-900">Log Operational Outflow</h4>
              <p className="text-xs text-gray-500 font-sans">Subtract ad-spend or local charges from net income.</p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-600 mb-1">Outflow Type</label>
                <select
                  value={newExpense.category}
                  onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value as any })}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-lg bg-white"
                >
                  <option value="Facebook Ads">Meta Campaigns / Facebook Ads</option>
                  <option value="TikTok Ads">TikTok Spark / Ads</option>
                  <option value="Google Ads">Google Search Ad Spend</option>
                  <option value="Courier Charges">Courier charges & Penalties</option>
                  <option value="Packaging">Flyer bags and Boxes</option>
                  <option value="Salaries">Fulfillment Staff salaries</option>
                  <option value="Rent">Warehouse Rental pro-rata</option>
                  <option value="Electricity">Electricity and utilities</option>
                  <option value="Internet">Internet and Nayatel bills</option>
                  <option value="Miscellaneous">Other Miscellaneous expenses</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-gray-600 mb-1">Amount Paid (Rs.)</label>
                <input
                  type="number"
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense({ ...newExpense, amount: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-600 mb-1">Expense Log Date</label>
                <input
                  type="date"
                  value={newExpense.date}
                  onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-600 mb-1">Fulfillment / Billing Notes</label>
                <input
                  type="text"
                  value={newExpense.description}
                  onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                  placeholder="e.g. Meta billing ID #99217"
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-lg"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowAddExpenseModal(false)}
                className="flex-1 py-2 border border-gray-200 text-gray-600 rounded-lg font-semibold hover:bg-gray-50 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleAddExpense}
                className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold text-xs cursor-pointer"
              >
                Log Outflow
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Local Pakistani Adaptations Extended Features Tabs */}
      {['pos', 'shipping', 'payments', 'crm', 'multivendor', 'finance', 'apps_themes'].includes(activeTab) && (
        <ExtendedShopifyFeatures
          store={store}
          products={products}
          orders={orders}
          customers={customers}
          expenses={expenses}
          onUpdateProducts={onUpdateProducts}
          onUpdateOrders={onUpdateOrders}
          onUpdateCustomers={onUpdateCustomers}
          onUpdateExpenses={onUpdateExpenses}
          activeFeatureTab={activeTab as any}
        />
      )}

    </div>
  );
}
