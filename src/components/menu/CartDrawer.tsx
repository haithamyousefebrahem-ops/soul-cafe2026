import { useState } from 'react';
import { X, Minus, Plus, Trash2, Send, MapPin } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { formatWhatsAppMessage } from '../../utils/helpers';
import toast from 'react-hot-toast';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartDrawer({ isOpen, onClose }: Props) {
  const {
    settings, cart, updateCartItem, clearCart, recordOrder,
    orderType, setOrderType, selectedZone, setSelectedZone, tableNumber, setTableNumber,
  } = useStore();
  const { theme, currency } = settings;
  const isAr = theme.language !== 'en';
  const [note, setNote] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

  const subtotal = cart.reduce((sum, i) => {
    const price = orderType === 'dineIn' && i.product.dineInPrice != null
      ? i.product.dineInPrice
      : i.product.price;
    return sum + price * i.quantity;
  }, 0);

  const deliveryPrice = selectedZone?.price || 0;
  const total = subtotal + (orderType === 'delivery' ? deliveryPrice : 0);

  const handleOrder = () => {
    if (!settings.isOpen) {
      toast.error(isAr ? 'الكافيه مغلق حالياً' : 'Cafe is currently closed');
      return;
    }
    if (cart.length === 0) {
      toast.error(isAr ? 'السلة فارغة' : 'Cart is empty');
      return;
    }
    if (orderType === 'delivery' && !selectedZone) {
      toast.error(isAr ? 'اختر منطقة التوصيل' : 'Select delivery zone');
      return;
    }
    if (orderType === 'dineIn' && settings.showTableOption && !tableNumber) {
      toast.error(isAr ? 'أدخل رقم الطاولة' : 'Enter table number');
      return;
    }

    const items = cart.map((i) => ({
      name: i.product.name,
      quantity: i.quantity,
      price: orderType === 'dineIn' && i.product.dineInPrice != null ? i.product.dineInPrice : i.product.price,
    }));

    let fullNote = note;
    if (customerName) fullNote += `\nالاسم: ${customerName}`;
    if (customerPhone) fullNote += `\nرقم الهاتف: ${customerPhone}`;

    const msg = formatWhatsAppMessage(
      items, orderType, tableNumber,
      selectedZone?.name || '',
      deliveryPrice, currency, settings.name, fullNote
    );

    recordOrder(cart);
    window.open(`https://wa.me/${settings.whatsappNumber}?text=${msg}`, '_blank');
    clearCart();
    onClose();
    toast.success(isAr ? 'تم إرسال طلبك بنجاح! 🎉' : 'Order sent successfully! 🎉');
  };

  return (
    <>
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
        onClick={onClose}
      />
      <div
        className={`fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl transition-transform duration-500 ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}
        style={{ backgroundColor: theme.bgColor, maxHeight: '90vh', overflow: 'auto' }}
        dir={isAr ? 'rtl' : 'ltr'}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-12 h-1.5 rounded-full bg-white/20" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 pb-3" style={{ borderBottom: `1px solid ${theme.primaryColor}20` }}>
          <h2 className="text-lg font-black" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
            🛒 {isAr ? 'سلة الطلبات' : 'Cart'}
          </h2>
          <button onClick={onClose} className="p-2 rounded-full" style={{ backgroundColor: theme.secondaryColor }}>
            <X size={18} style={{ color: theme.textColor }} />
          </button>
        </div>

        <div className="px-4 py-3 space-y-4">
          {/* Order Type */}
          <div>
            <p className="text-xs font-bold mb-2 opacity-70" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
              {isAr ? 'نوع الطلب' : 'Order Type'}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {settings.orderTypes.delivery && (
                <button
                  onClick={() => setOrderType('delivery')}
                  className="py-2 px-2 rounded-xl text-xs font-bold text-center transition-all"
                  style={{
                    backgroundColor: orderType === 'delivery' ? theme.primaryColor : theme.secondaryColor,
                    color: orderType === 'delivery' ? '#fff' : theme.textColor,
                    fontFamily: 'Cairo',
                  }}
                >
                  🚗 {isAr ? 'توصيل' : 'Delivery'}
                </button>
              )}
              {settings.orderTypes.pickup && (
                <button
                  onClick={() => setOrderType('pickup')}
                  className="py-2 px-2 rounded-xl text-xs font-bold text-center transition-all"
                  style={{
                    backgroundColor: orderType === 'pickup' ? theme.primaryColor : theme.secondaryColor,
                    color: orderType === 'pickup' ? '#fff' : theme.textColor,
                    fontFamily: 'Cairo',
                  }}
                >
                  🏃 {isAr ? 'استلام' : 'Pickup'}
                </button>
              )}
              {settings.orderTypes.dineIn && (
                <button
                  onClick={() => setOrderType('dineIn')}
                  className="py-2 px-2 rounded-xl text-xs font-bold text-center transition-all"
                  style={{
                    backgroundColor: orderType === 'dineIn' ? theme.primaryColor : theme.secondaryColor,
                    color: orderType === 'dineIn' ? '#fff' : theme.textColor,
                    fontFamily: 'Cairo',
                  }}
                >
                  🍽️ {isAr ? 'طاولة' : 'Dine-in'}
                </button>
              )}
            </div>
          </div>

          {/* Delivery Zones */}
          {orderType === 'delivery' && (
            <div>
              <p className="text-xs font-bold mb-2 opacity-70 flex items-center gap-1" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
                <MapPin size={12} /> {isAr ? 'منطقة التوصيل' : 'Delivery Zone'}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {settings.deliveryZones.map((zone) => (
                  <button
                    key={zone.id}
                    onClick={() => setSelectedZone(zone)}
                    className="py-2 px-3 rounded-xl text-xs font-bold text-right transition-all"
                    style={{
                      backgroundColor: selectedZone?.id === zone.id ? theme.primaryColor : theme.secondaryColor,
                      color: selectedZone?.id === zone.id ? '#fff' : theme.textColor,
                      fontFamily: 'Cairo',
                      border: `1px solid ${selectedZone?.id === zone.id ? theme.primaryColor : theme.primaryColor + '20'}`,
                    }}
                  >
                    <div>{zone.name}</div>
                    <div className="opacity-80">{zone.price} {currency}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Table Number */}
          {orderType === 'dineIn' && settings.showTableOption && (
            <div>
              <p className="text-xs font-bold mb-2 opacity-70" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
                {isAr ? 'رقم الطاولة' : 'Table Number'}
              </p>
              <div className="grid grid-cols-5 gap-2">
                {Array.from({ length: settings.tableCount }, (_, i) => i + 1).map((num) => (
                  <button
                    key={num}
                    onClick={() => setTableNumber(String(num))}
                    className="py-2 rounded-xl text-sm font-bold transition-all"
                    style={{
                      backgroundColor: tableNumber === String(num) ? theme.primaryColor : theme.secondaryColor,
                      color: tableNumber === String(num) ? '#fff' : theme.textColor,
                    }}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Cart Items */}
          {cart.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-5xl mb-3">🛒</div>
              <p className="opacity-50" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
                {isAr ? 'السلة فارغة' : 'Cart is empty'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold opacity-70" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
                  {isAr ? 'المنتجات' : 'Items'}
                </p>
                <button onClick={clearCart} className="text-xs text-red-400 flex items-center gap-1" style={{ fontFamily: 'Cairo' }}>
                  <Trash2 size={12} /> {isAr ? 'مسح الكل' : 'Clear all'}
                </button>
              </div>
              {cart.map((item) => {
                const price = orderType === 'dineIn' && item.product.dineInPrice != null
                  ? item.product.dineInPrice
                  : item.product.price;
                return (
                  <div key={item.product.id} className="flex items-center gap-3 p-2 rounded-xl" style={{ backgroundColor: theme.secondaryColor }}>
                    <img src={item.product.image} alt="" className="w-12 h-12 rounded-lg object-cover" onError={(e) => { (e.target as HTMLImageElement).src = '/images/default-product.jpg'; }} />
                    <div className="flex-1">
                      <p className="text-sm font-bold" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>{item.product.name}</p>
                      <p className="text-xs" style={{ color: theme.primaryColor, fontFamily: 'Cairo' }}>{(price * item.quantity).toFixed(2)} {currency}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => updateCartItem(item.product.id, item.quantity - 1)} className="w-7 h-7 rounded-full flex items-center justify-center border" style={{ borderColor: theme.primaryColor, color: theme.primaryColor }}>
                        <Minus size={12} />
                      </button>
                      <span className="w-6 text-center text-sm font-bold" style={{ color: theme.textColor }}>{item.quantity}</span>
                      <button onClick={() => updateCartItem(item.product.id, item.quantity + 1)} className="w-7 h-7 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: theme.primaryColor }}>
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Customer Info */}
          {cart.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold opacity-70" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
                {isAr ? 'بياناتك (اختياري)' : 'Your Info (Optional)'}
              </p>
              <input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder={isAr ? 'اسمك' : 'Your name'}
                className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                style={{ backgroundColor: theme.secondaryColor, color: theme.textColor, fontFamily: 'Cairo', border: `1px solid ${theme.primaryColor}20` }}
              />
              <input
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder={isAr ? 'رقم هاتفك' : 'Your phone'}
                className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                style={{ backgroundColor: theme.secondaryColor, color: theme.textColor, fontFamily: 'Cairo', border: `1px solid ${theme.primaryColor}20` }}
                type="tel"
              />
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={isAr ? 'ملاحظات إضافية...' : 'Additional notes...'}
                className="w-full px-3 py-2 rounded-xl text-sm outline-none resize-none"
                style={{ backgroundColor: theme.secondaryColor, color: theme.textColor, fontFamily: 'Cairo', border: `1px solid ${theme.primaryColor}20` }}
                rows={2}
              />
            </div>
          )}

          {/* Total & Order */}
          {cart.length > 0 && (
            <div className="space-y-2 pt-2" style={{ borderTop: `1px solid ${theme.primaryColor}20` }}>
              <div className="flex justify-between text-sm" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
                <span className="opacity-70">{isAr ? 'المجموع الفرعي' : 'Subtotal'}</span>
                <span>{subtotal.toFixed(2)} {currency}</span>
              </div>
              {orderType === 'delivery' && selectedZone && (
                <div className="flex justify-between text-sm" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
                  <span className="opacity-70">{isAr ? 'رسوم التوصيل' : 'Delivery fee'}</span>
                  <span>{deliveryPrice.toFixed(2)} {currency}</span>
                </div>
              )}
              <div className="flex justify-between font-black text-lg" style={{ color: theme.primaryColor, fontFamily: 'Cairo' }}>
                <span>{isAr ? 'الإجمالي' : 'Total'}</span>
                <span>{total.toFixed(2)} {currency}</span>
              </div>

              <button
                onClick={handleOrder}
                className="w-full py-4 rounded-2xl font-black text-white flex items-center justify-center gap-2 text-base transition-all active:scale-95"
                style={{ backgroundColor: theme.primaryColor, fontFamily: 'Cairo' }}
              >
                <Send size={18} />
                {isAr ? 'إرسال الطلب عبر واتساب' : 'Send Order via WhatsApp'}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
