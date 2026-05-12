import { Star } from 'lucide-react';
import { useStore } from '../../store/useStore';
import ProductCard from './ProductCard';

export default function FeaturedSection() {
  const { products, settings } = useStore();
  const { theme } = settings;
  const isAr = theme.language !== 'en';

  const featured = products.filter((p) => p.featured && p.available);
  if (featured.length === 0) return null;

  return (
    <div className="px-4 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Star size={18} style={{ color: theme.primaryColor }} fill="currentColor" />
        <h2
          className="text-lg font-black"
          style={{ color: theme.textColor, fontFamily: 'Cairo' }}
        >
          {isAr ? 'الأكثر طلباً' : 'Most Popular'}
        </h2>
      </div>

      <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
        {featured.map((product) => (
          <div key={product.id} className="flex-shrink-0 w-44">
            <ProductCard product={product} layout="grid" />
          </div>
        ))}
      </div>
    </div>
  );
}
