import { MerchantStore, Product, Order, Customer, Expense, AutomationRule, AuditLog } from '../types';

export const PAKISTAN_CITIES = [
  { name: 'Karachi', province: 'Sindh' },
  { name: 'Lahore', province: 'Punjab' },
  { name: 'Islamabad', province: 'Federal Capital' },
  { name: 'Faisalabad', province: 'Punjab' },
  { name: 'Rawalpindi', province: 'Punjab' },
  { name: 'Multan', province: 'Punjab' },
  { name: 'Peshawar', province: 'Khyber Pakhtunkhwa' },
  { name: 'Quetta', province: 'Balochistan' },
  { name: 'Sialkot', province: 'Punjab' },
  { name: 'Gujranwala', province: 'Punjab' },
  { name: 'Hyderabad', province: 'Sindh' },
  { name: 'Abbottabad', province: 'Khyber Pakhtunkhwa' }
];

export const INITIAL_STORES: MerchantStore[] = [
  {
    id: 'store-khaadi',
    name: 'Khaadi Fashions',
    subdomain: 'khaadi-fashions',
    ownerEmail: 'merchant-khaadi@buypak.pk',
    ownerPhone: '03001234567',
    whatsappNumber: '+923001234567',
    postExApiKey: 'px_live_a8f9c10d3e5b7c8a',
    leopardApiKey: 'leo_pk_77b8c9d0e1f2',
    leopardShipperId: 'SH-9921',
    metaPixelId: 'pixel_9981827361',
    tiktokPixelId: 'tiktok_223847192',
    theme: {
      id: 'theme-khaadi',
      name: 'Elegance Fashion',
      preset: 'Fashion',
      colors: {
        primary: '#b34723', // Rich Terracotta
        secondary: '#1f2937', // Charcoal
        accent: '#f59e0b', // Amber
        background: '#fafaf9', // Stone Warm White
        text: '#1c1917', // Stone Charcoal
        card: '#ffffff',
        border: '#e7e5e4'
      },
      fontSans: 'Inter',
      fontDisplay: 'Playfair Display',
      borderRadius: '8px',
      headerStyle: 'classic',
      footerStyle: 'detailed',
      sections: [
        {
          id: 'sec-ann',
          type: 'announcement',
          title: 'Announcement Bar',
          isHidden: false,
          settings: {
            text: '⚡ MID-SUMMER SALE: Flat 30% Off Storewide! | Free Delivery on Orders above Rs. 3,000 ⚡',
            bgColor: '#b34723',
            textColor: '#ffffff'
          }
        },
        {
          id: 'sec-hdr',
          type: 'header',
          title: 'Store Navigation',
          isHidden: false,
          settings: {
            logoText: 'KHAADI',
            showSearch: true,
            navItems: ['New Arrivals', 'Kurtas', 'Unstitched', 'Accessories', 'Sale']
          }
        },
        {
          id: 'sec-hero',
          type: 'hero',
          title: 'Hero Banner',
          isHidden: false,
          settings: {
            title: 'Lawn Couture 2026',
            subtitle: 'Embrace the vibrant shades of Pakistan’s high summer prints designed for timeless elegance.',
            buttonText: 'Shop New Arrivals',
            imageUrl: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=1600&q=80',
            overlayOpacity: 40,
            alignment: 'left'
          }
        },
        {
          id: 'sec-coll',
          type: 'collections',
          title: 'Featured Collections',
          isHidden: false,
          settings: {
            title: 'Browse Our Collections',
            items: [
              { title: 'Prêt Wear', image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500&q=80' },
              { title: 'Unstitched Lawn', image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=500&q=80' },
              { title: 'Bridal Couture', image: 'https://images.unsplash.com/photo-1594552072238-b8a33785b261?w=500&q=80' }
            ]
          }
        },
        {
          id: 'sec-feat',
          type: 'featured_products',
          title: 'Featured Products Section',
          isHidden: false,
          settings: {
            title: 'Summer Bestsellers',
            subtitle: 'Most loved kurtas and lawn suits by our customers this week.',
            columns: 4,
            limit: 4
          }
        },
        {
          id: 'sec-testimonials',
          type: 'testimonials',
          title: 'Customer Stories',
          isHidden: false,
          settings: {
            title: 'What Our Customers Say',
            items: [
              { name: 'Sana Khan (Karachi)', text: 'Absolutely gorgeous lawn fabric. The colors are extremely fast and did not bleed on first wash. Shipping was super quick via PostEx!', rating: 5 },
              { name: 'Ayesha Malik (Lahore)', text: 'The prêt kurtas fit perfectly. True to size. Excellent Cash on Delivery convenience.', rating: 5 }
            ]
          }
        },
        {
          id: 'sec-faq',
          type: 'faqs',
          title: 'Frequently Asked Questions',
          isHidden: false,
          settings: {
            title: 'Shopping Queries',
            items: [
              { question: 'What are your delivery timings?', answer: 'Within Karachi/Lahore/Islamabad: 2-3 working days. Rest of Pakistan: 3-5 working days.' },
              { question: 'Do you offer refunds?', answer: 'Yes, we offer easy returns/refunds within 7 days of delivery. Customer pays the courier return charge.' }
            ]
          }
        },
        {
          id: 'sec-ftr',
          type: 'footer',
          title: 'Footer Details',
          isHidden: false,
          settings: {
            aboutText: 'BuyPak-powered boutique celebrating authentic traditional Pakistani fabrics with a modern visual twist.',
            showWhatsApp: true,
            email: 'support@khaadifashions.pk',
            address: 'Zaman Park, Canal Road, Lahore'
          }
        }
      ]
    }
  },
  {
    id: 'store-telemart',
    name: 'Telemart Punjab',
    subdomain: 'telemart-punjab',
    ownerEmail: 'merchant-telemart@buypak.pk',
    ownerPhone: '03219876543',
    whatsappNumber: '+923219876543',
    postExApiKey: 'px_live_88d7261a8f0923ef',
    leopardApiKey: 'leo_pk_4427c89f10a2',
    leopardShipperId: 'SH-1022',
    metaPixelId: 'pixel_5562719284',
    tiktokPixelId: 'tiktok_667281928',
    theme: {
      id: 'theme-telemart',
      name: 'Cyber Electronics',
      preset: 'Electronics',
      colors: {
        primary: '#2563eb', // Royal Blue
        secondary: '#0f172a', // Slate Dark Blue
        accent: '#10b981', // Emerald Green
        background: '#f8fafc', // Slate Off-white
        text: '#0f172a', // Dark Slate
        card: '#ffffff',
        border: '#e2e8f0'
      },
      fontSans: 'Inter',
      fontDisplay: 'Outfit',
      borderRadius: '6px',
      headerStyle: 'minimal',
      footerStyle: 'simple',
      sections: [
        {
          id: 'sec-ann-tele',
          type: 'announcement',
          title: 'Announcement Bar',
          isHidden: false,
          settings: {
            text: '🔥 MOBILE GALA: Up to 15% discount on original brand smartwatches! Free Shipping! 🔥',
            bgColor: '#2563eb',
            textColor: '#ffffff'
          }
        },
        {
          id: 'sec-hdr-tele',
          type: 'header',
          title: 'Store Navigation',
          isHidden: false,
          settings: {
            logoText: 'TELEMART PUNJAB',
            showSearch: true,
            navItems: ['Smartphones', 'Audio', 'Watches', 'Laptops', 'Sale']
          }
        },
        {
          id: 'sec-hero-tele',
          type: 'hero',
          title: 'Hero Banner',
          isHidden: false,
          settings: {
            title: 'Next-Gen Wireless Sound',
            subtitle: 'Grab Pakistan’s premium active-noise cancelling earbuds. Unmatched audio depth, local warranty.',
            buttonText: 'Buy Now',
            imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=1600&q=80',
            overlayOpacity: 50,
            alignment: 'center'
          }
        },
        {
          id: 'sec-feat-tele',
          type: 'featured_products',
          title: 'Featured Products Section',
          isHidden: false,
          settings: {
            title: 'Hottest Tech Gadgets',
            subtitle: '100% Authentic products with 1 Year Official Tech Warranty.',
            columns: 3,
            limit: 6
          }
        },
        {
          id: 'sec-ftr-tele',
          type: 'footer',
          title: 'Footer Details',
          isHidden: false,
          settings: {
            aboutText: 'Direct authorized reseller of premium mobile accessories and audio systems across Pakistan.',
            showWhatsApp: true,
            email: 'orders@telepunjab.pk',
            address: 'Hafeez Centre, Main Boulevard, Gulberg, Lahore'
          }
        }
      ]
    }
  }
];

export const INITIAL_PRODUCTS: Record<string, Product[]> = {
  'store-khaadi': [
    {
      id: 'prod-k1',
      title: 'Zari Border Unstitched Linen Suit - Crimson Rose',
      description: 'A premium 3-piece unstitched traditional crimson suit containing: \n\n- 3 meters digital printed premium lawn shirt\n- 2.5 meters dyed cotton trouser\n- 2.5 meters zari stripe dupatta.\n\nFeaturing delicate floral vectors, fast colors, and fine yarn count. Ideal for semi-formal Pakistani gatherings.',
      price: 4950,
      compareAtPrice: 6500,
      costPerItem: 2200,
      images: [
        'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&q=80',
        'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80'
      ],
      category: 'Unstitched',
      collection: 'Lawn Couture 2026',
      brand: 'Khaadi',
      tags: ['Unstitched', 'Lawn', 'Terracotta', 'Sale'],
      sku: 'KH-CR-01',
      barcode: '890122394',
      stock: 45,
      availableStock: 41,
      reservedStock: 3,
      damagedStock: 1,
      variants: [
        { id: 'v1-1', title: 'Crimson Rose / Unstitched Standard', price: 4950, sku: 'KH-CR-01-UNS', stock: 45, availableStock: 41, reservedStock: 3, damagedStock: 1 }
      ],
      status: 'published',
      seoTitle: 'Zari Border Crimson Unstitched Lawn Suit - BuyPak Fashions',
      seoDescription: 'Order original 3-piece unstitched crimson lawn shirt, trouser, and zari stripe dupatta online in Pakistan. High quality fabric with fast Cash on Delivery.',
      salesCount: 18
    },
    {
      id: 'prod-k2',
      title: 'Embellished Classic Silk Kurti - Ivory Amber',
      description: 'Soft-touch premium cambric silk kurti styled with exquisite handwork embroidery detailing around the neck and sleeve borders. Pre-shrunk, breathable cotton blends.',
      price: 3200,
      compareAtPrice: 4200,
      costPerItem: 1400,
      images: [
        'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&q=80',
        'https://images.unsplash.com/photo-1594552072238-b8a33785b261?w=800&q=80'
      ],
      category: 'Kurtas',
      collection: 'Prêt Wear',
      brand: 'Khaadi',
      tags: ['Stitched', 'Kurta', 'Pret', 'Silk'],
      sku: 'KH-IV-02',
      barcode: '890122395',
      stock: 32,
      availableStock: 28,
      reservedStock: 4,
      damagedStock: 0,
      variants: [
        { id: 'v2-1', title: 'Small / Ivory Amber', price: 3200, sku: 'KH-IV-02-S', stock: 10, availableStock: 8, reservedStock: 2, damagedStock: 0 },
        { id: 'v2-2', title: 'Medium / Ivory Amber', price: 3200, sku: 'KH-IV-02-M', stock: 12, availableStock: 11, reservedStock: 1, damagedStock: 0 },
        { id: 'v2-3', title: 'Large / Ivory Amber', price: 3200, sku: 'KH-IV-02-L', stock: 10, availableStock: 9, reservedStock: 1, damagedStock: 0 }
      ],
      status: 'published',
      seoTitle: 'Embellished Classic Cambric Silk Kurti - Ivory Amber',
      seoDescription: 'Exquisite handworked cambric silk kurti with delicate gold embroidery in small, medium, and large sizes.',
      salesCount: 12
    },
    {
      id: 'prod-k3',
      title: 'Emerald Jacquard Block-Print Dupatta',
      description: 'Stunning emerald jacquard dupatta decorated with shimmering gold block-print borders. Pairs flawlessly with solids and neutrals.',
      price: 1850,
      compareAtPrice: 2400,
      costPerItem: 750,
      images: [
        'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80'
      ],
      category: 'Accessories',
      collection: 'Prêt Wear',
      brand: 'Khaadi',
      tags: ['Dupatta', 'Jacquard', 'Blockprint'],
      sku: 'KH-EJ-03',
      barcode: '890122396',
      stock: 8,
      availableStock: 8,
      reservedStock: 0,
      damagedStock: 0,
      variants: [
        { id: 'v3-1', title: 'Standard / Emerald', price: 1850, sku: 'KH-EJ-03-STD', stock: 8, availableStock: 8, reservedStock: 0, damagedStock: 0 }
      ],
      status: 'published',
      seoTitle: 'Emerald Jacquard Block-Print Dupatta Online',
      seoDescription: 'Add shimmering block-print gold accents to your summer outfits. Order premium Emerald Jacquard Dupatta today.',
      salesCount: 5
    }
  ],
  'store-telemart': [
    {
      id: 'prod-t1',
      title: 'Aura Wireless Earbuds Max v2',
      description: 'Active Noise Cancelling (ANC) true wireless earbuds tailored for heavy daily commutes in Karachi/Lahore. Features: \n\n- up to 32dB active ambient sound suppression\n- 40 hours battery backup with smart charging box\n- Type-C fast charge support (10-minute charge gives 4 hours playback)\n- sweat-proof IPX5 design for gym wear.',
      price: 3499,
      compareAtPrice: 5000,
      costPerItem: 1600,
      images: [
        'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80',
        'https://images.unsplash.com/photo-1608156639585-b3a032ef9689?w=800&q=80'
      ],
      category: 'Audio',
      collection: 'Next-Gen Wireless Sound',
      brand: 'Aura',
      tags: ['Earbuds', 'Audio', 'Wireless', 'ANC'],
      sku: 'TM-AU-01',
      barcode: '440122391',
      stock: 120,
      availableStock: 112,
      reservedStock: 8,
      damagedStock: 0,
      variants: [
        { id: 'vt1-1', title: 'Carbon Black / ANC', price: 3499, sku: 'TM-AU-01-BLK', stock: 80, availableStock: 74, reservedStock: 6, damagedStock: 0 },
        { id: 'vt1-2', title: 'Arctic White / ANC', price: 3499, sku: 'TM-AU-01-WHT', stock: 40, availableStock: 38, reservedStock: 2, damagedStock: 0 }
      ],
      status: 'published',
      seoTitle: 'Aura Wireless Earbuds Max v2 with ANC - Best Price in Pakistan',
      seoDescription: 'Buy Aura Wireless Earbuds with ANC online in Pakistan. Experience 40dB ambient suppression, type-C fast charging, and premium bass warranty.',
      salesCount: 64
    },
    {
      id: 'prod-t2',
      title: 'Optima Amoled Pro Bluetooth Smartwatch',
      description: 'High-definition 1.43" AMOLED display smart fitness watch loaded with blood-oxygen SpO2 reader, real-time sleep tracker, WhatsApp message mirror, and voice-assisted Bluetooth dialing.',
      price: 5999,
      compareAtPrice: 8500,
      costPerItem: 2900,
      images: [
        'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&q=80'
      ],
      category: 'Watches',
      collection: 'Next-Gen Wireless Sound',
      brand: 'Optima',
      tags: ['Smartwatch', 'Fitness', 'Amoled'],
      sku: 'TM-OP-02',
      barcode: '440122392',
      stock: 15,
      availableStock: 12,
      reservedStock: 3,
      damagedStock: 0,
      variants: [
        { id: 'vt2-1', title: 'Amoled / Silicon Black Strap', price: 5999, sku: 'TM-OP-02-BLK', stock: 15, availableStock: 12, reservedStock: 3, damagedStock: 0 }
      ],
      status: 'published',
      seoTitle: 'Optima Amoled Pro Bluetooth Smartwatch Price in Pakistan',
      seoDescription: 'Buy original Optima Smartwatch with 1.43 inch AMOLED dial and instant calling feature. Cash on Delivery across Pakistan.',
      salesCount: 22
    }
  ]
};

export const INITIAL_CUSTOMERS: Record<string, Customer[]> = {
  'store-khaadi': [
    {
      id: 'cust-k1',
      name: 'Mariam Shehzad',
      email: 'mariam.shehzad@gmail.com',
      phone: '03334567891',
      whatsapp: '923334567891',
      addresses: [
        { address: 'House 142, Block-L, Phase 6, DHA', city: 'Lahore', province: 'Punjab', area: 'DHA' }
      ],
      notes: 'Premium customer, prefers afternoon delivery.',
      tags: ['VIP', 'Repeat Buyer'],
      lifetimeValue: 14850,
      orderCount: 3,
      returnCount: 0,
      timeline: [
        { id: 'tl-1', type: 'order_placed', title: 'Order Placed', description: 'Placed order #BP-1003 for Unstitched Crimson Suit.', date: '2026-07-18T14:30:10-07:00' },
        { id: 'tl-2', type: 'call_logged', title: 'Verification Call', description: 'Called Mariam to confirm address. Confirmed.', date: '2026-07-18T15:00:00-07:00', operator: 'Faisal (CS)' }
      ]
    },
    {
      id: 'cust-k2',
      name: 'Zainab Ahmed',
      email: 'zainab.ahmed@yahoo.com',
      phone: '03217765432',
      whatsapp: '923217765432',
      addresses: [
        { address: 'Apartment B-12, Gohar Heights, Gulshan-e-Iqbal', city: 'Karachi', province: 'Sindh', area: 'Gulshan' }
      ],
      notes: 'No response on call sometimes, always confirm via WhatsApp.',
      tags: ['WhatsApp Preferred'],
      lifetimeValue: 3200,
      orderCount: 1,
      returnCount: 0,
      timeline: [
        { id: 'tl-3', type: 'message_sent', title: 'WhatsApp Template Sent', description: 'Automated order notification sent for order #BP-1002.', date: '2026-07-17T11:00:00-07:00' }
      ]
    },
    {
      id: 'cust-k3',
      name: 'Ali Raza',
      email: 'aliraza.pk@gmail.com',
      phone: '03129988111',
      whatsapp: '923129988111',
      addresses: [
        { address: 'Street 4, Sector G-11/2', city: 'Islamabad', province: 'Federal Capital', area: 'G-11' }
      ],
      notes: 'Had a returned package in past. Verify double before booking courier.',
      tags: ['High-Risk'],
      lifetimeValue: 0,
      orderCount: 1,
      returnCount: 1,
      timeline: [
        { id: 'tl-4', type: 'status_changed', title: 'Package Returned', description: 'Order #BP-1001 marked as Returned by PostEx (Refused on delivery).', date: '2026-07-15T18:00:00-07:00' }
      ]
    }
  ],
  'store-telemart': [
    {
      id: 'cust-t1',
      name: 'Kashif Mehmood',
      email: 'kashif.m@gmail.com',
      phone: '03452233445',
      whatsapp: '923452233445',
      addresses: [
        { address: 'Plot 292, Phase 1, Hayatabad', city: 'Peshawar', province: 'Khyber Pakhtunkhwa', area: 'Hayatabad' }
      ],
      notes: 'Prefers PostEx delivery.',
      tags: ['Tech Enthusiast'],
      lifetimeValue: 9498,
      orderCount: 2,
      returnCount: 0,
      timeline: [
        { id: 'tl-t1', type: 'order_placed', title: 'Order Placed', description: 'Placed order #BP-2002 for Aura Earbuds Black.', date: '2026-07-18T10:15:00-07:00' }
      ]
    }
  ]
};

export const INITIAL_ORDERS: Record<string, Order[]> = {
  'store-khaadi': [
    {
      id: 'ord-k1',
      orderNumber: 'BP-1001',
      date: '2026-07-14T11:20:00-07:00',
      customerId: 'cust-k3',
      customerName: 'Ali Raza',
      customerPhone: '03129988111',
      customerWhatsapp: '923129988111',
      province: 'Federal Capital',
      city: 'Islamabad',
      area: 'G-11',
      address: 'Street 4, Sector G-11/2',
      items: [
        { productId: 'prod-k2', productTitle: 'Embellished Classic Silk Kurti - Ivory Amber', variantId: 'v2-2', variantTitle: 'Medium / Ivory Amber', quantity: 1, price: 3200, costPerItem: 1400, image: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&q=80' }
      ],
      subtotal: 3200,
      shippingCharges: 250,
      discountAmount: 0,
      totalAmount: 3450,
      status: 'returned',
      confirmationStatus: 'confirmed',
      courier: {
        name: 'PostEx',
        trackingNumber: 'PX88716298192',
        shipmentId: 'SH-8827361',
        labelUrl: '#',
        status: 'returned'
      },
      internalNotes: 'Customer claimed they were out of city. Will not answer call again.',
      timeline: [
        { id: 'ot-1-1', status: 'pending', date: '2026-07-14T11:20:00-07:00', notes: 'Order created via checkout page.', operator: 'System' },
        { id: 'ot-1-2', status: 'confirmed', date: '2026-07-14T12:00:00-07:00', notes: 'Address verified with customer on call.', operator: 'Faisal' },
        { id: 'ot-1-3', status: 'shipped', date: '2026-07-14T17:30:00-07:00', notes: 'Booked on PostEx with tracking PX88716298192.', operator: 'System' },
        { id: 'ot-1-4', status: 'returned', date: '2026-07-15T18:00:00-07:00', notes: 'Courier status updated: Customer refused package on door.', operator: 'PostEx API' }
      ]
    },
    {
      id: 'ord-k2',
      orderNumber: 'BP-1002',
      date: '2026-07-17T09:45:00-07:00',
      customerId: 'cust-k2',
      customerName: 'Zainab Ahmed',
      customerPhone: '03217765432',
      customerWhatsapp: '923217765432',
      province: 'Sindh',
      city: 'Karachi',
      area: 'Gulshan',
      address: 'Apartment B-12, Gohar Heights, Gulshan-e-Iqbal',
      items: [
        { productId: 'prod-k2', productTitle: 'Embellished Classic Silk Kurti - Ivory Amber', variantId: 'v2-1', variantTitle: 'Small / Ivory Amber', quantity: 1, price: 3200, costPerItem: 1400, image: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&q=80' }
      ],
      subtotal: 3200,
      shippingCharges: 0, // Free Delivery
      discountAmount: 0,
      totalAmount: 3200,
      status: 'shipped',
      confirmationStatus: 'confirmed',
      courier: {
        name: 'Leopard Courier',
        trackingNumber: 'LC991823762',
        shipmentId: 'SH-LC-10292',
        labelUrl: '#',
        status: 'in_transit'
      },
      internalNotes: 'WhatsApp confirmation reply received: OK.',
      timeline: [
        { id: 'ot-2-1', status: 'pending', date: '2026-07-17T09:45:00-07:00', notes: 'Order created via checkout.', operator: 'System' },
        { id: 'ot-2-2', status: 'confirmed', date: '2026-07-17T11:00:00-07:00', notes: 'Auto confirmed by template response from customer.', operator: 'WhatsApp Engine' },
        { id: 'ot-2-3', status: 'packed', date: '2026-07-17T15:00:00-07:00', notes: 'Packed into standard medium flyer bag.', operator: 'Warehouse A' },
        { id: 'ot-2-4', status: 'shipped', date: '2026-07-18T09:00:00-07:00', notes: 'Handed over to Leopard Courier driver. Waybill LC991823762.', operator: 'Zia (Driver)' }
      ]
    },
    {
      id: 'ord-k3',
      orderNumber: 'BP-1003',
      date: '2026-07-18T14:30:10-07:00',
      customerId: 'cust-k1',
      customerName: 'Mariam Shehzad',
      customerPhone: '03334567891',
      customerWhatsapp: '923334567891',
      province: 'Punjab',
      city: 'Lahore',
      area: 'DHA',
      address: 'House 142, Block-L, Phase 6, DHA',
      items: [
        { productId: 'prod-k1', productTitle: 'Zari Border Unstitched Linen Suit - Crimson Rose', variantId: 'v1-1', variantTitle: 'Crimson Rose / Unstitched Standard', quantity: 1, price: 4950, costPerItem: 2200, image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&q=80' },
        { productId: 'prod-k3', productTitle: 'Emerald Jacquard Block-Print Dupatta', variantId: 'v3-1', variantTitle: 'Standard / Emerald', quantity: 1, price: 1850, costPerItem: 750, image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80' }
      ],
      subtotal: 6800,
      shippingCharges: 0,
      discountAmount: 500, // Promo discount
      totalAmount: 6300,
      status: 'pending',
      confirmationStatus: 'pending',
      courier: {
        name: 'None',
        status: 'pending'
      },
      internalNotes: 'Check if she wants a custom gift wrap.',
      timeline: [
        { id: 'ot-3-1', status: 'pending', date: '2026-07-18T14:30:10-07:00', notes: 'Order placed using coupon "WELCOME300". awaiting verification.', operator: 'System' }
      ]
    }
  ],
  'store-telemart': [
    {
      id: 'ord-t1',
      orderNumber: 'BP-2001',
      date: '2026-07-16T12:00:00-07:00',
      customerId: 'cust-t1',
      customerName: 'Kashif Mehmood',
      customerPhone: '03452233445',
      customerWhatsapp: '923452233445',
      province: 'Khyber Pakhtunkhwa',
      city: 'Peshawar',
      area: 'Hayatabad',
      address: 'Plot 292, Phase 1, Hayatabad',
      items: [
        { productId: 'prod-t2', productTitle: 'Optima Amoled Pro Bluetooth Smartwatch', variantId: 'vt2-1', variantTitle: 'Amoled / Silicon Black Strap', quantity: 1, price: 5999, costPerItem: 2900, image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&q=80' }
      ],
      subtotal: 5999,
      shippingCharges: 250,
      discountAmount: 0,
      totalAmount: 6249,
      status: 'completed',
      confirmationStatus: 'confirmed',
      courier: {
        name: 'PostEx',
        trackingNumber: 'PX7716127812',
        shipmentId: 'SH-5512211',
        labelUrl: '#',
        status: 'delivered'
      },
      internalNotes: 'Courier delivery successful, money deposited.',
      timeline: [
        { id: 'ot-t1-1', status: 'pending', date: '2026-07-16T12:00:00-07:00', notes: 'Checkout done.', operator: 'System' },
        { id: 'ot-t1-2', status: 'confirmed', date: '2026-07-16T12:30:00-07:00', notes: 'Manually verified over WhatsApp with Kashif.', operator: 'Zahid' },
        { id: 'ot-t1-3', status: 'shipped', date: '2026-07-16T16:00:00-07:00', notes: 'PostEx tracking generated: PX7716127812.', operator: 'System' },
        { id: 'ot-t1-4', status: 'delivered', date: '2026-07-18T14:00:00-07:00', notes: 'Delivered by Peshawar courier hub rider.', operator: 'PostEx' },
        { id: 'ot-t1-5', status: 'completed', date: '2026-07-18T18:00:00-07:00', notes: 'COD cash deposited in store virtual account.', operator: 'System' }
      ]
    },
    {
      id: 'ord-t2',
      orderNumber: 'BP-2002',
      date: '2026-07-18T10:15:00-07:00',
      customerId: 'cust-t1',
      customerName: 'Kashif Mehmood',
      customerPhone: '03452233445',
      customerWhatsapp: '923452233445',
      province: 'Khyber Pakhtunkhwa',
      city: 'Peshawar',
      area: 'Hayatabad',
      address: 'Plot 292, Phase 1, Hayatabad',
      items: [
        { productId: 'prod-t1', productTitle: 'Aura Wireless Earbuds Max v2', variantId: 'vt1-1', variantTitle: 'Carbon Black / ANC', quantity: 1, price: 3499, costPerItem: 1600, image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80' }
      ],
      subtotal: 3499,
      shippingCharges: 0,
      discountAmount: 250,
      totalAmount: 3249,
      status: 'confirmed',
      confirmationStatus: 'confirmed',
      courier: {
        name: 'PostEx',
        trackingNumber: 'PX7716129991',
        shipmentId: 'SH-5513222',
        labelUrl: '#',
        status: 'manifested'
      },
      internalNotes: 'Automatic rule #1 triggered WhatsApp notification & automatic PostEx shipment creation.',
      timeline: [
        { id: 'ot-t2-1', status: 'pending', date: '2026-07-18T10:15:00-07:00', notes: 'Checkout completed.', operator: 'System' },
        { id: 'ot-t2-2', status: 'confirmed', date: '2026-07-18T10:16:00-07:00', notes: 'WhatsApp Automation: Customer clicked "Confirm Order #BP-2002".', operator: 'WhatsApp Bot' },
        { id: 'ot-t2-3', status: 'confirmed', date: '2026-07-18T10:16:05-07:00', notes: 'PostEx Automation: Auto-created shipment ID SH-5513222.', operator: 'PostEx Hook' }
      ]
    }
  ]
};

export const INITIAL_EXPENSES: Record<string, Expense[]> = {
  'store-khaadi': [
    { id: 'exp-k1', category: 'Facebook Ads', amount: 8500, date: '2026-07-15', description: 'Summer pret collection meta campaigns CBO' },
    { id: 'exp-k2', category: 'TikTok Ads', amount: 4000, date: '2026-07-16', description: 'Kurti modeling review clips ad spend' },
    { id: 'exp-k3', category: 'Packaging', amount: 1200, date: '2026-07-14', description: 'Bought 100 customized medium plastic flyers' },
    { id: 'exp-k4', category: 'Salaries', amount: 15000, date: '2026-07-10', description: 'Part-time packaging helper salary advance' },
    { id: 'exp-k5', category: 'Courier Charges', amount: 750, date: '2026-07-16', description: 'PostEx return penalty charge (Order #BP-1001)' },
    { id: 'exp-k6', category: 'Rent', amount: 5000, date: '2026-07-01', description: 'Pro-rata share of home office storage space' }
  ],
  'store-telemart': [
    { id: 'exp-t1', category: 'Facebook Ads', amount: 12000, date: '2026-07-15', description: 'Aura ANC earbuds retargeting carousel ads' },
    { id: 'exp-t2', category: 'Google Ads', amount: 6500, date: '2026-07-14', description: 'Keyword campaigns for bluetooth smartwatches Punjab' },
    { id: 'exp-t3', category: 'Salaries', amount: 25000, date: '2026-07-15', description: 'Support agent haft-month salary' },
    { id: 'exp-t4', category: 'Internet', amount: 3500, date: '2026-07-12', description: 'Nayatel high-speed business package Gulberg' }
  ]
};

export const INITIAL_AUTOMATION_RULES: Record<string, AutomationRule[]> = {
  'store-khaadi': [
    {
      id: 'rule-k1',
      title: 'Automated WhatsApp Confirmation Bot',
      trigger: 'order_created',
      action: 'send_whatsapp',
      isActive: true,
      config: {
        template: 'Dear {{customer_name}}, thank you for shopping at {{store_name}}! We have received your Cash on Delivery order {{order_number}} for Rs. {{order_total}}. Please click confirm below or reply YES to authorize shipment.',
        allowInteractiveButtons: true
      }
    },
    {
      id: 'rule-k2',
      title: 'PostEx Auto-Manifest on Confirmation',
      trigger: 'status_confirmed',
      action: 'create_postex_shipment',
      isActive: false,
      config: {
        serviceType: 'COD',
        itemDescription: 'Traditional Clothes',
        pickupAddressId: 'default'
      }
    },
    {
      id: 'rule-k3',
      title: 'WhatsApp Delivery Tracking Alert',
      trigger: 'status_packed',
      action: 'send_whatsapp',
      isActive: true,
      config: {
        template: 'Great news {{customer_name}}! Your order {{order_number}} has been packed and is ready for dispatch with {{courier_name}}. Tracking code: {{tracking_number}}.'
      }
    }
  ],
  'store-telemart': [
    {
      id: 'rule-t1',
      title: 'WhatsApp Interactive Confirmation Bot',
      trigger: 'order_created',
      action: 'send_whatsapp',
      isActive: true,
      config: {
        template: 'Hi {{customer_name}}! Confirm your order {{order_number}} of Rs. {{order_total}} from Telemart. Reply "1" to Confirm, "2" to Cancel.',
        allowInteractiveButtons: true
      }
    },
    {
      id: 'rule-t2',
      title: 'Instant PostEx Booking upon Confirmation',
      trigger: 'status_confirmed',
      action: 'create_postex_shipment',
      isActive: true,
      config: {
        serviceType: 'COD_Standard',
        itemDescription: 'Electronic Gadgets',
        pickupAddressId: 'telemart_gulberg'
      }
    }
  ]
};

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  { id: 'log-1', timestamp: '2026-07-19T02:10:00-07:00', operator: 'SuperAdmin', action: 'Merchant Verification', details: 'Khaadi Fashions business registration approved.' },
  { id: 'log-2', timestamp: '2026-07-19T03:45:00-07:00', operator: 'Khaadi Fashions', action: 'Settings Updated', details: 'Updated PostEx API key and WhatsApp Business template.' },
  { id: 'log-3', timestamp: '2026-07-19T04:30:00-07:00', operator: 'Telemart Punjab', action: 'Theme Published', details: 'Published "Cyber Electronics" theme with Outfit typography preset.' }
];
