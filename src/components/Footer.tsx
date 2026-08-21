import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';

export default function Footer() {
  const { t } = useTranslation();
  const { settings } = useSettings();

  return (
    <footer className="w-full bg-white dark:bg-[#0a0a0a] text-black dark:text-white pt-20 pb-10 border-t border-gray-200 dark:border-primary/20 transition-colors duration-300">
      <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
        
        {/* Brand Col */}
        <div className="lg:col-span-2">
          <img src="/logo.svg" alt="SEMO" className="h-10 mb-6" />
          <p className="text-muted-foreground text-sm max-w-sm mb-8 leading-loose">
            {t('footer.description')}
          </p>
          <div className="flex items-center gap-4 mt-6">
            {settings.socialLinks.facebook && (
              <a href={settings.socialLinks.facebook} target="_blank" rel="noreferrer" className="p-2 w-8 h-8 flex items-center justify-center rounded-full bg-black/5 dark:bg-white/5 hover:bg-primary transition-colors text-gray-500 dark:text-gray-400 hover:text-white">
                <span className="font-bold text-xs">FB</span>
              </a>
            )}
            {settings.socialLinks.instagram && (
              <a href={settings.socialLinks.instagram} target="_blank" rel="noreferrer" className="p-2 w-8 h-8 flex items-center justify-center rounded-full bg-black/5 dark:bg-white/5 hover:bg-primary transition-colors text-gray-500 dark:text-gray-400 hover:text-white">
                <span className="font-bold text-xs">IG</span>
              </a>
            )}
            {settings.socialLinks.tiktok && (
              <a href={settings.socialLinks.tiktok} target="_blank" rel="noreferrer" className="p-2 w-8 h-8 flex items-center justify-center rounded-full bg-black/5 dark:bg-white/5 hover:bg-primary transition-colors text-gray-500 dark:text-gray-400 hover:text-white">
                <span className="font-bold text-xs">TT</span>
              </a>
            )}
          </div>
        </div>

        {/* Links */}
        <div>
          <h4 className="font-bold mb-6 tracking-widest text-sm">{t('footer.shop')}</h4>
          <ul className="space-y-4 text-sm text-muted-foreground">
            <li><Link to="/shop" className="hover:text-primary transition-colors">{t('footer.all_products')}</Link></li>
            <li><Link to="/new" className="hover:text-primary transition-colors">{t('nav.new_arrivals')}</Link></li>
            <li><Link to="/best" className="hover:text-primary transition-colors">{t('nav.best_sellers')}</Link></li>
            <li><Link to="/sale" className="hover:text-primary transition-colors">{t('footer.sale')}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold mb-6 tracking-widest text-sm">{t('footer.help')}</h4>
          <ul className="space-y-4 text-sm text-muted-foreground">
            <li><Link to="/faq" className="hover:text-primary transition-colors">{t('footer.faq')}</Link></li>
            <li><Link to="/shipping" className="hover:text-primary transition-colors">{t('footer.shipping_info')}</Link></li>
            <li><Link to="/returns" className="hover:text-primary transition-colors">{t('footer.returns_exchanges')}</Link></li>
            <li><Link to="/size-guide" className="hover:text-primary transition-colors">{t('footer.size_guide')}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold mb-6 tracking-widest text-sm">{t('footer.about')}</h4>
          <ul className="space-y-4 text-sm text-muted-foreground">
            <li><Link to="/#about" className="hover:text-primary transition-colors">{t('nav.about_us')}</Link></li>
            <li><Link to="/#contact" className="hover:text-primary transition-colors">{t('nav.contact')}</Link></li>
            <li><Link to="/terms" className="hover:text-primary transition-colors">{t('footer.terms')}</Link></li>
            <li><Link to="/privacy" className="hover:text-primary transition-colors">{t('footer.privacy')}</Link></li>
          </ul>
        </div>

      </div>

      <div className="flex flex-column md:flex-row items-center justify-center gap-8">
         {/* Bottom Bar */}
         <div className="flex items-center gap-4">
           <span className="text-xs text-muted-foreground">© {new Date().getFullYear()} SEMO. All rights reserved.</span>
         </div>
         <div className="flex items-center gap-4">
           <span className="text-sm text-muted-foreground">Developed by <a href="https://mohammedashraf-portfolio-sandy.vercel.app/" target="_blank" className="hover:text-primary transition-colors">eng\ Mohammed Ashraf</a></span>
         </div>
      </div>

      
    </footer>
  );
}
