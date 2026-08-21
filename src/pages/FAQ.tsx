import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import { cn } from '../utils/cn';

const faqs = [
  {
    question: "What is your return policy?",
    answer: "We offer a 14-day return policy for all unworn and unwashed items in their original packaging. Please ensure the tags are still attached. Refunds will be processed to the original method of payment."
  },
  {
    question: "How long does shipping take?",
    answer: "Standard shipping takes 3-5 business days within the country. International shipping can take 7-14 business days depending on the destination. You will receive a tracking number once your order is dispatched."
  },
  {
    question: "Are your sneakers 100% authentic?",
    answer: "Yes, we guarantee that all our sneakers are 100% authentic. We source them directly from authorized retailers and trusted partners. Every pair undergoes a rigorous authentication process."
  },
  {
    question: "Do you ship internationally?",
    answer: "Absolutely! We ship to most countries worldwide. Shipping costs and delivery times will vary based on your location and will be calculated at checkout."
  },
  {
    question: "Can I cancel or change my order?",
    answer: "Orders can only be modified or canceled within 1 hour of placement, as we process them very quickly. Please contact our support team immediately if you need to make changes."
  }
];

export default function FAQ() {
  const { t } = useTranslation();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 bg-background">
      <div className="container mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-6 font-mono tracking-tighter uppercase">
            {t('footer.faq') || 'Frequently Asked Questions'}
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto leading-relaxed">
            Find answers to the most common questions about our products, shipping, and returns below.
          </p>
        </motion.div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="border border-border/50 rounded-2xl overflow-hidden bg-card/50 backdrop-blur-sm"
            >
              <button
                onClick={() => toggleFaq(index)}
                className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none"
              >
                <span className="font-semibold text-lg">{faq.question}</span>
                <ChevronDown 
                  className={cn(
                    "w-5 h-5 text-muted-foreground transition-transform duration-300",
                    openIndex === index ? "rotate-180" : ""
                  )} 
                />
              </button>
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    <div className="px-6 pb-6 text-muted-foreground leading-relaxed">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="mt-16 text-center"
        >
          <p className="text-muted-foreground mb-4">Still have questions?</p>
          <a href="/contact" className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-8 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90">
            Contact Support
          </a>
        </motion.div>
      </div>
    </div>
  );
}
