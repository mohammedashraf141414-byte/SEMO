import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ShieldCheck } from 'lucide-react';

export default function Privacy() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 bg-background">
      <div className="container mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-primary">
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-6 font-mono tracking-tighter uppercase">
            {t('footer.privacy') || 'Privacy Policy'}
          </h1>
          <p className="text-muted-foreground text-sm uppercase tracking-widest mb-12">
            Last Updated: August 2026
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="prose prose-invert max-w-none prose-p:text-muted-foreground prose-headings:text-foreground prose-a:text-primary hover:prose-a:text-primary/80 prose-li:text-muted-foreground prose-strong:text-foreground bg-card/30 p-8 md:p-12 rounded-3xl border border-border/50 backdrop-blur-sm"
        >
          <p className="lead text-lg mb-8">
            At SEMO, we take your privacy seriously. This Privacy Policy outlines how your personal information is collected, used, and shared when you visit or make a purchase from our store.
          </p>

          <h2 className="text-2xl font-bold mt-10 mb-4 font-mono uppercase">Information We Collect</h2>
          <p>
            When you visit the Site, we automatically collect certain information about your device, including information about your web browser, IP address, time zone, and some of the cookies that are installed on your device.
          </p>
          <p>Additionally, when you make a purchase or attempt to make a purchase through the Site, we collect certain information from you, including your name, billing address, shipping address, payment information, email address, and phone number.</p>

          <h2 className="text-2xl font-bold mt-10 mb-4 font-mono uppercase">How We Use Your Info</h2>
          <p>
            We use the Order Information that we collect generally to fulfill any orders placed through the Site (including processing your payment information, arranging for shipping, and providing you with invoices and/or order confirmations).
          </p>
          <ul>
            <li>To communicate with you regarding your order.</li>
            <li>To screen our orders for potential risk or fraud.</li>
            <li>When in line with the preferences you have shared with us, to provide you with information or advertising relating to our products or services.</li>
          </ul>

          <h2 className="text-2xl font-bold mt-10 mb-4 font-mono uppercase">Sharing Your Personal Information</h2>
          <p>
            We share your Personal Information with third parties to help us use your Personal Information, as described above. We also use analytics tools (like Google Analytics) to help us understand how our customers use the Site.
          </p>
          <p>
            Finally, we may also share your Personal Information to comply with applicable laws and regulations, to respond to a subpoena, search warrant or other lawful request for information we receive, or to otherwise protect our rights.
          </p>

          <h2 className="text-2xl font-bold mt-10 mb-4 font-mono uppercase">Data Retention</h2>
          <p>
            When you place an order through the Site, we will maintain your Order Information for our records unless and until you ask us to delete this information.
          </p>

          <div className="mt-12 p-6 bg-primary/5 rounded-xl border border-primary/20 text-center">
            <p className="m-0 font-medium">Have concerns about your data?</p>
            <p className="m-0 text-sm mt-2">Contact our Data Protection Officer at <a href="mailto:privacy@semo.com">privacy@semo.com</a></p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
