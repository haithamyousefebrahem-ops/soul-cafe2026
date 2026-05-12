import { useState, useEffect } from 'react';
import { Grid3X3, List, LayoutGrid, MessageCircle } from 'lucide-react';
import { useStore } from '../../store/useStore';
import MenuHeader from './MenuHeader';
import CategoryTabs from './CategoryTabs';
import ProductCard from './ProductCard';
import CartDrawer from './CartDrawer';
import SocialLinksBar from './SocialLinks';
import WorkingHours from './WorkingHours';
import FeaturedSection from './FeaturedSection';
import AdminLogin from '../admin/AdminLogin';
import AdminPanel from '../admin/AdminPanel';

export default function MenuPage() {
  const {
    settings, products, categories, cart,
    selectedCategory, searchQuery, isAdminLoggedIn,
    incrementViews, setSelectedCategory
  } = useStore();
  const { theme } = settings;

  const [cartOpen, setCartOpen] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [activeLayout, setActiveLayout] = useState<'grid' | 'list' | 'masonry'>(theme.menuLayout);

  useEffect(() => {
    incrementViews();
  }, []);

  useEffect(() => {
    document.title = settings.seo.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', settings.seo.description);
  }, [settings.seo]);

  useEffect(() => {
    setActiveLayout(theme.menuLayout);
  }, [theme.menuLayout]);

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const isAr = theme.language !== 'en';

  // Filter products
  let filteredProducts = products.filter((p) => p.available);
  if (selectedCategory) {
    filteredProducts = filteredProducts.filter((p) => p.categoryId === selectedCategory);
  }
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filteredProducts = filteredProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.nameEn || '').toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }

  // Group by category
  const sortedCategories = [...categories].sort((a, b) => a.order - b.order);
  const groupedProducts = sortedCategories
    .map((cat) => ({
      category: cat,
      products: filteredProducts.filter((p) => p.categoryId === cat.id),
    }))
    .filter((g) => g.products.length > 0);

  const handleAdminClick = () => {
    if (isAdminLoggedIn) {
      setShowAdmin(true);
    } else {
      setShowAdminLogin(true);
    }
  };

  // After login, auto-open admin
  useEffect(() => {
    if (isAdminLoggedIn && showAdminLogin) {
      setShowAdminLogin(false);
      setShowAdmin(true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdminLoggedIn]);

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: theme.bgColor, fontFamily: `${theme.fontFamily}, sans-serif` }}
      dir={isAr ? 'rtl' : 'ltr'}
    >
      {/* Admin Panel */}
      {showAdmin && isAdminLoggedIn && (
        <AdminPanel onClose={() => setShowAdmin(false)} />
      )}

      {/* Admin Login */}
      {showAdminLogin && (
        <AdminLogin
          onClose={() => setShowAdminLogin(false)}
        />
      )}

      {/* Header */}
      <MenuHeader
        onCartClick={() => setCartOpen(true)}
        onAdminClick={handleAdminClick}
        cartCount={cartCount}
      />

      {/* Category Tabs */}
      <CategoryTabs />

      {/* Layout Toggle */}
      <div className="flex items-center justify-between px-4 py-2">
        <span className="text-xs opacity-50" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
          {filteredProducts.length} {isAr ? 'منتج' : 'items'}
        </span>
        <div className="flex gap-1">
          {([
            { type: 'grid', icon: <Grid3X3 size={14} /> },
            { type: 'list', icon: <List size={14} /> },
            { type: 'masonry', icon: <LayoutGrid size={14} /> },
          ] as const).map((l) => (
            <button
              key={l.type}
              onClick={() => setActiveLayout(l.type)}
              className="p-1.5 rounded-lg transition-all"
              style={{
                backgroundColor: activeLayout === l.type ? theme.primaryColor + '20' : 'transparent',
                color: activeLayout === l.type ? theme.primaryColor : theme.textColor + '50',
              }}
            >
              {l.icon}
            </button>
          ))}
        </div>
      </div>

      {/* Featured */}
      {!selectedCategory && !searchQuery && <FeaturedSection />}

      {/* Products */}
      <div className="px-4 pb-32">
        {groupedProducts.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🔍</div>
            <p className="opacity-50" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
              {isAr ? 'لا توجد نتائج' : 'No results found'}
            </p>
            {selectedCategory && (
              <button
                onClick={() => setSelectedCategory(null)}
                className="mt-3 text-sm underline"
                style={{ color: theme.primaryColor, fontFamily: 'Cairo' }}
              >
                {isAr ? 'عرض الكل' : 'Show all'}
              </button>
            )}
          </div>
        ) : (
          groupedProducts.map(({ category, products: catProducts }) => (
            <div key={category.id} className="mb-8">
              {/* Category Header */}
              <div
                className="flex items-center gap-2 mb-4 pb-2"
                style={{ borderBottom: `2px solid ${theme.primaryColor}30` }}
              >
                <span className="text-2xl">{category.icon}</span>
                <h2
                  className="text-lg font-black"
                  style={{ color: theme.textColor, fontFamily: 'Cairo' }}
                >
                  {isAr ? category.name : (category.nameEn || category.name)}
                </h2>
                <span
                  className="text-xs px-2 py-0.5 rounded-full font-bold"
                  style={{ backgroundColor: theme.primaryColor + '20', color: theme.primaryColor }}
                >
                  {catProducts.length}
                </span>
              </div>

              {/* Products Grid/List */}
              {activeLayout === 'list' ? (
                <div className="space-y-3">
                  {catProducts.map((product) => (
                    <ProductCard key={product.id} product={product} layout="list" />
                  ))}
                </div>
              ) : activeLayout === 'masonry' ? (
                <div className="columns-2 gap-3 space-y-3">
                  {catProducts.map((product) => (
                    <div key={product.id} className="break-inside-avoid mb-3">
                      <ProductCard product={product} layout="masonry" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {catProducts.map((product) => (
                    <ProductCard key={product.id} product={product} layout="grid" />
                  ))}
                </div>
              )}
            </div>
          ))
        )}

        {/* Working Hours */}
        <WorkingHours />

        {/* Social Links */}
        <SocialLinksBar />

        {/* About */}
        <div className="py-4 px-2 text-center">
          <p className="text-xs opacity-30" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
            {settings.name} © {new Date().getFullYear()}
          </p>
        </div>
      </div>

      {/* Floating Cart Button */}
      {cartCount > 0 && (
        <div className="fixed bottom-6 left-0 right-0 flex justify-center z-40 px-4">
          <button
            onClick={() => setCartOpen(true)}
            className="flex items-center gap-3 px-6 py-4 rounded-2xl text-white font-bold shadow-2xl transition-all active:scale-95"
            style={{ backgroundColor: theme.primaryColor, fontFamily: 'Cairo', maxWidth: '400px', width: '100%' }}
          >
            <span
              className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-xs font-black"
              style={{ color: theme.primaryColor }}
            >
              {cartCount}
            </span>
            <span className="flex-1 text-right">{isAr ? 'عرض السلة' : 'View Cart'}</span>
            <span>
              {cart.reduce((sum, i) => {
                const price = i.product.price;
                return sum + price * i.quantity;
              }, 0).toFixed(2)} {settings.currency}
            </span>
          </button>
        </div>
      )}

      {/* WhatsApp Floating */}
      {cartCount === 0 && settings.whatsappNumber && (
        <a
          href={`https://wa.me/${settings.whatsappNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 left-4 z-40 w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all hover:scale-110"
          style={{ backgroundColor: '#25D366' }}
        >
          <MessageCircle size={24} color="white" fill="white" />
        </a>
      )}

      {/* Cart Drawer */}
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
