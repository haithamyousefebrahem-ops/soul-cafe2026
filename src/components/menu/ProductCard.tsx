import { useState } from 'react';
import { Plus, Minus, Star } from 'lucide-react';
import { useStore, Product } from '../../store/useStore';
import toast from 'react-hot-toast';

interface Props {
  product: Product;
  layout: 'grid' | 'list' | 'masonry';
}

export default function ProductCard({ product, layout }: Props) {
  const { settings, addToCart, cart, updateCartItem, orderType } = useStore();
  const { theme, currency } = settings;
  const isAr = theme.language !== 'en';
  const [imgError, setImgError] = useState(false);

  const cartItem = cart.find((i) => i.product.id === product.id);
  const quantity = cartItem?.quantity || 0;

  const price = orderType === 'dineIn' && product.dineInPrice != null
    ? product.dineInPrice
    : product.price;

  const handleAdd = () => {
    addToCart({ product, quantity: 1 });
    toast.success(isAr ? `تمت الإضافة: ${product.name}` : `Added: ${product.nameEn || product.name}`, {
      style: { background: theme.secondaryColor, color: theme.textColor, fontFamily: 'Cairo' },
      iconTheme: { primary: theme.primaryColor, secondary: '#fff' },
    });
  };

  const handleInc = () => updateCartItem(product.id, quantity + 1);
  const handleDec = () => updateCartItem(product.id, quantity - 1);

  if (layout === 'list') {
    return (
      <div
        className="flex items-center gap-3 p-3 rounded-2xl transition-all hover:scale-[1.01]"
        style={{ backgroundColor: theme.secondaryColor, border: `1px solid ${theme.primaryColor}15` }}
        dir={isAr ? 'rtl' : 'ltr'}
      >
        <div className="relative w-24 h-24 flex-shrink-0">
          <img
            src={imgError ? '/images/default-product.jpg' : product.image}
            alt={product.name}
            className="w-full h-full rounded-xl object-cover"
            onError={() => setImgError(true)}
          />
          {product.featured && (
            <div
              className="absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center"
              style={{ backgroundColor: theme.primaryColor }}
            >
              <Star size={10} fill="white" color="white" />
            </div>
          )}
          {!product.available && (
            <div className="absolute inset-0 rounded-xl bg-black/60 flex items-center justify-center">
              <span className="text-xs text-white font-bold">نفذ</span>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-sm truncate" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
            {isAr ? product.name : (product.nameEn || product.name)}
          </h3>
          <p className="text-xs mt-0.5 line-clamp-2 opacity-60" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
            {product.description}
          </p>
          <div className="flex items-center justify-between mt-2">
            <span className="font-black text-base" style={{ color: theme.primaryColor, fontFamily: 'Cairo' }}>
              {price.toFixed(2)} {currency}
            </span>
            {product.available && (
              <div className="flex items-center gap-1">
                {quantity > 0 ? (
                  <div className="flex items-center gap-1">
                    <button onClick={handleDec} className="w-7 h-7 rounded-full flex items-center justify-center border" style={{ borderColor: theme.primaryColor, color: theme.primaryColor }}>
                      <Minus size={12} />
                    </button>
                    <span className="w-6 text-center text-sm font-bold" style={{ color: theme.textColor }}>{quantity}</span>
                    <button onClick={handleInc} className="w-7 h-7 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: theme.primaryColor }}>
                      <Plus size={12} />
                    </button>
                  </div>
                ) : (
                  <button onClick={handleAdd} className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold text-white" style={{ backgroundColor: theme.primaryColor, fontFamily: 'Cairo' }}>
                    <Plus size={12} />
                    {isAr ? 'أضف' : 'Add'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="rounded-2xl overflow-hidden transition-all hover:scale-[1.02] hover:shadow-xl"
      style={{ backgroundColor: theme.secondaryColor, border: `1px solid ${theme.primaryColor}15` }}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={imgError ? '/images/default-product.jpg' : product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
          onError={() => setImgError(true)}
        />
        {product.featured && (
          <div
            className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-full text-xs text-white font-bold"
            style={{ backgroundColor: theme.primaryColor }}
          >
            <Star size={10} fill="white" />
            {isAr ? 'مميز' : 'Featured'}
          </div>
        )}
        {!product.available && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
            <span className="text-white font-black text-lg" style={{ fontFamily: 'Cairo' }}>
              {isAr ? 'نفذ المخزون' : 'Out of Stock'}
            </span>
          </div>
        )}
        {orderType === 'dineIn' && product.dineInPrice != null && product.dineInPrice !== product.price && (
          <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs text-white font-bold bg-blue-500">
            {isAr ? 'سعر الطاولة' : 'Dine-in Price'}
          </div>
        )}
      </div>

      <div className="p-3" dir={isAr ? 'rtl' : 'ltr'}>
        <h3 className="font-bold text-sm leading-tight" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
          {isAr ? product.name : (product.nameEn || product.name)}
        </h3>
        {layout !== 'masonry' && (
          <p className="text-xs mt-1 line-clamp-2 opacity-60" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
            {product.description}
          </p>
        )}
        <div className="flex items-center justify-between mt-2">
          <span className="font-black text-base" style={{ color: theme.primaryColor, fontFamily: 'Cairo' }}>
            {price.toFixed(2)} {currency}
          </span>
          {product.available && (
            <>
              {quantity > 0 ? (
                <div className="flex items-center gap-1">
                  <button onClick={handleDec} className="w-7 h-7 rounded-full flex items-center justify-center border" style={{ borderColor: theme.primaryColor, color: theme.primaryColor }}>
                    <Minus size={12} />
                  </button>
                  <span className="w-6 text-center text-sm font-bold" style={{ color: theme.textColor }}>{quantity}</span>
                  <button onClick={handleInc} className="w-7 h-7 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: theme.primaryColor }}>
                    <Plus size={12} />
                  </button>
                </div>
              ) : (
                <button onClick={handleAdd} className="w-8 h-8 rounded-full flex items-center justify-center text-white shadow-lg" style={{ backgroundColor: theme.primaryColor }}>
                  <Plus size={16} />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
