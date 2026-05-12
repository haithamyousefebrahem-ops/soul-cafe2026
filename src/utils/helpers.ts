export function generateId(): string {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

export function imageToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function formatWhatsAppMessage(
  items: { name: string; quantity: number; price: number }[],
  orderType: string,
  tableNumber: string,
  zone: string,
  deliveryPrice: number,
  currency: string,
  storeName: string,
  note?: string
): string {
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const orderTypeAr =
    orderType === 'delivery' ? '🚗 توصيل' : orderType === 'pickup' ? '🏃 استلام' : '🍽️ على الطاولة';

  let msg = `*طلب جديد من ${storeName}* 🌟\n\n`;
  msg += `*نوع الطلب:* ${orderTypeAr}\n`;
  if (orderType === 'dineIn' && tableNumber) msg += `*رقم الطاولة:* ${tableNumber}\n`;
  if (orderType === 'delivery' && zone) msg += `*منطقة التوصيل:* ${zone}\n`;
  msg += `\n*المنتجات:*\n`;
  items.forEach((item) => {
    msg += `• ${item.name} × ${item.quantity} = ${(item.price * item.quantity).toFixed(2)} ${currency}\n`;
  });
  msg += `\n*المجموع:* ${total.toFixed(2)} ${currency}`;
  if (orderType === 'delivery') {
    msg += `\n*رسوم التوصيل:* ${deliveryPrice.toFixed(2)} ${currency}`;
    msg += `\n*الإجمالي:* ${(total + deliveryPrice).toFixed(2)} ${currency}`;
  }
  if (note) msg += `\n\n*ملاحظة:* ${note}`;
  msg += '\n\n_شكراً لطلبكم! 🙏_';
  return encodeURIComponent(msg);
}

export function syncToGitHub(
  token: string,
  owner: string,
  repo: string,
  data: unknown
): Promise<{ success: boolean; message: string }> {
  if (!token || !owner || !repo) {
    return Promise.resolve({ success: false, message: 'بيانات GitHub غير مكتملة' });
  }

  const content = btoa(unescape(encodeURIComponent(JSON.stringify(data, null, 2))));
  const url = `https://api.github.com/repos/${owner}/${repo}/contents/cafe-soul-data.json`;

  return fetch(url, {
    headers: { Authorization: `token ${token}`, Accept: 'application/vnd.github.v3+json' },
  })
    .then((res) => res.json())
    .then((existing) => {
      const body: Record<string, unknown> = {
        message: `تحديث بيانات كافي صول - ${new Date().toLocaleString('ar')}`,
        content,
      };
      if (existing.sha) body.sha = existing.sha;

      return fetch(url, {
        method: 'PUT',
        headers: {
          Authorization: `token ${token}`,
          Accept: 'application/vnd.github.v3+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });
    })
    .then((res) => {
      if (res.ok) return { success: true, message: 'تمت المزامنة مع GitHub بنجاح ✅' };
      return { success: false, message: 'فشل في المزامنة مع GitHub' };
    })
    .catch(() => ({ success: false, message: 'خطأ في الاتصال بـ GitHub' }));
}
