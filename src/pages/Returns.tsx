import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { RefreshCcw, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

export default function Returns() {
  const { t } = useTranslation();

  const steps = [
    { title: "Initiate Return", desc: "Contact our support team within 14 days of delivery." },
    { title: "Pack Items", desc: "Ensure sneakers are unworn with all original tags & packaging." },
    { title: "Ship Back", desc: "Drop off the package using the provided prepaid return label." },
    { title: "Get Refund", desc: "Once verified, your refund will be processed within 3-5 days." }
  ];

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
            <RefreshCcw size={32} />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-6 font-mono tracking-tighter uppercase">
            {t('footer.returns_exchanges') || 'Returns & Exchanges'}
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
            Not the right fit? No problem. We make returns and exchanges as simple and hassle-free as possible.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="mb-20">
          <h3 className="text-2xl font-bold mb-8 text-center font-mono">How It Works</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative p-6 rounded-2xl bg-card border border-border/50 text-center"
              >
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-4 font-bold text-sm">
                  {index + 1}
                </div>
                <h4 className="font-bold mb-2">{step.title}</h4>
                <p className="text-sm text-muted-foreground">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="p-8 rounded-2xl bg-green-500/5 border border-green-500/20"
          >
            <div className="flex items-center gap-3 mb-4 text-green-500">
              <CheckCircle2 />
              <h3 className="text-xl font-bold">What We Accept</h3>
            </div>
            <ul className="space-y-3 text-muted-foreground">
              <li className="flex items-start gap-2"><span className="text-green-500 mt-1">•</span> Unworn and unwashed items</li>
              <li className="flex items-start gap-2"><span className="text-green-500 mt-1">•</span> Original tags still attached</li>
              <li className="flex items-start gap-2"><span className="text-green-500 mt-1">•</span> Original shoe box in perfect condition</li>
              <li className="flex items-start gap-2"><span className="text-green-500 mt-1">•</span> Initiated within 14 days of delivery</li>
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="p-8 rounded-2xl bg-red-500/5 border border-red-500/20"
          >
            <div className="flex items-center gap-3 mb-4 text-red-500">
              <XCircle />
              <h3 className="text-xl font-bold">What We Don't Accept</h3>
            </div>
            <ul className="space-y-3 text-muted-foreground">
              <li className="flex items-start gap-2"><span className="text-red-500 mt-1">•</span> Sneakers showing signs of wear outside</li>
              <li className="flex items-start gap-2"><span className="text-red-500 mt-1">•</span> Damaged or missing original packaging</li>
              <li className="flex items-start gap-2"><span className="text-red-500 mt-1">•</span> Items marked as "Final Sale"</li>
              <li className="flex items-start gap-2"><span className="text-red-500 mt-1">•</span> Returns initiated after 14 days</li>
            </ul>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="p-6 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 flex gap-4"
        >
          <AlertTriangle className="text-yellow-500 shrink-0 mt-1" />
          <div>
            <h4 className="font-bold mb-2">Important Note on Sneaker Boxes</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              For sneaker collectors, the box is just as important as the shoes. Please do not use the sneaker box as the shipping box. Always place the original shoe box inside a proper shipping carton to prevent damage during transit. Damaged boxes may result in a restocking fee or rejection of the return.
            </p>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
