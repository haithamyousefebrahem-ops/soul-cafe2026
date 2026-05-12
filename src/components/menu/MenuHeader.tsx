import { useState, useEffect } from 'react';
import { Search, ShoppingCart, Settings } from 'lucide-react';
import { useStore } from '../../store/useStore';

interface Props {
  onCartClick: () => void;
  onAdminClick: () => void;
  cartCount: number;
}

export default function MenuHeader({ onCartClick, onAdminClick, cartCount }: Props) {
  const { settings, searchQuery, setSearchQuery } = useStore();
  const [coverIndex, setCoverIndex] = useState(0);
  const [showSearch, setShowSearch] = useState(false);
  const { theme } = settings;

  useEffect(() => {
    if (settings.coverImages.length > 1) {
      const interval = setInterval(() => {
        setCoverIndex((prev) => (prev + 1) % settings.coverImages.length);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [settings.coverImages.length]);

  const isAr = theme.language !== 'en';

  return (
    <div className="relative" dir={isAr ? 'rtl' : 'ltr'}>
      {/* Cover Images Slider */}
      <div className="relative h-64 sm:h-80 overflow-hidden">
        {settings.coverImages.map((img, i) => (
          <div
            key={i}
            className={`absolute inset-0 transition-opacity duration-1000 ${i === coverIndex ? 'opacity-100' : 'opacity-0'}`}
          >
            <img src={img} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/80" />
          </div>
        ))}

        {/* Cover Dots */}
        {settings.coverImages.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {settings.coverImages.map((_, i) => (
              <button
                key={i}
                onClick={() => setCoverIndex(i)}
                className={`w-2 h-2 rounded-full transition-all ${i === coverIndex ? 'w-6 bg-white' : 'bg-white/50'}`}
              />
            ))}
          </div>
        )}

        {/* Top Bar */}
        <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between">
          <button
            onClick={onAdminClick}
            className="p-2 rounded-full bg-black/30 backdrop-blur-sm text-white hover:bg-black/50 transition-all"
          >
            <Settings size={18} />
          </button>

          <div className="flex gap-2">
            <button
              onClick={() => setShowSearch(!showSearch)}
              className="p-2 rounded-full bg-black/30 backdrop-blur-sm text-white hover:bg-black/50 transition-all"
            >
              <Search size={18} />
            </button>
            <button
              onClick={onCartClick}
              className="relative p-2 rounded-full bg-black/30 backdrop-blur-sm text-white hover:bg-black/50 transition-all"
            >
              <ShoppingCart size={18} />
              {cartCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs text-white font-bold"
                  style={{ backgroundColor: theme.primaryColor }}
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Status Badge */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              settings.isOpen
                ? 'bg-green-500/90 text-white'
                : 'bg-red-500/90 text-white'
            }`}
          >
            {settings.isOpen ? '● مفتوح الآن' : '● مغلق حالياً'}
          </span>
        </div>

        {/* Profile Info */}
        <div className="absolute bottom-8 left-0 right-0 flex flex-col items-center">
          <div className="relative">
            <img
              src={settings.avatar}
              alt={settings.name}
              className="w-20 h-20 rounded-full border-4 border-white/30 object-cover shadow-2xl"
              style={{ borderColor: theme.primaryColor }}
            />
            <div
              className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center"
              style={{ backgroundColor: settings.isOpen ? '#22c55e' : '#ef4444' }}
            >
              <span className="text-xs">
                {settings.isOpen ? '✓' : '✗'}
              </span>
            </div>
          </div>
          <h1
            className="mt-2 text-xl font-black text-white drop-shadow-lg"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            {isAr ? settings.name : settings.nameEn}
          </h1>
          <p className="text-sm text-white/80 drop-shadow max-w-xs text-center px-4">
            {isAr ? settings.description : settings.descriptionEn}
          </p>
        </div>
      </div>

      {/* Search Bar */}
      {showSearch && (
        <div className="px-4 py-3" style={{ backgroundColor: settings.theme.bgColor }}>
          <div className="relative">
            <Search size={16} className="absolute top-1/2 -translate-y-1/2 right-3 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isAr ? 'ابحث في المنيو...' : 'Search menu...'}
              className="w-full pr-9 pl-4 py-2 rounded-xl text-sm outline-none border"
              style={{
                backgroundColor: theme.secondaryColor,
                color: theme.textColor,
                borderColor: theme.primaryColor + '40',
                fontFamily: 'Cairo, sans-serif',
              }}
              autoFocus
            />
          </div>
        </div>
      )}
    </div>
  );
}
