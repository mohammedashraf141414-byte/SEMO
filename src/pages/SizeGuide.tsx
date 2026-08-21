import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Ruler } from 'lucide-react';

const sizeData = [
  { us: "7", uk: "6", eu: "40", cm: "25.0" },
  { us: "7.5", uk: "6.5", eu: "40.5", cm: "25.5" },
  { us: "8", uk: "7", eu: "41", cm: "26.0" },
  { us: "8.5", uk: "7.5", eu: "42", cm: "26.5" },
  { us: "9", uk: "8", eu: "42.5", cm: "27.0" },
  { us: "9.5", uk: "8.5", eu: "43", cm: "27.5" },
  { us: "10", uk: "9", eu: "44", cm: "28.0" },
  { us: "10.5", uk: "9.5", eu: "44.5", cm: "28.5" },
  { us: "11", uk: "10", eu: "45", cm: "29.0" },
  { us: "11.5", uk: "10.5", eu: "45.5", cm: "29.5" },
  { us: "12", uk: "11", eu: "46", cm: "30.0" },
  { us: "13", uk: "12", eu: "47.5", cm: "31.0" },
];

export default function SizeGuide() {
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
            <Ruler size={32} />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-6 font-mono tracking-tighter uppercase">
            {t('footer.size_guide') || 'Size Guide'}
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
            Find your perfect fit. Use our conversion chart below to find the right size based on your location and measurements.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="overflow-x-auto rounded-2xl border border-border/50 bg-card/50 backdrop-blur-sm mb-16"
        >
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-border/50 bg-muted/50">
                <th className="p-4 font-mono uppercase tracking-widest text-sm font-semibold">US Men's</th>
                <th className="p-4 font-mono uppercase tracking-widest text-sm font-semibold">UK</th>
                <th className="p-4 font-mono uppercase tracking-widest text-sm font-semibold">EU</th>
                <th className="p-4 font-mono uppercase tracking-widest text-sm font-semibold">CM (Length)</th>
              </tr>
            </thead>
            <tbody>
              {sizeData.map((row, idx) => (
                <tr key={idx} className="border-b border-border/10 hover:bg-muted/20 transition-colors">
                  <td className="p-4 font-bold">{row.us}</td>
                  <td className="p-4 text-muted-foreground">{row.uk}</td>
                  <td className="p-4 text-muted-foreground">{row.eu}</td>
                  <td className="p-4 text-muted-foreground">{row.cm}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <h3 className="text-2xl font-bold mb-6 font-mono uppercase">How to Measure</h3>
            <ol className="space-y-6 text-muted-foreground relative pl-6 border-l-2 border-primary/20">
              <li className="relative">
                <span className="absolute -left-[33px] top-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">1</span>
                <p className="font-semibold text-foreground mb-1">Place a piece of paper against the wall.</p>
                Stand on it with your heel touching the wall.
              </li>
              <li className="relative">
                <span className="absolute -left-[33px] top-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">2</span>
                <p className="font-semibold text-foreground mb-1">Mark the longest toe.</p>
                Have someone else mark the tip of your longest toe with a pen.
              </li>
              <li className="relative">
                <span className="absolute -left-[33px] top-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">3</span>
                <p className="font-semibold text-foreground mb-1">Measure the distance.</p>
                Use a ruler to measure the distance from the heel to the mark in centimeters (CM).
              </li>
              <li className="relative">
                <span className="absolute -left-[33px] top-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">4</span>
                <p className="font-semibold text-foreground mb-1">Compare with our chart.</p>
                Find the closest CM measurement on the chart above to determine your size.
              </li>
            </ol>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="aspect-square rounded-2xl bg-muted/30 flex items-center justify-center border border-border/50 relative overflow-hidden"
          >
             {/* Placeholder for a foot measurement illustration */}
             <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 to-transparent pointer-events-none"></div>
             <Ruler size={100} className="text-muted-foreground/30 rotate-45" />
             <p className="absolute bottom-8 left-0 w-full text-center text-sm font-mono tracking-widest text-muted-foreground">ILLUSTRATION</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
