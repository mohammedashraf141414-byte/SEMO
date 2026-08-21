import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Truck, Globe, Clock, PackageCheck } from 'lucide-react';

const shippingMethods = [
  {
    icon: Truck,
    title: "Standard Shipping",
    time: "3-5 Business Days",
    cost: "Free on orders over $150",
    desc: "Our most popular option for domestic deliveries. Tracked and fully insured."
  },
  {
    icon: Clock,
    title: "Express Delivery",
    time: "1-2 Business Days",
    cost: "$15.00 Flat Rate",
    desc: "Need it fast? Get priority processing and expedited delivery straight to your door."
  },
  {
    icon: Globe,
    title: "International Shipping",
    time: "7-14 Business Days",
    cost: "Calculated at checkout",
    desc: "We ship worldwide. Customs duties and taxes may apply depending on the destination."
  }
];

export default function Shipping() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 bg-background">
      <div className="container mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-primary">
            <PackageCheck size={32} />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-6 font-mono tracking-tighter uppercase">
            {t('footer.shipping_info') || 'Shipping Information'}
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
            We know you want your new sneakers as fast as possible. Here is everything you need to know about our shipping policies and delivery times.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {shippingMethods.map((method, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="p-8 rounded-2xl border border-border/50 bg-card/50 backdrop-blur-sm text-center flex flex-col items-center hover:border-primary/50 transition-colors duration-300"
            >
              <method.icon className="w-10 h-10 mb-4 text-primary" />
              <h3 className="text-xl font-bold mb-2">{method.title}</h3>
              <span className="text-sm font-semibold tracking-wider text-muted-foreground uppercase mb-1">{method.time}</span>
              <span className="text-primary font-bold mb-4">{method.cost}</span>
              <p className="text-muted-foreground text-sm leading-relaxed">{method.desc}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="prose prose-invert max-w-none prose-p:text-muted-foreground prose-headings:text-foreground"
        >
          <h3 className="text-2xl font-bold mb-4 font-mono">Order Tracking</h3>
          <p className="mb-8 leading-relaxed">
            Once your order has been dispatched, you will receive a confirmation email containing a tracking number. You can use this number to track your package directly on our website or through the carrier's portal. Please allow up to 24 hours for tracking information to update.
          </p>

          <h3 className="text-2xl font-bold mb-4 font-mono">Customs & Duties</h3>
          <p className="leading-relaxed">
            For international orders, please note that shipping costs do not cover local customs duties or taxes. These charges are the responsibility of the recipient and will be collected at the time of delivery. We recommend checking with your local customs office for specific rates.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
