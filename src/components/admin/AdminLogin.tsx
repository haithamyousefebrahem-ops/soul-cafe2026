import { useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { useStore } from '../../store/useStore';
import toast from 'react-hot-toast';

interface Props {
  onClose: () => void;
}

export default function AdminLogin({ onClose }: Props) {
  const { settings, setAdminLoggedIn } = useStore();
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const { theme } = settings;

  const handleLogin = () => {
    if (password === settings.adminPassword) {
      setAdminLoggedIn(true);
      toast.success('مرحباً بك في لوحة التحكم 👋', {
        style: { fontFamily: 'Cairo', background: theme.secondaryColor, color: theme.textColor },
      });
      onClose();
    } else {
      toast.error('كلمة السر غير صحيحة', {
        style: { fontFamily: 'Cairo' },
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.8)' }}>
      <div
        className="w-full max-w-sm rounded-3xl p-6 shadow-2xl"
        style={{ backgroundColor: theme.bgColor, border: `1px solid ${theme.primaryColor}30` }}
        dir="rtl"
      >
        <div className="text-center mb-6">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-3"
            style={{ backgroundColor: theme.primaryColor + '20' }}
          >
            <Lock size={28} style={{ color: theme.primaryColor }} />
          </div>
          <h2 className="text-xl font-black" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
            لوحة تحكم كافي صول
          </h2>
          <p className="text-sm opacity-50 mt-1" style={{ color: theme.textColor, fontFamily: 'Cairo' }}>
            أدخل كلمة السر للمتابعة
          </p>
        </div>

        <div className="relative mb-4">
          <input
            type={showPw ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            placeholder="كلمة السر"
            className="w-full px-4 py-3 rounded-xl outline-none text-sm"
            style={{
              backgroundColor: theme.secondaryColor,
              color: theme.textColor,
              fontFamily: 'Cairo',
              border: `1px solid ${theme.primaryColor}40`,
            }}
            autoFocus
          />
          <button
            onClick={() => setShowPw(!showPw)}
            className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50"
            style={{ color: theme.textColor }}
          >
            {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        <button
          onClick={handleLogin}
          className="w-full py-3 rounded-xl font-bold text-white mb-3 transition-all active:scale-95"
          style={{ backgroundColor: theme.primaryColor, fontFamily: 'Cairo' }}
        >
          دخول
        </button>

        <button
          onClick={onClose}
          className="w-full py-3 rounded-xl font-bold text-sm opacity-50 transition-all"
          style={{ color: theme.textColor, fontFamily: 'Cairo' }}
        >
          إلغاء
        </button>
      </div>
    </div>
  );
}
