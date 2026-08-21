
import { useTranslation } from 'react-i18next';
import ProductsGrid from '../components/ProductsGrid';

export default function Shop() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col w-full min-h-screen pt-32">
      <div className="container mx-auto px-6 py-12 flex flex-col gap-24">
        <div>
          <h1 className="text-4xl font-black tracking-widest mb-8">{t('nav.shop')}</h1>
          <ProductsGrid type="new" />
        </div>
        <ProductsGrid type="best" />
        <ProductsGrid type="sale" />
      </div>
    </div>
  );
}
