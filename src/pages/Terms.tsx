import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FileText } from 'lucide-react';

export default function Terms() {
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
            <FileText size={32} />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-6 font-mono tracking-tighter uppercase">
            {t('footer.terms') || 'Terms & Conditions'}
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
            Welcome to SEMO. By accessing or using our website, you agree to be bound by these Terms and Conditions. Please read them carefully.
          </p>

          <h2 className="text-2xl font-bold mt-10 mb-4 font-mono uppercase">1. General Conditions</h2>
          <p>
            We reserve the right to refuse service to anyone for any reason at any time. You understand that your content (not including credit card information), may be transferred unencrypted and involve transmissions over various networks.
          </p>

          <h2 className="text-2xl font-bold mt-10 mb-4 font-mono uppercase">2. Products or Services</h2>
          <p>
            Certain products or services may be available exclusively online through the website. These products or services may have limited quantities and are subject to return or exchange only according to our Return Policy. We have made every effort to display as accurately as possible the colors and images of our products that appear at the store.
          </p>
          <ul>
            <li>We reserve the right to limit the sales of our products to any person or geographic region.</li>
            <li>All descriptions of products or product pricing are subject to change at any time without notice.</li>
            <li>We reserve the right to discontinue any product at any time.</li>
          </ul>

          <h2 className="text-2xl font-bold mt-10 mb-4 font-mono uppercase">3. Accuracy of Billing and Account Info</h2>
          <p>
            We reserve the right to refuse any order you place with us. We may, in our sole discretion, limit or cancel quantities purchased per person, per household, or per order. You agree to provide current, complete, and accurate purchase and account information for all purchases made at our store.
          </p>

          <h2 className="text-2xl font-bold mt-10 mb-4 font-mono uppercase">4. User Comments and Feedback</h2>
          <p>
            If, at our request, you send certain specific submissions or without a request from us you send creative ideas, suggestions, proposals, plans, or other materials, you agree that we may, at any time, without restriction, edit, copy, publish, distribute, translate, and otherwise use in any medium any comments that you forward to us.
          </p>

          <h2 className="text-2xl font-bold mt-10 mb-4 font-mono uppercase">5. Changes to Terms</h2>
          <p>
            You can review the most current version of the Terms of Service at any time at this page. We reserve the right, at our sole discretion, to update, change or replace any part of these Terms of Service by posting updates and changes to our website.
          </p>
          
          <div className="mt-12 p-6 bg-primary/5 rounded-xl border border-primary/20 text-center">
            <p className="m-0 font-medium">Questions about the Terms of Service?</p>
            <p className="m-0 text-sm mt-2">Contact us at <a href="mailto:legal@semo.com">legal@semo.com</a></p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
