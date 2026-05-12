import { Clock } from 'lucide-react';
import { useStore } from '../../store/useStore';

export default function WorkingHours() {
  const { settings } = useStore();
  const { theme, workingHours } = settings;
  const isAr = theme.language !== 'en';

  return (
    <div className="px-4 py-4">
      <h3
        className="text-sm font-bold mb-3 flex items-center gap-2"
        style={{ color: theme.textColor, fontFamily: 'Cairo' }}
      >
        <Clock size={16} style={{ color: theme.primaryColor }} />
        {isAr ? 'أوقات العمل' : 'Working Hours'}
      </h3>
      <div className="space-y-1.5">
        {workingHours.map((day) => (
          <div
            key={day.day}
            className="flex items-center justify-between text-xs py-1.5 px-3 rounded-xl"
            style={{ backgroundColor: theme.secondaryColor }}
          >
            <span className="font-bold" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
              {isAr ? day.day : day.dayEn}
            </span>
            {day.isOpen ? (
              <span style={{ color: theme.primaryColor, fontFamily: 'Cairo' }}>
                {day.open} - {day.close}
              </span>
            ) : (
              <span className="text-red-400" style={{ fontFamily: 'Cairo' }}>
                {isAr ? 'مغلق' : 'Closed'}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
