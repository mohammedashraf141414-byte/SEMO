import { useTranslation } from 'react-i18next';
import ProductsGrid from '../components/ProductsGrid';
import { useEffect } from 'react';

interface CategoryPageProps {
  type: 'new' | 'best' | 'sale';
  titleKey: string;
}

export default function CategoryPage({ type, titleKey }: CategoryPageProps) {
  const { t } = useTranslation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [type]);

  return (
    <div className="flex flex-col w-full min-h-screen pt-32 bg-background relative overflow-hidden">
      {/* Glow orb */}
      <div className="absolute top-1/4 -right-1/4 w-[1000px] h-[1000px] bg-primary/20 blur-[150px] rounded-full pointer-events-none animate-[pulse_6s_ease-in-out_infinite]"></div>

      {/* Decorative SEMO Background Watermark */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full flex flex-col items-center justify-center pointer-events-none z-0">
        <img src="/logo.svg" alt="SEMO" className="absolute w-[40vw] max-w-[600px] opacity-10 blur-[1px] mix-blend-lighten pointer-events-none" />
      </div>

      <div className="container mx-auto px-6 py-12 flex flex-col gap-12 relative z-10">
        <div>
          {/* Breadcrumb / Section identifier */}
          <div className="flex items-center gap-3 mb-6">
            <div className="h-[1px] w-12 bg-primary shadow-[0_0_10px_#ab55f7]"></div>
            <p className="text-xs text-primary uppercase tracking-[0.4em] font-bold">Category</p>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-7xl font-black uppercase tracking-tighter text-center bg-gradient-to-b from-black to-gray-500 dark:from-white dark:to-white/50 bg-clip-text text-transparent mb-12 drop-shadow-[0_0_30px_rgba(171,85,247,0.3)]" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            {t(titleKey)}
          </h1>

          <div className="bg-black/5 dark:bg-black/10 backdrop-blur-xs rounded-[2rem] p-4 md:p-8 border border-black/5 dark:border-white/5 box-glow">
            <ProductsGrid type={type} hideHeader={true} />
          </div>
        </div>
      </div>
    </div>
  );
}
