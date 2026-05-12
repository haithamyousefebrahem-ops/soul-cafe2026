import { useState, useRef } from 'react';
import {
  X, Plus, Trash2, Edit3, Save, ToggleLeft, ToggleRight,
  Upload, RefreshCw, BarChart2, Settings, UtensilsCrossed,
  Globe, Clock, MapPin, Palette, Share2, ChevronDown, ChevronUp,
  Eye, EyeOff, Lock, LogOut
} from 'lucide-react';
import { useStore, Product, DeliveryZone } from '../../store/useStore';
import { generateId, imageToBase64, syncToGitHub } from '../../utils/helpers';
import toast from 'react-hot-toast';

type Tab = 'dashboard' | 'menu' | 'categories' | 'settings' | 'hours' | 'delivery' | 'social' | 'seo' | 'theme' | 'github';

export default function AdminPanel({ onClose }: { onClose: () => void }) {
  const store = useStore();
  const { settings, setAdminLoggedIn } = store;
  const { theme } = settings;
  const [tab, setTab] = useState<Tab>('dashboard');
  const [syncing, setSyncing] = useState(false);

  const handleLogout = () => {
    setAdminLoggedIn(false);
    onClose();
    toast.success('تم تسجيل الخروج');
  };

  const handleSync = async () => {
    setSyncing(true);
    const data = {
      settings: store.settings,
      categories: store.categories,
      products: store.products,
      lastSync: new Date().toISOString(),
    };
    const result = await syncToGitHub(
      settings.githubToken, settings.githubOwner, settings.githubRepo, data
    );
    setSyncing(false);
    if (result.success) toast.success(result.message, { style: { fontFamily: 'Cairo' } });
    else toast.error(result.message, { style: { fontFamily: 'Cairo' } });
  };

  const tabs = [
    { id: 'dashboard', label: 'الإحصائيات', icon: <BarChart2 size={18} /> },
    { id: 'menu', label: 'المنيو', icon: <UtensilsCrossed size={18} /> },
    { id: 'categories', label: 'الأصناف', icon: <Globe size={18} /> },
    { id: 'delivery', label: 'التوصيل', icon: <MapPin size={18} /> },
    { id: 'hours', label: 'أوقات العمل', icon: <Clock size={18} /> },
    { id: 'social', label: 'التواصل', icon: <Share2 size={18} /> },
    { id: 'theme', label: 'المظهر', icon: <Palette size={18} /> },
    { id: 'seo', label: 'SEO', icon: <Eye size={18} /> },
    { id: 'github', label: 'GitHub', icon: <Globe size={18} /> },
    { id: 'settings', label: 'الإعدادات', icon: <Settings size={18} /> },
  ] as const;

  return (
    <div className="fixed inset-0 z-50 flex" dir="rtl">
      {/* Sidebar */}
      <div
        className="w-64 flex-shrink-0 h-full overflow-y-auto flex flex-col"
        style={{ backgroundColor: theme.secondaryColor, borderLeft: `1px solid ${theme.primaryColor}20` }}
      >
        {/* Header */}
        <div className="p-4 flex items-center justify-between" style={{ borderBottom: `1px solid ${theme.primaryColor}20` }}>
          <div>
            <h2 className="font-black text-sm" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
              ⚙️ لوحة التحكم
            </h2>
            <p className="text-xs opacity-50" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
              {settings.name}
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg opacity-60 hover:opacity-100" style={{ color: theme.textColor }}>
            <X size={16} />
          </button>
        </div>

        {/* Status Toggle */}
        <div className="p-3 mx-3 my-2 rounded-xl" style={{ backgroundColor: theme.bgColor }}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
              {settings.isOpen ? '🟢 مفتوح' : '🔴 مغلق'}
            </span>
            <button
              onClick={() => store.updateSettings({ isOpen: !settings.isOpen })}
              className="transition-all"
              style={{ color: settings.isOpen ? '#22c55e' : '#ef4444' }}
            >
              {settings.isOpen ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
            </button>
          </div>
        </div>

        {/* Sync Button */}
        <div className="px-3 mb-2">
          <button
            onClick={handleSync}
            disabled={syncing}
            className="w-full py-2 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 transition-all"
            style={{ backgroundColor: '#2da44e' }}
          >
            <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
            {syncing ? 'جاري المزامنة...' : 'مزامنة GitHub'}
          </button>
        </div>

        {/* Nav Tabs */}
        <nav className="flex-1 px-2 py-1 space-y-0.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as Tab)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all text-right"
              style={{
                backgroundColor: tab === t.id ? theme.primaryColor + '20' : 'transparent',
                color: tab === t.id ? theme.primaryColor : theme.textColor + '99',
                fontFamily: 'Cairo',
                fontWeight: tab === t.id ? 700 : 400,
              }}
            >
              <span style={{ color: tab === t.id ? theme.primaryColor : theme.textColor + '60' }}>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-3">
          <button
            onClick={handleLogout}
            className="w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 text-red-400 transition-all hover:bg-red-400/10"
            style={{ fontFamily: 'Cairo' }}
          >
            <LogOut size={14} />
            تسجيل الخروج
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 h-full overflow-y-auto" style={{ backgroundColor: theme.bgColor }}>
        <div className="p-4 max-w-3xl">
          {tab === 'dashboard' && <DashboardTab />}
          {tab === 'menu' && <MenuTab />}
          {tab === 'categories' && <CategoriesTab />}
          {tab === 'delivery' && <DeliveryTab />}
          {tab === 'hours' && <HoursTab />}
          {tab === 'social' && <SocialTab />}
          {tab === 'theme' && <ThemeTab />}
          {tab === 'seo' && <SEOTab />}
          {tab === 'github' && <GithubTab onSync={handleSync} syncing={syncing} />}
          {tab === 'settings' && <SettingsTab />}
        </div>
      </div>
    </div>
  );
}

// ───────────────────────────────────────────────
// DASHBOARD TAB
// ───────────────────────────────────────────────
function DashboardTab() {
  const { stats, products, categories, settings } = useStore();
  const { theme, currency } = settings;

  const popularProducts = stats.popularItems
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
    .map((item) => ({ ...item, product: products.find((p) => p.id === item.id) }))
    .filter((item) => item.product);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-black" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>📊 الإحصائيات</h2>

      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'إجمالي الطلبات', value: stats.totalOrders, icon: '📦', color: '#C8973A' },
          { label: 'المشاهدات', value: stats.totalViews, icon: '👁️', color: '#3b82f6' },
          { label: 'المنتجات', value: products.length, icon: '🍽️', color: '#22c55e' },
          { label: 'الأصناف', value: categories.length, icon: '📂', color: '#a855f7' },
        ].map((stat) => (
          <div key={stat.label} className="p-4 rounded-2xl" style={{ backgroundColor: theme.secondaryColor }}>
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className="text-2xl font-black" style={{ color: stat.color, fontFamily: 'Cairo' }}>{stat.value}</div>
            <div className="text-xs opacity-60" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {popularProducts.length > 0 && (
        <div className="p-4 rounded-2xl" style={{ backgroundColor: theme.secondaryColor }}>
          <h3 className="font-black mb-3 text-sm" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>🔥 الأكثر طلباً</h3>
          <div className="space-y-2">
            {popularProducts.map((item, i) => (
              <div key={item.id} className="flex items-center gap-3">
                <span className="w-5 text-center text-xs font-bold" style={{ color: theme.primaryColor }}>{i + 1}</span>
                <div className="flex-1">
                  <div className="text-sm font-bold" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
                    {item.product?.name}
                  </div>
                  <div className="h-1.5 rounded-full mt-1" style={{ backgroundColor: theme.primaryColor + '20' }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        backgroundColor: theme.primaryColor,
                        width: `${Math.min(100, (item.count / (popularProducts[0]?.count || 1)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
                <span className="text-xs font-bold" style={{ color: theme.primaryColor, fontFamily: 'Cairo' }}>
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="p-4 rounded-2xl" style={{ backgroundColor: theme.secondaryColor }}>
        <h3 className="font-black mb-2 text-sm" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>💰 الإيرادات المقدرة</h3>
        <p className="text-3xl font-black" style={{ color: theme.primaryColor, fontFamily: 'Cairo' }}>
          {products.reduce((sum, p) => sum + (p.price * (stats.popularItems.find(i => i.id === p.id)?.count || 0)), 0).toFixed(2)} {currency}
        </p>
      </div>
    </div>
  );
}

// ───────────────────────────────────────────────
// MENU TAB
// ───────────────────────────────────────────────
function MenuTab() {
  const store = useStore();
  const { products, categories, settings } = store;
  const { theme, currency } = settings;
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [filterCat, setFilterCat] = useState<string>('all');
  const imgRef = useRef<HTMLInputElement>(null);
  const multiImgRef = useRef<HTMLInputElement>(null);
  const [productImages, setProductImages] = useState<string[]>([]);
  const [mainImageIndex, setMainImageIndex] = useState(0);

  const emptyProduct: Omit<Product, 'id'> = {
    name: '', nameEn: '', description: '', price: 0, dineInPrice: undefined,
    image: '', categoryId: categories[0]?.id || '', available: true, featured: false,
  };
  const [form, setForm] = useState<Omit<Product, 'id'>>(emptyProduct);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const base64 = await imageToBase64(file);
      setForm((prev) => ({ ...prev, image: base64 }));
      setProductImages([base64]);
      setMainImageIndex(0);
    } catch {
      toast.error('فشل رفع الصورة');
    }
  };

  const handleMultiImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    try {
      const images = await Promise.all(files.map(imageToBase64));
      const merged = [...productImages, ...images];
      setProductImages(merged);
      setForm((prev) => ({ ...prev, image: merged[mainImageIndex] || merged[0] }));
    } catch {
      toast.error('فشل رفع الصور');
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setForm({ ...product });
    setProductImages(product.image ? [product.image] : []);
    setMainImageIndex(0);
    setShowForm(true);
  };

  const handleSave = () => {
    if (!form.name || !form.categoryId) {
      toast.error('الاسم والصنف مطلوبان');
      return;
    }
    const finalImage = productImages[mainImageIndex] || form.image || '/images/default-product.jpg';
    const productData = { ...form, image: finalImage };
    if (editingProduct) {
      store.updateProduct(editingProduct.id, productData);
      toast.success('تم تحديث المنتج ✅');
    } else {
      store.addProduct({ ...productData, id: generateId() });
      toast.success('تم إضافة المنتج ✅');
    }
    setShowForm(false);
    setEditingProduct(null);
    setForm(emptyProduct);
    setProductImages([]);
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنت متأكد من الحذف؟')) {
      store.deleteProduct(id);
      toast.success('تم الحذف');
    }
  };

  const filtered = filterCat === 'all' ? products : products.filter((p) => p.categoryId === filterCat);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>🍽️ إدارة المنيو</h2>
        <button
          onClick={() => { setShowForm(true); setEditingProduct(null); setForm(emptyProduct); setProductImages([]); }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white"
          style={{ backgroundColor: theme.primaryColor, fontFamily: 'Cairo' }}
        >
          <Plus size={16} /> إضافة منتج
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setFilterCat('all')}
          className="px-3 py-1.5 rounded-full text-xs font-bold transition-all"
          style={{
            backgroundColor: filterCat === 'all' ? theme.primaryColor : theme.secondaryColor,
            color: filterCat === 'all' ? '#fff' : theme.textColor,
            fontFamily: 'Cairo',
          }}
        >
          الكل ({products.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setFilterCat(cat.id)}
            className="px-3 py-1.5 rounded-full text-xs font-bold transition-all"
            style={{
              backgroundColor: filterCat === cat.id ? theme.primaryColor : theme.secondaryColor,
              color: filterCat === cat.id ? '#fff' : theme.textColor,
              fontFamily: 'Cairo',
            }}
          >
            {cat.icon} {cat.name} ({products.filter((p) => p.categoryId === cat.id).length})
          </button>
        ))}
      </div>

      {/* Product Form */}
      {showForm && (
        <div className="p-4 rounded-2xl border" style={{ backgroundColor: theme.secondaryColor, borderColor: theme.primaryColor + '40' }}>
          <h3 className="font-black mb-4 text-sm" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
            {editingProduct ? '✏️ تعديل المنتج' : '➕ منتج جديد'}
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <input
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="اسم المنتج (عربي)"
              className="col-span-2 px-3 py-2 rounded-xl text-sm outline-none"
              style={{ backgroundColor: theme.bgColor, color: theme.textColor, fontFamily: 'Cairo', border: `1px solid ${theme.primaryColor}30` }}
            />
            <input
              value={form.nameEn || ''}
              onChange={(e) => setForm((prev) => ({ ...prev, nameEn: e.target.value }))}
              placeholder="Product name (English)"
              className="col-span-2 px-3 py-2 rounded-xl text-sm outline-none"
              style={{ backgroundColor: theme.bgColor, color: theme.textColor, border: `1px solid ${theme.primaryColor}30` }}
            />
            <textarea
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="الوصف"
              className="col-span-2 px-3 py-2 rounded-xl text-sm outline-none resize-none"
              style={{ backgroundColor: theme.bgColor, color: theme.textColor, fontFamily: 'Cairo', border: `1px solid ${theme.primaryColor}30` }}
              rows={2}
            />
            <div>
              <label className="text-xs opacity-60 block mb-1" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
                السعر (التوصيل والاستلام)
              </label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => setForm((prev) => ({ ...prev, price: Number(e.target.value) }))}
                placeholder={`السعر (${currency})`}
                className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                style={{ backgroundColor: theme.bgColor, color: theme.textColor, fontFamily: 'Cairo', border: `1px solid ${theme.primaryColor}30` }}
              />
            </div>
            <div>
              <label className="text-xs opacity-60 block mb-1" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
                سعر الطاولة (اختياري)
              </label>
              <input
                type="number"
                value={form.dineInPrice ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, dineInPrice: e.target.value ? Number(e.target.value) : undefined }))}
                placeholder={`سعر الطاولة (${currency})`}
                className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                style={{ backgroundColor: theme.bgColor, color: theme.textColor, fontFamily: 'Cairo', border: `1px solid ${theme.primaryColor}30` }}
              />
            </div>
            <select
              value={form.categoryId}
              onChange={(e) => setForm((prev) => ({ ...prev, categoryId: e.target.value }))}
              className="col-span-2 px-3 py-2 rounded-xl text-sm outline-none"
              style={{ backgroundColor: theme.bgColor, color: theme.textColor, fontFamily: 'Cairo', border: `1px solid ${theme.primaryColor}30` }}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
              ))}
            </select>

            {/* Image Upload */}
            <div className="col-span-2">
              <label className="text-xs opacity-60 block mb-2" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
                صور المنتج
              </label>
              <div className="flex gap-2 flex-wrap mb-2">
                {productImages.map((img, i) => (
                  <div
                    key={i}
                    className="relative w-16 h-16 rounded-xl overflow-hidden cursor-pointer border-2"
                    style={{ borderColor: i === mainImageIndex ? theme.primaryColor : 'transparent' }}
                    onClick={() => { setMainImageIndex(i); setForm((prev) => ({ ...prev, image: img })); }}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                    {i === mainImageIndex && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <span className="text-white text-xs">رئيسية</span>
                      </div>
                    )}
                  </div>
                ))}
                <button
                  onClick={() => multiImgRef.current?.click()}
                  className="w-16 h-16 rounded-xl border-2 border-dashed flex items-center justify-center"
                  style={{ borderColor: theme.primaryColor + '40', color: theme.primaryColor }}
                >
                  <Plus size={20} />
                </button>
              </div>
              <input ref={imgRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              <input ref={multiImgRef} type="file" accept="image/*" multiple className="hidden" onChange={handleMultiImageUpload} />
              {productImages.length === 0 && (
                <button
                  onClick={() => imgRef.current?.click()}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm border-dashed border-2 transition-all"
                  style={{ borderColor: theme.primaryColor + '40', color: theme.primaryColor, fontFamily: 'Cairo' }}
                >
                  <Upload size={16} /> رفع صورة
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <label className="text-sm" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>متاح</label>
              <button onClick={() => setForm((prev) => ({ ...prev, available: !prev.available }))} style={{ color: form.available ? '#22c55e' : '#ef4444' }}>
                {form.available ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
              </button>
            </div>
            <div className="flex items-center gap-3">
              <label className="text-sm" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>مميز ⭐</label>
              <button onClick={() => setForm((prev) => ({ ...prev, featured: !prev.featured }))} style={{ color: form.featured ? theme.primaryColor : '#666' }}>
                {form.featured ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
              </button>
            </div>
          </div>

          <div className="flex gap-2 mt-4">
            <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white" style={{ backgroundColor: theme.primaryColor, fontFamily: 'Cairo' }}>
              <Save size={16} /> حفظ
            </button>
            <button onClick={() => { setShowForm(false); setEditingProduct(null); }} className="px-4 py-2 rounded-xl text-sm font-bold opacity-60" style={{ color: theme.textColor, fontFamily: 'Cairo', backgroundColor: theme.bgColor }}>
              إلغاء
            </button>
          </div>
        </div>
      )}

      {/* Products List */}
      <div className="space-y-2">
        {filtered.map((product) => (
          <div
            key={product.id}
            className="flex items-center gap-3 p-3 rounded-2xl"
            style={{ backgroundColor: theme.secondaryColor }}
          >
            <img
              src={product.image || '/images/default-product.jpg'}
              alt={product.name}
              className="w-14 h-14 rounded-xl object-cover"
              onError={(e) => { (e.target as HTMLImageElement).src = '/images/default-product.jpg'; }}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm truncate" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>{product.name}</span>
                {product.featured && <span className="text-xs">⭐</span>}
                {!product.available && <span className="text-xs px-1.5 py-0.5 rounded-full bg-red-500/20 text-red-400" style={{ fontFamily: 'Cairo' }}>نفذ</span>}
              </div>
              <div className="text-xs opacity-60" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
                {categories.find((c) => c.id === product.categoryId)?.name}
              </div>
              <div className="text-sm font-bold" style={{ color: theme.primaryColor, fontFamily: 'Cairo' }}>
                {product.price} {currency}
                {product.dineInPrice != null && <span className="opacity-60 mr-2 text-xs">طاولة: {product.dineInPrice} {currency}</span>}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => store.updateProduct(product.id, { available: !product.available })}
                className="p-2 rounded-lg"
                style={{ color: product.available ? '#22c55e' : '#ef4444', backgroundColor: theme.bgColor }}
              >
                {product.available ? <Eye size={16} /> : <EyeOff size={16} />}
              </button>
              <button onClick={() => handleEdit(product)} className="p-2 rounded-lg" style={{ color: theme.primaryColor, backgroundColor: theme.bgColor }}>
                <Edit3 size={16} />
              </button>
              <button onClick={() => handleDelete(product.id)} className="p-2 rounded-lg text-red-400" style={{ backgroundColor: theme.bgColor }}>
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ───────────────────────────────────────────────
// CATEGORIES TAB
// ───────────────────────────────────────────────
function CategoriesTab() {
  const store = useStore();
  const { categories, settings } = store;
  const { theme } = settings;
  const [form, setForm] = useState({ name: '', nameEn: '', icon: '🍽️' });
  const [editingId, setEditingId] = useState<string | null>(null);

  const emojis = ['☕', '🧊', '🍊', '🥪', '🍰', '🍕', '🍔', '🥗', '🍜', '🍣', '🥤', '🧁', '🍩', '🥐', '🫖', '🍱', '🥩', '🍝'];

  const handleSave = () => {
    if (!form.name) { toast.error('اسم الصنف مطلوب'); return; }
    if (editingId) {
      store.updateCategory(editingId, form);
      toast.success('تم التحديث ✅');
      setEditingId(null);
    } else {
      store.addCategory({ ...form, id: generateId(), order: categories.length + 1 });
      toast.success('تم إضافة الصنف ✅');
    }
    setForm({ name: '', nameEn: '', icon: '🍽️' });
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-black" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>📂 إدارة الأصناف</h2>

      <div className="p-4 rounded-2xl" style={{ backgroundColor: theme.secondaryColor }}>
        <h3 className="font-bold text-sm mb-3" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
          {editingId ? '✏️ تعديل صنف' : '➕ صنف جديد'}
        </h3>
        <div className="space-y-3">
          <div className="flex gap-2 flex-wrap">
            {emojis.map((e) => (
              <button
                key={e}
                onClick={() => setForm((p) => ({ ...p, icon: e }))}
                className="w-9 h-9 rounded-xl text-xl transition-all"
                style={{ backgroundColor: form.icon === e ? theme.primaryColor + '30' : theme.bgColor, border: `2px solid ${form.icon === e ? theme.primaryColor : 'transparent'}` }}
              >
                {e}
              </button>
            ))}
          </div>
          <input
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="اسم الصنف (عربي)"
            className="w-full px-3 py-2 rounded-xl text-sm outline-none"
            style={{ backgroundColor: theme.bgColor, color: theme.textColor, fontFamily: 'Cairo', border: `1px solid ${theme.primaryColor}30` }}
          />
          <input
            value={form.nameEn}
            onChange={(e) => setForm((p) => ({ ...p, nameEn: e.target.value }))}
            placeholder="Category name (English)"
            className="w-full px-3 py-2 rounded-xl text-sm outline-none"
            style={{ backgroundColor: theme.bgColor, color: theme.textColor, border: `1px solid ${theme.primaryColor}30` }}
          />
          <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white" style={{ backgroundColor: theme.primaryColor, fontFamily: 'Cairo' }}>
            <Save size={16} /> {editingId ? 'تحديث' : 'إضافة'}
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {categories.map((cat) => (
          <div key={cat.id} className="flex items-center gap-3 p-3 rounded-2xl" style={{ backgroundColor: theme.secondaryColor }}>
            <span className="text-2xl">{cat.icon}</span>
            <div className="flex-1">
              <div className="font-bold text-sm" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>{cat.name}</div>
              {cat.nameEn && <div className="text-xs opacity-50" style={{ color: theme.textColor }}>{cat.nameEn}</div>}
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => { setEditingId(cat.id); setForm({ name: cat.name, nameEn: cat.nameEn || '', icon: cat.icon }); }}
                className="p-2 rounded-lg"
                style={{ color: theme.primaryColor, backgroundColor: theme.bgColor }}
              >
                <Edit3 size={16} />
              </button>
              <button
                onClick={() => { if (confirm('حذف الصنف وكل منتجاته؟')) store.deleteCategory(cat.id); }}
                className="p-2 rounded-lg text-red-400"
                style={{ backgroundColor: theme.bgColor }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ───────────────────────────────────────────────
// DELIVERY TAB
// ───────────────────────────────────────────────
function DeliveryTab() {
  const store = useStore();
  const { settings } = store;
  const { theme, currency } = settings;
  const [form, setForm] = useState<Omit<DeliveryZone, 'id'>>({ name: '', price: 0 });
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSave = () => {
    if (!form.name) { toast.error('اسم المنطقة مطلوب'); return; }
    const zones = [...settings.deliveryZones];
    if (editingId) {
      const idx = zones.findIndex((z) => z.id === editingId);
      if (idx !== -1) zones[idx] = { ...form, id: editingId };
      store.updateSettings({ deliveryZones: zones });
      toast.success('تم التحديث ✅');
      setEditingId(null);
    } else {
      store.updateSettings({ deliveryZones: [...zones, { ...form, id: generateId() }] });
      toast.success('تمت الإضافة ✅');
    }
    setForm({ name: '', price: 0 });
  };

  const handleDelete = (id: string) => {
    store.updateSettings({ deliveryZones: settings.deliveryZones.filter((z) => z.id !== id) });
    toast.success('تم الحذف');
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-black" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>🚗 مناطق التوصيل</h2>

      {/* Order type toggles */}
      <div className="p-4 rounded-2xl" style={{ backgroundColor: theme.secondaryColor }}>
        <h3 className="font-bold text-sm mb-3" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>خيارات الطلب</h3>
        {[
          { key: 'delivery', label: '🚗 توصيل' },
          { key: 'pickup', label: '🏃 استلام' },
          { key: 'dineIn', label: '🍽️ على الطاولة' },
        ].map((opt) => (
          <div key={opt.key} className="flex items-center justify-between py-2">
            <span className="text-sm" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>{opt.label}</span>
            <button
              onClick={() => store.updateSettings({
                orderTypes: { ...settings.orderTypes, [opt.key]: !settings.orderTypes[opt.key as keyof typeof settings.orderTypes] }
              })}
              style={{ color: settings.orderTypes[opt.key as keyof typeof settings.orderTypes] ? '#22c55e' : '#ef4444' }}
            >
              {settings.orderTypes[opt.key as keyof typeof settings.orderTypes] ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
            </button>
          </div>
        ))}

        <div className="flex items-center justify-between py-2 mt-1 border-t" style={{ borderColor: theme.primaryColor + '20' }}>
          <span className="text-sm" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>إظهار رقم الطاولة</span>
          <button
            onClick={() => store.updateSettings({ showTableOption: !settings.showTableOption })}
            style={{ color: settings.showTableOption ? '#22c55e' : '#ef4444' }}
          >
            {settings.showTableOption ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
          </button>
        </div>
        <div className="mt-2">
          <label className="text-xs opacity-60 block mb-1" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>عدد الطاولات</label>
          <input
            type="number"
            value={settings.tableCount}
            onChange={(e) => store.updateSettings({ tableCount: Number(e.target.value) })}
            className="w-full px-3 py-2 rounded-xl text-sm outline-none"
            style={{ backgroundColor: theme.bgColor, color: theme.textColor, fontFamily: 'Cairo', border: `1px solid ${theme.primaryColor}30` }}
          />
        </div>
      </div>

      {/* Zone Form */}
      <div className="p-4 rounded-2xl" style={{ backgroundColor: theme.secondaryColor }}>
        <h3 className="font-bold text-sm mb-3" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
          {editingId ? '✏️ تعديل منطقة' : '➕ منطقة جديدة'}
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <input
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="اسم المنطقة"
            className="px-3 py-2 rounded-xl text-sm outline-none"
            style={{ backgroundColor: theme.bgColor, color: theme.textColor, fontFamily: 'Cairo', border: `1px solid ${theme.primaryColor}30` }}
          />
          <input
            type="number"
            value={form.price}
            onChange={(e) => setForm((p) => ({ ...p, price: Number(e.target.value) }))}
            placeholder={`السعر (${currency})`}
            className="px-3 py-2 rounded-xl text-sm outline-none"
            style={{ backgroundColor: theme.bgColor, color: theme.textColor, fontFamily: 'Cairo', border: `1px solid ${theme.primaryColor}30` }}
          />
        </div>
        <button onClick={handleSave} className="mt-3 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white" style={{ backgroundColor: theme.primaryColor, fontFamily: 'Cairo' }}>
          <Save size={16} /> {editingId ? 'تحديث' : 'إضافة'}
        </button>
      </div>

      {/* Zones List */}
      <div className="space-y-2">
        {settings.deliveryZones.map((zone) => (
          <div key={zone.id} className="flex items-center gap-3 p-3 rounded-2xl" style={{ backgroundColor: theme.secondaryColor }}>
            <MapPin size={18} style={{ color: theme.primaryColor }} />
            <div className="flex-1">
              <div className="font-bold text-sm" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>{zone.name}</div>
              <div className="text-sm font-bold" style={{ color: theme.primaryColor, fontFamily: 'Cairo' }}>{zone.price} {currency}</div>
            </div>
            <div className="flex gap-1">
              <button onClick={() => { setEditingId(zone.id); setForm({ name: zone.name, price: zone.price }); }} className="p-2 rounded-lg" style={{ color: theme.primaryColor, backgroundColor: theme.bgColor }}>
                <Edit3 size={16} />
              </button>
              <button onClick={() => handleDelete(zone.id)} className="p-2 rounded-lg text-red-400" style={{ backgroundColor: theme.bgColor }}>
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ───────────────────────────────────────────────
// HOURS TAB
// ───────────────────────────────────────────────
function HoursTab() {
  const store = useStore();
  const { settings } = store;
  const { theme } = settings;

  const updateHour = (index: number, field: string, value: string | boolean) => {
    const hours = [...settings.workingHours];
    hours[index] = { ...hours[index], [field]: value };
    store.updateSettings({ workingHours: hours });
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-black" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>⏰ أوقات العمل</h2>

      <div className="space-y-2">
        {settings.workingHours.map((day, i) => (
          <div key={day.day} className="p-3 rounded-2xl" style={{ backgroundColor: theme.secondaryColor }}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-sm" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>{day.day}</span>
              <button onClick={() => updateHour(i, 'isOpen', !day.isOpen)} style={{ color: day.isOpen ? '#22c55e' : '#ef4444' }}>
                {day.isOpen ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
              </button>
            </div>
            {day.isOpen && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs opacity-50 block mb-1" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>فتح</label>
                  <input
                    type="time"
                    value={day.open}
                    onChange={(e) => updateHour(i, 'open', e.target.value)}
                    className="w-full px-2 py-1.5 rounded-xl text-sm outline-none"
                    style={{ backgroundColor: theme.bgColor, color: theme.textColor, border: `1px solid ${theme.primaryColor}30` }}
                  />
                </div>
                <div>
                  <label className="text-xs opacity-50 block mb-1" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>إغلاق</label>
                  <input
                    type="time"
                    value={day.close}
                    onChange={(e) => updateHour(i, 'close', e.target.value)}
                    className="w-full px-2 py-1.5 rounded-xl text-sm outline-none"
                    style={{ backgroundColor: theme.bgColor, color: theme.textColor, border: `1px solid ${theme.primaryColor}30` }}
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ───────────────────────────────────────────────
// SOCIAL TAB
// ───────────────────────────────────────────────
function SocialTab() {
  const store = useStore();
  const { settings } = store;
  const { theme } = settings;

  const platforms = [
    { key: 'whatsapp', label: '💬 WhatsApp', placeholder: 'https://wa.me/...' },
    { key: 'instagram', label: '📷 Instagram', placeholder: 'https://instagram.com/...' },
    { key: 'facebook', label: '👤 Facebook', placeholder: 'https://facebook.com/...' },
    { key: 'tiktok', label: '🎵 TikTok', placeholder: 'https://tiktok.com/@...' },
    { key: 'twitter', label: '𝕏 X (Twitter)', placeholder: 'https://x.com/...' },
    { key: 'snapchat', label: '👻 Snapchat', placeholder: 'https://snapchat.com/add/...' },
    { key: 'youtube', label: '▶️ YouTube', placeholder: 'https://youtube.com/@...' },
    { key: 'telegram', label: '✈️ Telegram', placeholder: 'https://t.me/...' },
    { key: 'threads', label: '🧵 Threads', placeholder: 'https://threads.net/@...' },
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-black" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>📱 روابط التواصل الاجتماعي</h2>

      <div className="space-y-3">
        {platforms.map((p) => (
          <div key={p.key}>
            <label className="text-xs font-bold opacity-70 block mb-1" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
              {p.label}
            </label>
            <input
              value={settings.socialLinks[p.key as keyof typeof settings.socialLinks]}
              onChange={(e) => store.updateSettings({
                socialLinks: { ...settings.socialLinks, [p.key]: e.target.value }
              })}
              placeholder={p.placeholder}
              className="w-full px-3 py-2 rounded-xl text-sm outline-none"
              style={{ backgroundColor: theme.secondaryColor, color: theme.textColor, border: `1px solid ${theme.primaryColor}20` }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// ───────────────────────────────────────────────
// THEME TAB
// ───────────────────────────────────────────────
function ThemeTab() {
  const store = useStore();
  const { settings } = store;
  const { theme } = settings;
  const avatarRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const base64 = await imageToBase64(file);
    store.updateSettings({ avatar: base64 });
    toast.success('تم تحديث الصورة الشخصية ✅');
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const images = await Promise.all(files.map(imageToBase64));
    store.updateSettings({ coverImages: [...settings.coverImages, ...images] });
    toast.success('تمت إضافة صور الغلاف ✅');
  };

  const removeCover = (index: number) => {
    const imgs = settings.coverImages.filter((_, i) => i !== index);
    store.updateSettings({ coverImages: imgs.length > 0 ? imgs : ['/images/cover.jpg'] });
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-black" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>🎨 المظهر والتصميم</h2>

      {/* Avatar & Cover */}
      <div className="p-4 rounded-2xl" style={{ backgroundColor: theme.secondaryColor }}>
        <h3 className="font-bold text-sm mb-3" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>الصور</h3>

        <div className="flex items-center gap-4 mb-4">
          <img src={settings.avatar} alt="" className="w-16 h-16 rounded-2xl object-cover" onError={(e) => { (e.target as HTMLImageElement).src = '/images/avatar.jpg'; }} />
          <div>
            <p className="text-sm font-bold mb-1" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>الصورة الشخصية</p>
            <button
              onClick={() => avatarRef.current?.click()}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold"
              style={{ backgroundColor: theme.primaryColor + '20', color: theme.primaryColor, fontFamily: 'Cairo' }}
            >
              <Upload size={14} /> تغيير الصورة
            </button>
            <input ref={avatarRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </div>
        </div>

        <div>
          <p className="text-sm font-bold mb-2" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>صور الغلاف</p>
          <div className="flex gap-2 flex-wrap mb-2">
            {settings.coverImages.map((img, i) => (
              <div key={i} className="relative w-20 h-14 rounded-xl overflow-hidden group">
                <img src={img} alt="" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = '/images/cover.jpg'; }} />
                <button
                  onClick={() => removeCover(i)}
                  className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={10} />
                </button>
              </div>
            ))}
            <button
              onClick={() => coverRef.current?.click()}
              className="w-20 h-14 rounded-xl border-2 border-dashed flex items-center justify-center"
              style={{ borderColor: theme.primaryColor + '40', color: theme.primaryColor }}
            >
              <Plus size={20} />
            </button>
          </div>
          <input ref={coverRef} type="file" accept="image/*" multiple className="hidden" onChange={handleCoverUpload} />
        </div>
      </div>

      {/* Colors */}
      <div className="p-4 rounded-2xl" style={{ backgroundColor: theme.secondaryColor }}>
        <h3 className="font-bold text-sm mb-3" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>الألوان</h3>
        {[
          { key: 'primaryColor', label: 'اللون الرئيسي' },
          { key: 'secondaryColor', label: 'لون البطاقات' },
          { key: 'bgColor', label: 'لون الخلفية' },
          { key: 'textColor', label: 'لون النصوص' },
          { key: 'accentColor', label: 'لون التمييز' },
        ].map((c) => (
          <div key={c.key} className="flex items-center justify-between py-2">
            <span className="text-sm" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>{c.label}</span>
            <div className="flex items-center gap-2">
              <span className="text-xs opacity-50" style={{ color: theme.textColor }}>{theme[c.key as keyof typeof theme]}</span>
              <input
                type="color"
                value={theme[c.key as keyof typeof theme] as string}
                onChange={(e) => store.updateSettings({ theme: { ...theme, [c.key]: e.target.value } })}
                className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0"
                style={{ backgroundColor: 'transparent' }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Layout */}
      <div className="p-4 rounded-2xl" style={{ backgroundColor: theme.secondaryColor }}>
        <h3 className="font-bold text-sm mb-3" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>طريقة العرض</h3>
        <div className="grid grid-cols-3 gap-2">
          {(['grid', 'list', 'masonry'] as const).map((layout) => (
            <button
              key={layout}
              onClick={() => store.updateSettings({ theme: { ...theme, menuLayout: layout } })}
              className="py-2 rounded-xl text-xs font-bold transition-all"
              style={{
                backgroundColor: theme.menuLayout === layout ? theme.primaryColor : theme.bgColor,
                color: theme.menuLayout === layout ? '#fff' : theme.textColor,
                fontFamily: 'Cairo',
              }}
            >
              {layout === 'grid' ? '⊞ شبكة' : layout === 'list' ? '☰ قائمة' : '⊟ متداخل'}
            </button>
          ))}
        </div>
      </div>

      {/* Language */}
      <div className="p-4 rounded-2xl" style={{ backgroundColor: theme.secondaryColor }}>
        <h3 className="font-bold text-sm mb-3" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>اللغة</h3>
        <div className="grid grid-cols-3 gap-2">
          {([{ key: 'ar', label: 'عربي' }, { key: 'en', label: 'English' }, { key: 'both', label: 'كلاهما' }] as const).map((lang) => (
            <button
              key={lang.key}
              onClick={() => store.updateSettings({ theme: { ...theme, language: lang.key } })}
              className="py-2 rounded-xl text-xs font-bold transition-all"
              style={{
                backgroundColor: theme.language === lang.key ? theme.primaryColor : theme.bgColor,
                color: theme.language === lang.key ? '#fff' : theme.textColor,
                fontFamily: 'Cairo',
              }}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ───────────────────────────────────────────────
// SEO TAB
// ───────────────────────────────────────────────
function SEOTab() {
  const store = useStore();
  const { settings } = store;
  const { theme } = settings;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-black" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>🔍 تحسين محركات البحث (SEO)</h2>

      <div className="p-4 rounded-2xl space-y-3" style={{ backgroundColor: theme.secondaryColor }}>
        <div>
          <label className="text-xs font-bold opacity-70 block mb-1" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>عنوان الصفحة</label>
          <input
            value={settings.seo.title}
            onChange={(e) => store.updateSettings({ seo: { ...settings.seo, title: e.target.value } })}
            className="w-full px-3 py-2 rounded-xl text-sm outline-none"
            style={{ backgroundColor: theme.bgColor, color: theme.textColor, fontFamily: 'Cairo', border: `1px solid ${theme.primaryColor}30` }}
          />
        </div>
        <div>
          <label className="text-xs font-bold opacity-70 block mb-1" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>الوصف</label>
          <textarea
            value={settings.seo.description}
            onChange={(e) => store.updateSettings({ seo: { ...settings.seo, description: e.target.value } })}
            className="w-full px-3 py-2 rounded-xl text-sm outline-none resize-none"
            style={{ backgroundColor: theme.bgColor, color: theme.textColor, fontFamily: 'Cairo', border: `1px solid ${theme.primaryColor}30` }}
            rows={3}
          />
        </div>
        <div>
          <label className="text-xs font-bold opacity-70 block mb-1" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>الكلمات المفتاحية</label>
          <input
            value={settings.seo.keywords}
            onChange={(e) => store.updateSettings({ seo: { ...settings.seo, keywords: e.target.value } })}
            placeholder="كلمة1, كلمة2, كلمة3"
            className="w-full px-3 py-2 rounded-xl text-sm outline-none"
            style={{ backgroundColor: theme.bgColor, color: theme.textColor, fontFamily: 'Cairo', border: `1px solid ${theme.primaryColor}30` }}
          />
        </div>
      </div>

      <div className="p-4 rounded-2xl" style={{ backgroundColor: theme.secondaryColor }}>
        <h3 className="font-bold text-sm mb-2" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>معاينة نتيجة البحث</h3>
        <div className="p-3 rounded-xl" style={{ backgroundColor: theme.bgColor }}>
          <div className="text-blue-400 text-sm font-semibold truncate">{settings.seo.title}</div>
          <div className="text-green-400 text-xs mt-0.5">cafesoul.com</div>
          <div className="text-gray-400 text-xs mt-1 line-clamp-2">{settings.seo.description}</div>
        </div>
      </div>
    </div>
  );
}

// ───────────────────────────────────────────────
// GITHUB TAB
// ───────────────────────────────────────────────
function GithubTab({ onSync, syncing }: { onSync: () => void; syncing: boolean }) {
  const store = useStore();
  const { settings } = store;
  const { theme } = settings;
  const [showToken, setShowToken] = useState(false);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-black" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>🐙 مزامنة GitHub</h2>

      <div className="p-4 rounded-2xl space-y-3" style={{ backgroundColor: theme.secondaryColor }}>
        <p className="text-xs opacity-60" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
          اربط مع GitHub لمزامنة بيانات المنيو وحفظها تلقائياً
        </p>

        <div>
          <label className="text-xs font-bold opacity-70 block mb-1" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
            GitHub Token
          </label>
          <div className="relative">
            <input
              type={showToken ? 'text' : 'password'}
              value={settings.githubToken}
              onChange={(e) => store.updateSettings({ githubToken: e.target.value })}
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
              className="w-full px-3 py-2 pr-10 rounded-xl text-sm outline-none"
              style={{ backgroundColor: theme.bgColor, color: theme.textColor, border: `1px solid ${theme.primaryColor}30` }}
            />
            <button onClick={() => setShowToken(!showToken)} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" style={{ color: theme.textColor }}>
              {showToken ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
        </div>

        <div>
          <label className="text-xs font-bold opacity-70 block mb-1" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>GitHub Owner (اسم المستخدم)</label>
          <input
            value={settings.githubOwner}
            onChange={(e) => store.updateSettings({ githubOwner: e.target.value })}
            placeholder="username"
            className="w-full px-3 py-2 rounded-xl text-sm outline-none"
            style={{ backgroundColor: theme.bgColor, color: theme.textColor, border: `1px solid ${theme.primaryColor}30` }}
          />
        </div>

        <div>
          <label className="text-xs font-bold opacity-70 block mb-1" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>GitHub Repo (اسم المستودع)</label>
          <input
            value={settings.githubRepo}
            onChange={(e) => store.updateSettings({ githubRepo: e.target.value })}
            placeholder="cafe-soul-menu"
            className="w-full px-3 py-2 rounded-xl text-sm outline-none"
            style={{ backgroundColor: theme.bgColor, color: theme.textColor, border: `1px solid ${theme.primaryColor}30` }}
          />
        </div>

        <button
          onClick={onSync}
          disabled={syncing || !settings.githubToken || !settings.githubOwner || !settings.githubRepo}
          className="w-full py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          style={{ backgroundColor: '#2da44e', fontFamily: 'Cairo' }}
        >
          <RefreshCw size={16} className={syncing ? 'animate-spin' : ''} />
          {syncing ? 'جاري المزامنة...' : 'مزامنة الآن'}
        </button>
      </div>

      <div className="p-4 rounded-2xl" style={{ backgroundColor: theme.secondaryColor }}>
        <h3 className="font-bold text-sm mb-2 flex items-center gap-2" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
          <Lock size={14} /> كيفية الحصول على Token
        </h3>
        <ol className="space-y-2 text-xs opacity-70" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
          <li>1. اذهب إلى GitHub.com وسجّل دخولك</li>
          <li>2. Settings → Developer settings → Personal access tokens</li>
          <li>3. Generate new token (classic)</li>
          <li>4. اختر صلاحية "repo" وانسخ التوكن</li>
          <li>5. الصقه في الحقل أعلاه</li>
        </ol>
      </div>
    </div>
  );
}

// ───────────────────────────────────────────────
// SETTINGS TAB
// ───────────────────────────────────────────────
function SettingsTab() {
  const store = useStore();
  const { settings } = store;
  const { theme } = settings;
  const [newPw, setNewPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [expandAbout, setExpandAbout] = useState(false);

  const handleSavePw = () => {
    if (newPw.length < 4) { toast.error('كلمة السر يجب أن تكون 4 أحرف على الأقل'); return; }
    store.updateSettings({ adminPassword: newPw });
    setNewPw('');
    toast.success('تم تغيير كلمة السر ✅');
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-black" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>⚙️ الإعدادات العامة</h2>

      {/* Basic Info */}
      <div className="p-4 rounded-2xl space-y-3" style={{ backgroundColor: theme.secondaryColor }}>
        <h3 className="font-bold text-sm" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>معلومات الكافيه</h3>
        {[
          { key: 'name', label: 'الاسم بالعربي', placeholder: 'كافي صول' },
          { key: 'nameEn', label: 'الاسم بالإنجليزي', placeholder: 'Cafe Soul' },
          { key: 'description', label: 'الوصف بالعربي', placeholder: 'وصف مختصر...' },
          { key: 'descriptionEn', label: 'الوصف بالإنجليزي', placeholder: 'Short description...' },
          { key: 'whatsappNumber', label: 'رقم واتساب (مع رمز الدولة)', placeholder: '218910000000' },
          { key: 'currency', label: 'العملة', placeholder: 'د.ل' },
        ].map((field) => (
          <div key={field.key}>
            <label className="text-xs font-bold opacity-70 block mb-1" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
              {field.label}
            </label>
            <input
              value={settings[field.key as keyof typeof settings] as string}
              onChange={(e) => store.updateSettings({ [field.key]: e.target.value })}
              placeholder={field.placeholder}
              className="w-full px-3 py-2 rounded-xl text-sm outline-none"
              style={{ backgroundColor: theme.bgColor, color: theme.textColor, fontFamily: 'Cairo', border: `1px solid ${theme.primaryColor}30` }}
            />
          </div>
        ))}
      </div>

      {/* About Section */}
      <div className="p-4 rounded-2xl" style={{ backgroundColor: theme.secondaryColor }}>
        <button
          onClick={() => setExpandAbout(!expandAbout)}
          className="flex items-center justify-between w-full"
        >
          <h3 className="font-bold text-sm" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>نبذة عنا</h3>
          {expandAbout ? <ChevronUp size={16} style={{ color: theme.textColor }} /> : <ChevronDown size={16} style={{ color: theme.textColor }} />}
        </button>
        {expandAbout && (
          <div className="mt-3 space-y-3">
            <textarea
              value={settings.description}
              onChange={(e) => store.updateSettings({ description: e.target.value })}
              placeholder="اكتب نبذة عن كافيهك..."
              className="w-full px-3 py-2 rounded-xl text-sm outline-none resize-none"
              style={{ backgroundColor: theme.bgColor, color: theme.textColor, fontFamily: 'Cairo', border: `1px solid ${theme.primaryColor}30` }}
              rows={4}
            />
          </div>
        )}
      </div>

      {/* Password */}
      <div className="p-4 rounded-2xl" style={{ backgroundColor: theme.secondaryColor }}>
        <h3 className="font-bold text-sm mb-3" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>🔒 تغيير كلمة السر</h3>
        <div className="relative mb-3">
          <input
            type={showPw ? 'text' : 'password'}
            value={newPw}
            onChange={(e) => setNewPw(e.target.value)}
            placeholder="كلمة السر الجديدة"
            className="w-full px-3 py-2 pr-10 rounded-xl text-sm outline-none"
            style={{ backgroundColor: theme.bgColor, color: theme.textColor, fontFamily: 'Cairo', border: `1px solid ${theme.primaryColor}30` }}
          />
          <button onClick={() => setShowPw(!showPw)} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" style={{ color: theme.textColor }}>
            {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
        <button onClick={handleSavePw} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white" style={{ backgroundColor: theme.primaryColor, fontFamily: 'Cairo' }}>
          <Save size={16} /> حفظ
        </button>
      </div>
    </div>
  );
}
