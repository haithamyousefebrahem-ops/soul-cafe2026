import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Product {
  id: string;
  name: string;
  nameEn?: string;
  description: string;
  price: number;
  dineInPrice?: number;
  image: string;
  categoryId: string;
  available: boolean;
  featured: boolean;
  tags?: string[];
}

export interface Category {
  id: string;
  name: string;
  nameEn?: string;
  icon: string;
  order: number;
}

export interface DeliveryZone {
  id: string;
  name: string;
  price: number;
}

export interface WorkingHours {
  day: string;
  dayEn: string;
  open: string;
  close: string;
  isOpen: boolean;
}

export interface SocialLinks {
  instagram: string;
  facebook: string;
  tiktok: string;
  twitter: string;
  snapchat: string;
  youtube: string;
  whatsapp: string;
  telegram: string;
  threads: string;
}

export interface SEOSettings {
  title: string;
  description: string;
  keywords: string;
}

export interface ThemeSettings {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  bgColor: string;
  textColor: string;
  fontFamily: string;
  menuLayout: 'grid' | 'list' | 'masonry';
  language: 'ar' | 'en' | 'both';
}

export interface OrderItem {
  product: Product;
  quantity: number;
  note?: string;
}

export interface StoreSettings {
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  logo: string;
  avatar: string;
  coverImages: string[];
  whatsappNumber: string;
  isOpen: boolean;
  orderTypes: {
    delivery: boolean;
    pickup: boolean;
    dineIn: boolean;
  };
  deliveryZones: DeliveryZone[];
  workingHours: WorkingHours[];
  socialLinks: SocialLinks;
  theme: ThemeSettings;
  seo: SEOSettings;
  adminPassword: string;
  githubToken: string;
  githubRepo: string;
  githubOwner: string;
  currency: string;
  tableCount: number;
  showTableOption: boolean;
}

interface StoreState {
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
  cart: OrderItem[];
  isAdminLoggedIn: boolean;
  selectedCategory: string | null;
  searchQuery: string;
  orderType: 'delivery' | 'pickup' | 'dineIn';
  selectedZone: DeliveryZone | null;
  tableNumber: string;
  stats: {
    totalOrders: number;
    totalViews: number;
    popularItems: { id: string; count: number }[];
  };

