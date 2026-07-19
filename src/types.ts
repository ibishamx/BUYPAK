export type ThemePreset = 'Fashion' | 'Electronics' | 'Furniture' | 'Jewelry' | 'Cosmetics' | 'Books' | 'Grocery' | 'Luxury' | 'Modern' | 'Minimal';

export interface ColorPalette {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
  card: string;
  border: string;
}

export interface Section {
  id: string;
  type: 'announcement' | 'header' | 'hero' | 'featured_products' | 'collections' | 'flash_sale' | 'countdown' | 'testimonials' | 'gallery' | 'faqs' | 'contact' | 'footer';
  title: string;
  isHidden: boolean;
  settings: Record<string, any>;
}

export interface StoreTheme {
  id: string;
  name: string;
  preset: ThemePreset;
  colors: ColorPalette;
  fontSans: string;
  fontDisplay: string;
  borderRadius: string;
  headerStyle: 'classic' | 'centered' | 'minimal';
  footerStyle: 'detailed' | 'simple';
  sections: Section[];
}

export interface ProductVariant {
  id: string;
  title: string; // e.g. "Medium / Blue"
  price: number;
  sku: string;
  barcode?: string;
  stock: number;
  reservedStock: number;
  availableStock: number;
  damagedStock: number;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  costPerItem: number; // For net profit calculations
  images: string[];
  category: string;
  collection?: string;
  brand?: string;
  tags: string[];
  sku: string;
  barcode?: string;
  stock: number;
  availableStock: number;
  reservedStock: number;
  damagedStock: number;
  variants: ProductVariant[];
  status: 'draft' | 'published' | 'archived';
  seoTitle?: string;
  seoDescription?: string;
  salesCount: number;
}

export interface CustomerTimelineEvent {
  id: string;
  type: 'order_placed' | 'status_changed' | 'note_added' | 'message_sent' | 'call_logged';
  title: string;
  description: string;
  date: string;
  operator?: string;
}

export interface CustomerAddress {
  address: string;
  city: string;
  province: string;
  area?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  whatsapp: string;
  addresses: CustomerAddress[];
  notes: string;
  tags: string[];
  lifetimeValue: number;
  orderCount: number;
  returnCount: number;
  timeline: CustomerTimelineEvent[];
}

export interface OrderItem {
  productId: string;
  productTitle: string;
  variantId?: string;
  variantTitle?: string;
  quantity: number;
  price: number;
  costPerItem: number; // Persisted at checkout for profit accuracy
  image?: string;
}

export interface OrderTimelineEvent {
  id: string;
  status: string;
  date: string;
  notes: string;
  operator: string;
}

export interface ReturnRequestItem {
  productId: string;
  productTitle: string;
  variantId?: string;
  variantTitle?: string;
  quantity: number;
  price: number;
  image?: string;
}

export interface ReturnRequest {
  id: string;
  type: 'return' | 'exchange';
  reason: 'wrong_size' | 'damaged' | 'not_as_described' | 'defective' | 'other';
  reasonDetails?: string;
  items: ReturnRequestItem[];
  refundAmount?: number;
  exchangeItems?: ReturnRequestItem[];
  status: 'pending' | 'approved' | 'rejected' | 'picked_up' | 'received' | 'completed';
  reverseLogistics: {
    courierName: 'PostEx' | 'Leopard Courier' | 'TCS' | 'None';
    trackingNumber?: string;
    status: 'pending' | 'manifested' | 'picked_up' | 'in_transit' | 'delivered' | 'returned' | 'failed';
    labelUrl?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  date: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerWhatsapp: string;
  province: string;
  city: string;
  area: string;
  address: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  shippingCharges: number;
  discountAmount: number;
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'packed' | 'ready_dispatch' | 'shipped' | 'delivered' | 'completed' | 'cancelled' | 'returned' | 'refund_pending' | 'refunded';
  confirmationStatus: 'pending' | 'called' | 'whatsapp_sent' | 'confirmed' | 'fake_order' | 'no_response';
  courier: {
    name: 'PostEx' | 'Leopard Courier' | 'TCS' | 'None';
    trackingNumber?: string;
    shipmentId?: string;
    labelUrl?: string;
    status: 'pending' | 'manifested' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'returned' | 'failed';
  };
  internalNotes?: string;
  timeline: OrderTimelineEvent[];
  returnRequest?: ReturnRequest;
}

export type ExpenseCategory = 
  | 'Facebook Ads'
  | 'TikTok Ads'
  | 'Google Ads'
  | 'Courier Charges'
  | 'Packaging'
  | 'Salaries'
  | 'Electricity'
  | 'Rent'
  | 'Internet'
  | 'Miscellaneous';

export interface Expense {
  id: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  description: string;
}

export interface AutomationRule {
  id: string;
  title: string;
  trigger: 'order_created' | 'status_confirmed' | 'status_packed' | 'low_stock' | 'order_delivered';
  action: 'send_whatsapp' | 'create_postex_shipment' | 'create_leopard_shipment' | 'request_review_email';
  isActive: boolean;
  config: Record<string, any>;
}

export interface MerchantStore {
  id: string;
  name: string;
  subdomain: string;
  ownerEmail: string;
  ownerPhone: string;
  logo?: string;
  whatsappNumber: string;
  postExApiKey: string;
  leopardApiKey: string;
  leopardShipperId: string;
  metaPixelId: string;
  tiktokPixelId: string;
  theme: StoreTheme;
  contactEmail?: string;
  phone?: string;
  city?: string;
  province?: string;
  
  // Dynamic Localized configurations
  customDomain?: string;
  selectedPlan?: 'basic' | 'pro' | 'enterprise';
  billingWalletNo?: string;
  billingCardNumber?: string;
  billingMethod?: 'card' | 'easypaisa' | 'jazzcash';
  payEasyPaisaNo?: string;
  payJazzCashNo?: string;
  payCogsBank?: string;
  payCogsIBAN?: string;
  reqPhone?: boolean;
  reqPostal?: boolean;
  autoCompleteCities?: boolean;
  checkoutNotice?: string;
  otpLoginEnabled?: boolean;
  welcomeDiscountValue?: string;
  defaultShippingRate?: number;
  freeShippingThreshold?: number;
  selectedCourierPartner?: string;
  merchantNTN?: string;
  salesTaxPercent?: number;
  includeTaxInPrice?: boolean;
  sslStatus?: 'active' | 'pending' | 'none';
  fbPixelId?: string;
  ga4Id?: string;
  dispatchSmsTemplate?: string;
  refundPolicy?: string;
  termsOfService?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  operator: string;
  action: string;
  details: string;
}
