
import { useTranslation } from 'react-i18next';

export default function BrandsPage() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col w-full min-h-screen pt-32">
      <div className="container mx-auto px-6 py-12 flex flex-col gap-12 flex-1">
        <h1 className="text-4xl font-black tracking-widest">{t('nav.brands')}</h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {['NIKE', 'AMIRI', 'Alexander McQueen', 'adidas', 'new balance', 'asics', 'JORDAN', 'PUMA', 'On'].map(brand => (
            <div key={brand} className="p-12 border border-white/10 rounded-2xl flex items-center justify-center bg-white/5 box-glow-hover hover:-translate-y-2 transition-all cursor-pointer">
              <span className="text-xl font-black">{brand}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
