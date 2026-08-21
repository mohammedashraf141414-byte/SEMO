
import { useTranslation } from 'react-i18next';
import { Mail, Phone, MapPin } from 'lucide-react';

export default function Contact() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col w-full min-h-screen pt-32">
      <div className="container mx-auto px-6 py-12 flex-1 max-w-5xl grid md:grid-cols-2 gap-12">
        <div>
          <h1 className="text-4xl font-black tracking-widest mb-8">{t('nav.contact')}</h1>
          <p className="text-muted-foreground mb-8">
            Have a question about an order or a specific product? Reach out to our dedicated support team.
          </p>
          
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-full bg-primary/10 text-primary">
                <Mail />
              </div>
              <div>
                <h4 className="font-bold">Email</h4>
                <p className="text-muted-foreground text-sm">support@semo.com</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-full bg-primary/10 text-primary">
                <Phone />
              </div>
              <div>
                <h4 className="font-bold">Phone</h4>
                <p className="text-muted-foreground text-sm">+1 (555) 123-4567</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-full bg-primary/10 text-primary">
                <MapPin />
              </div>
              <div>
                <h4 className="font-bold">Location</h4>
                <p className="text-muted-foreground text-sm">123 Cyber Avenue, Neo City</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 p-8 rounded-2xl box-glow">
          <form className="flex flex-col gap-4" onSubmit={e => e.preventDefault()}>
            <div>
              <label className="text-sm font-semibold mb-2 block">Name</label>
              <input type="text" className="w-full bg-white dark:bg-black/50 border border-gray-200 dark:border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-primary transition-colors text-black dark:text-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
              <input type="email" className="w-full bg-white dark:bg-black/50 border border-gray-200 dark:border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-primary transition-colors text-black dark:text-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Message</label>
              <textarea rows={4} className="w-full bg-white dark:bg-black/50 border border-gray-200 dark:border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-primary transition-colors text-black dark:text-white"></textarea>
            </div>
            <button className="w-full bg-primary hover:bg-primary/80 text-white font-bold py-3 rounded-lg transition-colors mt-4">
              Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
