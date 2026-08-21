import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import ProductCard from './ProductCard';
import { motion } from 'framer-motion';

interface ProductsGridProps {
  type: 'new' | 'best' | 'sale';
  hideHeader?: boolean;
  limit?: number;
}

import { useProducts } from '../context/ProductsContext';

export default function ProductsGrid({ type, hideHeader = false, limit }: ProductsGridProps) {
  const { t } = useTranslation();
  const { products } = useProducts();

  const getTitle = () => {
    switch (type) {
      case 'new': return { label: t('sections.new_arrivals'), desc: t('sections.discover_latest') };
      case 'best': return { label: t('sections.best_sellers'), desc: t('sections.shop_popular') };
      case 'sale': return { label: t('footer.sale'), desc: '' };
    }
  };

  const { label } = getTitle();

  return (
    <section className="w-full">
      {/* Header */}
      {!hideHeader && (
        <div className="flex items-center justify-between mb-8 pb-2 border-b border-white/10 relative">
          <div className="absolute top-0 left-0 -mt-3 bg-background px-2 text-primary text-xs font-bold tracking-widest">
            {label}
          </div>
          <div className="flex w-full justify-end">
            <Link to={`/${type}`} className="text-xs tracking-widest text-muted-foreground hover:text-primary transition-colors flex items-center gap-1">
              {t('sections.view_all')} <span className="text-sm">›</span>
            </Link>
          </div>
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {products.filter(p => p.isActive !== false && (type === 'sale' ? (p.discountPercentage || 0) > 0 : p.type === type)).slice(0, limit).map((p, i) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
          >
            <ProductCard {...p} discountPercentage={p.discountPercentage || 0} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
