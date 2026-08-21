
import { useTranslation } from 'react-i18next';
import { ShieldCheck, Truck, RefreshCcw, Lock } from 'lucide-react';

export default function FeaturesStrip() {
  const { t } = useTranslation();

  const features = [
    { icon: <ShieldCheck size={24} className="text-primary" />, text: t('features.authentic') },
    { icon: <Truck size={24} className="text-primary" />, text: t('features.free_shipping') },
    { icon: <RefreshCcw size={24} className="text-primary" />, text: t('features.easy_returns') },
    { icon: <Lock size={24} className="text-primary" />, text: t('features.secure_payment') },
  ];

  return (
    <div className="w-full py-6 border-y border-white/10 bg-white/5 backdrop-blur-sm">
      <div className="container mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6">
        {features.map((f, i) => (
          <div key={i} className="flex items-center gap-4 hover:scale-105 transition-transform">
            <div className="p-3 rounded-full bg-white/5 border border-white/10 box-glow">
              {f.icon}
            </div>
            <p className="text-xs font-semibold tracking-wider max-w-[150px] uppercase text-muted-foreground">
              {f.text}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
