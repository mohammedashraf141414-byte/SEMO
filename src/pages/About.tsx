
import { useTranslation } from 'react-i18next';

export default function About() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col w-full min-h-screen pt-32">
      <div className="container mx-auto px-6 py-12 flex-1 max-w-4xl">
        <h1 className="text-4xl font-black tracking-widest mb-8">{t('nav.about_us')}</h1>
        <div className="space-y-6 text-muted-foreground leading-relaxed">
          <p>
            SEMO is a premium sneaker boutique dedicated to curating the most exclusive and highly sought-after footwear from around the globe.
          </p>
          <p>
            Founded on the principle of premium quality, we believe that sneakers are not just footwear, but a statement of identity and art. 
            Our collection features a meticulously selected range of styles from top-tier designers and iconic brands.
          </p>
          <div className="p-8 border border-primary/20 rounded-2xl bg-primary/5 mt-12 box-glow">
            <h3 className="text-xl font-bold text-white mb-4">Our Mission</h3>
            <p>
              To provide sneaker enthusiasts with a seamless, premium shopping experience, ensuring 100% authenticity and unparalleled customer service.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