  // Actions
  updateSettings: (settings: Partial<StoreSettings>) => void;
  addCategory: (category: Category) => void;
  updateCategory: (id: string, data: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  addProduct: (product: Product) => void;
  updateProduct: (id: string, data: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addToCart: (item: OrderItem) => void;
  removeFromCart: (productId: string) => void;
  updateCartItem: (productId: string, quantity: number) => void;
  clearCart: () => void;
  setAdminLoggedIn: (val: boolean) => void;
  setSelectedCategory: (id: string | null) => void;
  setSearchQuery: (q: string) => void;
  setOrderType: (type: 'delivery' | 'pickup' | 'dineIn') => void;
  setSelectedZone: (zone: DeliveryZone | null) => void;
  setTableNumber: (num: string) => void;
  incrementViews: () => void;
  recordOrder: (items: OrderItem[]) => void;
}

const defaultSettings: StoreSettings = {
  name: 'كافي صول',
  nameEn: 'Cafe Soul',
  description: 'أجود أنواع القهوة والمشروبات في أجواء رائعة',
  descriptionEn: 'The finest coffee and beverages in a wonderful atmosphere',
  logo: '/images/logo.png',
  avatar: '/images/avatar.jpg',
  coverImages: ['/images/cover.jpg'],
  whatsappNumber: '218910000000',
  isOpen: true,
  orderTypes: { delivery: true, pickup: true, dineIn: true },
  deliveryZones: [
    { id: '1', name: 'وسط المدينة', price: 5 },
    { id: '2', name: 'الضاحية', price: 8 },
    { id: '3', name: 'خارج المدينة', price: 15 },
  ],
  workingHours: [
    { day: 'الأحد', dayEn: 'Sunday', open: '08:00', close: '23:00', isOpen: true },
    { day: 'الاثنين', dayEn: 'Monday', open: '08:00', close: '23:00', isOpen: true },
    { day: 'الثلاثاء', dayEn: 'Tuesday', open: '08:00', close: '23:00', isOpen: true },
    { day: 'الأربعاء', dayEn: 'Wednesday', open: '08:00', close: '23:00', isOpen: true },
    { day: 'الخميس', dayEn: 'Thursday', open: '08:00', close: '00:00', isOpen: true },
    { day: 'الجمعة', dayEn: 'Friday', open: '14:00', close: '00:00', isOpen: true },
    { day: 'السبت', dayEn: 'Saturday', open: '08:00', close: '00:00', isOpen: true },
  ],
  socialLinks: {
    instagram: 'https://instagram.com/cafesoul',
    facebook: 'https://facebook.com/cafesoul',
    tiktok: 'https://tiktok.com/@cafesoul',
    twitter: 'https://x.com/cafesoul',
    snapchat: 'https://snapchat.com/add/cafesoul',
    youtube: 'https://youtube.com/@cafesoul',
    whatsapp: 'https://wa.me/218910000000',
    telegram: 'https://t.me/cafesoul',
    threads: 'https://threads.net/@cafesoul',
  },
  theme: {
    primaryColor: '#C8973A',
    secondaryColor: '#1a1a1a',
    accentColor: '#F5E6C8',
    bgColor: '#0d0d0d',
    textColor: '#ffffff',
    fontFamily: 'Cairo',
    menuLayout: 'grid',
    language: 'ar',
  },
  seo: {
    title: 'كافي صول | Cafe Soul',
    description: 'أفضل كافيه في المدينة - استمتع بأجود أنواع القهوة والمشروبات',
    keywords: 'كافي صول, كافيه, قهوة, مشروبات',
  },
  adminPassword: 'admin123',
  githubToken: '',
  githubRepo: '',
  githubOwner: '',
  currency: 'د.ل',
  tableCount: 10,
  showTableOption: true,
};

const defaultCategories: Category[] = [
  { id: 'cat1', name: 'المشروبات الساخنة', nameEn: 'Hot Drinks', icon: '☕', order: 1 },
  { id: 'cat2', name: 'المشروبات الباردة', nameEn: 'Cold Drinks', icon: '🧊', order: 2 },
  { id: 'cat3', name: 'العصائر الطازجة', nameEn: 'Fresh Juices', icon: '🍊', order: 3 },
  { id: 'cat4', name: 'الوجبات الخفيفة', nameEn: 'Snacks', icon: '🥪', order: 4 },
  { id: 'cat5', name: 'الحلويات', nameEn: 'Desserts', icon: '🍰', order: 5 },
];

const defaultProducts: Product[] = [
  {
    id: 'p1', name: 'إسبريسو مزدوج', nameEn: 'Double Espresso',
    description: 'قهوة إسبريسو مركزة بنكهة غنية', price: 4, dineInPrice: 3.5,
    image: '/images/default-product.jpg', categoryId: 'cat1', available: true, featured: true,
  },
  {
    id: 'p2', name: 'لاتيه بالحليب', nameEn: 'Latte',
    description: 'إسبريسو ناعم مع حليب مبخر وقشدة', price: 6, dineInPrice: 5.5,
    image: '/images/default-product.jpg', categoryId: 'cat1', available: true, featured: true,
  },
  {
    id: 'p3', name: 'كابيتشينو', nameEn: 'Cappuccino',
    description: 'إسبريسو مع رغوة الحليب الناعمة', price: 6, dineInPrice: 5.5,
    image: '/images/default-product.jpg', categoryId: 'cat1', available: true, featured: false,
  },
  {
    id: 'p4', name: 'موكا شوكولاتة', nameEn: 'Mocha',
    description: 'إسبريسو مع شوكولاتة وحليب مبخر', price: 7, dineInPrice: 6.5,
    image: '/images/default-product.jpg', categoryId: 'cat1', available: true, featured: true,
  },
  {
    id: 'p5', name: 'فرابيه باردة', nameEn: 'Cold Frappe',
    description: 'مشروب قهوة بارد مثلج لذيذ', price: 8, dineInPrice: 7,
    image: '/images/default-product.jpg', categoryId: 'cat2', available: true, featured: true,
  },
  {
    id: 'p6', name: 'مانجو لاسي', nameEn: 'Mango Lassi',
    description: 'مشروب مانجو بارد مع زبادي كريمي', price: 7, dineInPrice: 6,
    image: '/images/default-product.jpg', categoryId: 'cat2', available: true, featured: false,
  },
  {
    id: 'p7', name: 'عصير برتقال طازج', nameEn: 'Fresh Orange Juice',
    description: 'عصير برتقال طبيعي 100% بدون إضافات', price: 6, dineInPrice: 5,
    image: '/images/default-product.jpg', categoryId: 'cat3', available: true, featured: false,
  },
  {
    id: 'p8', name: 'سندوتش كلوب', nameEn: 'Club Sandwich',
    description: 'سندوتش متعدد الطوابق بالدجاج والخضروات', price: 12, dineInPrice: 11,
    image: '/images/default-product.jpg', categoryId: 'cat4', available: true, featured: true,
  },
  {
    id: 'p9', name: 'كيك الشوكولاتة', nameEn: 'Chocolate Cake',
    description: 'كيك شوكولاتة بلجيكية فاخرة', price: 10, dineInPrice: 9,
    image: '/images/default-product.jpg', categoryId: 'cat5', available: true, featured: true,
  },
];

export const useStore = create<StoreState>()(
  persist(
    (set, _get) => ({
      settings: defaultSettings,
      categories: defaultCategories,
      products: defaultProducts,
      cart: [],
      isAdminLoggedIn: false,
      selectedCategory: null,
      searchQuery: '',
      orderType: 'delivery',
      selectedZone: null,
      tableNumber: '',
      stats: { totalOrders: 0, totalViews: 0, popularItems: [] },

      updateSettings: (newSettings) =>
        set((state) => ({ settings: { ...state.settings, ...newSettings } })),

      addCategory: (cat) =>
        set((state) => ({ categories: [...state.categories, cat] })),

      updateCategory: (id, data) =>
        set((state) => ({
          categories: state.categories.map((c) => (c.id === id ? { ...c, ...data } : c)),
        })),

      deleteCategory: (id) =>
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== id),
          products: state.products.filter((p) => p.categoryId !== id),
        })),

      addProduct: (product) =>
        set((state) => ({ products: [...state.products, product] })),

      updateProduct: (id, data) =>
        set((state) => ({
          products: state.products.map((p) => (p.id === id ? { ...p, ...data } : p)),
        })),

      deleteProduct: (id) =>
        set((state) => ({ products: state.products.filter((p) => p.id !== id) })),

      addToCart: (item) =>
        set((state) => {
          const existing = state.cart.find((i) => i.product.id === item.product.id);
          if (existing) {
            return {
              cart: state.cart.map((i) =>
                i.product.id === item.product.id
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i
              ),
            };
          }
          return { cart: [...state.cart, item] };
        }),

      removeFromCart: (productId) =>
        set((state) => ({ cart: state.cart.filter((i) => i.product.id !== productId) })),

      updateCartItem: (productId, quantity) =>
        set((state) => ({
          cart:
            quantity === 0
              ? state.cart.filter((i) => i.product.id !== productId)
              : state.cart.map((i) =>
                  i.product.id === productId ? { ...i, quantity } : i
                ),
        })),

      clearCart: () => set({ cart: [] }),

      setAdminLoggedIn: (val) => set({ isAdminLoggedIn: val }),

      setSelectedCategory: (id) => set({ selectedCategory: id }),

      setSearchQuery: (q) => set({ searchQuery: q }),

      setOrderType: (type) => set({ orderType: type }),

      setSelectedZone: (zone) => set({ selectedZone: zone }),

      setTableNumber: (num) => set({ tableNumber: num }),

      incrementViews: () =>
        set((state) => ({
          stats: { ...state.stats, totalViews: state.stats.totalViews + 1 },
        })),

      recordOrder: (items) =>
        set((state) => {
          const popularItems = [...state.stats.popularItems];
          items.forEach((item) => {
            const existing = popularItems.find((p) => p.id === item.product.id);
            if (existing) existing.count += item.quantity;
            else popularItems.push({ id: item.product.id, count: item.quantity });
          });
          return {
            stats: {
              ...state.stats,
              totalOrders: state.stats.totalOrders + 1,
              popularItems,
            },
          };
        }),
    }),
    { name: 'cafe-soul-store' }
  )
);
