import { useStore } from '../../store/useStore';

export default function CategoryTabs() {
  const { categories, selectedCategory, setSelectedCategory, settings, products } = useStore();
  const { theme } = settings;
  const isAr = theme.language !== 'en';

  const sortedCats = [...categories].sort((a, b) => a.order - b.order);

  return (
    <div
      className="sticky top-0 z-30 py-3 px-4"
      style={{ backgroundColor: theme.bgColor, borderBottom: `1px solid ${theme.primaryColor}20` }}
    >
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1" dir={isAr ? 'rtl' : 'ltr'}>
        <button
          onClick={() => setSelectedCategory(null)}
          className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap`}
          style={{
            backgroundColor: !selectedCategory ? theme.primaryColor : theme.secondaryColor,
            color: !selectedCategory ? '#fff' : theme.textColor + '99',
            fontFamily: 'Cairo, sans-serif',
          }}
        >
          <span>🍽️</span>
          <span>{isAr ? 'الكل' : 'All'}</span>
          <span
            className="text-xs px-1.5 py-0.5 rounded-full"
            style={{
              backgroundColor: !selectedCategory ? 'rgba(255,255,255,0.2)' : theme.primaryColor + '30',
              color: !selectedCategory ? '#fff' : theme.primaryColor,
            }}
          >
            {products.filter((p) => p.available).length}
          </span>
        </button>

        {sortedCats.map((cat) => {
          const count = products.filter((p) => p.categoryId === cat.id && p.available).length;
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(isSelected ? null : cat.id)}
              className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap"
              style={{
                backgroundColor: isSelected ? theme.primaryColor : theme.secondaryColor,
                color: isSelected ? '#fff' : theme.textColor + '99',
                fontFamily: 'Cairo, sans-serif',
              }}
            >
              <span>{cat.icon}</span>
              <span>{isAr ? cat.name : (cat.nameEn || cat.name)}</span>
              <span
                className="text-xs px-1.5 py-0.5 rounded-full"
                style={{
                  backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : theme.primaryColor + '30',
                  color: isSelected ? '#fff' : theme.primaryColor,
                }}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
