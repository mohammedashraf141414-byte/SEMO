import { useState } from 'react';
import { useSettings } from '../../../context/SettingsContext';
import { Store, Link as LinkIcon, FileText, AlertTriangle, Save } from 'lucide-react';

export default function SettingsAdmin() {
  const { settings, updateSettings, updateSocialLinks, updatePolicies } = useSettings();
  
  // Local state for forms
  const [generalForm, setGeneralForm] = useState({
    contactEmail: settings.contactEmail,
    contactPhone: settings.contactPhone,
    whatsappNumber: settings.whatsappNumber,
    address: settings.address,
  });

  const [socialForm, setSocialForm] = useState({
    facebook: settings.socialLinks.facebook,
    instagram: settings.socialLinks.instagram,
    tiktok: settings.socialLinks.tiktok,
  });

  const [policiesForm, setPoliciesForm] = useState({
    shipping: settings.policies.shipping,
    returns: settings.policies.returns,
    privacy: settings.policies.privacy,
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const handleSave = () => {
    setIsSaving(true);
    setSaveMessage('');
    
    // Simulate API delay for effect
    setTimeout(() => {
      updateSettings({ ...generalForm });
      updateSocialLinks({ ...socialForm });
      updatePolicies({ ...policiesForm });
      setIsSaving(false);
      setSaveMessage('Settings saved successfully!');
      
      setTimeout(() => setSaveMessage(''), 3000);
    }, 500);
  };

  const inputClasses = "w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-primary transition-colors text-sm";
  const labelClasses = "block text-xs font-medium text-gray-400 mb-1.5";

  return (
    <div className="space-y-6 animate-in fade-in pb-12">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Store Settings</h2>
          <p className="text-sm text-gray-400">Configure your store's general information, links, and policies.</p>
        </div>
        
        <div className="flex items-center gap-4">
          {saveMessage && (
            <span className="text-sm text-green-400 animate-in slide-in-from-right-4">{saveMessage}</span>
          )}
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-xl font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <Save size={18} />
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: General & Social */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Maintenance Mode */}
          <div className="bg-[#111] border border-white/10 rounded-2xl p-6">
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-xl ${settings.maintenanceMode ? 'bg-orange-500/20 text-orange-400' : 'bg-white/5 text-gray-400'}`}>
                <AlertTriangle size={24} />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-semibold text-white">Maintenance Mode</h3>
                  <button 
                    onClick={() => updateSettings({ maintenanceMode: !settings.maintenanceMode })}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${settings.maintenanceMode ? 'bg-orange-500' : 'bg-white/20'}`}
                  >
                    <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${settings.maintenanceMode ? 'translate-x-4' : 'translate-x-1'}`} />
                  </button>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">
                  When enabled, customers will see a "coming soon" or maintenance page. Only admins can access the site.
                </p>
              </div>
            </div>
          </div>

          {/* Social Links */}
          <div className="bg-[#111] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-primary/10 rounded-lg text-primary"><LinkIcon size={20} /></div>
              <h3 className="text-lg font-semibold text-white">Social Media</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className={labelClasses}>Facebook URL</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold text-xs">FB</span>
                  <input type="url" value={socialForm.facebook} onChange={e => setSocialForm({...socialForm, facebook: e.target.value})} className={`${inputClasses} pl-10`} placeholder="https://facebook.com/..." />
                </div>
              </div>
              <div>
                <label className={labelClasses}>Instagram URL</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold text-xs">IG</span>
                  <input type="url" value={socialForm.instagram} onChange={e => setSocialForm({...socialForm, instagram: e.target.value})} className={`${inputClasses} pl-10`} placeholder="https://instagram.com/..." />
                </div>
              </div>
              <div>
                <label className={labelClasses}>TikTok URL</label>
                <div className="relative">
                  {/* Using Twitter icon as placeholder for TikTok if not available in lucide */}
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold text-xs">TT</span>
                  <input type="url" value={socialForm.tiktok} onChange={e => setSocialForm({...socialForm, tiktok: e.target.value})} className={`${inputClasses} pl-10`} placeholder="https://tiktok.com/@..." />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Column: General Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#111] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-primary/10 rounded-lg text-primary"><Store size={20} /></div>
              <h3 className="text-lg font-semibold text-white">General Information</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className={labelClasses}>Support Email</label>
                <input type="email" value={generalForm.contactEmail} onChange={e => setGeneralForm({...generalForm, contactEmail: e.target.value})} className={inputClasses} />
              </div>
              <div>
                <label className={labelClasses}>Phone Number</label>
                <input type="text" value={generalForm.contactPhone} onChange={e => setGeneralForm({...generalForm, contactPhone: e.target.value})} className={inputClasses} />
              </div>
              <div>
                <label className={labelClasses}>WhatsApp Number</label>
                <input type="text" value={generalForm.whatsappNumber} onChange={e => setGeneralForm({...generalForm, whatsappNumber: e.target.value})} className={inputClasses} />
              </div>
              <div className="md:col-span-2">
                <label className={labelClasses}>Store Address / Location</label>
                <textarea rows={2} value={generalForm.address} onChange={e => setGeneralForm({...generalForm, address: e.target.value})} className={`${inputClasses} resize-none`} />
              </div>
            </div>
          </div>

          <div className="bg-[#111] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-primary/10 rounded-lg text-primary"><FileText size={20} /></div>
              <h3 className="text-lg font-semibold text-white">Store Policies</h3>
            </div>

            <div className="space-y-5">
              <div>
                <label className={labelClasses}>Shipping Policy</label>
                <textarea rows={3} value={policiesForm.shipping} onChange={e => setPoliciesForm({...policiesForm, shipping: e.target.value})} className={`${inputClasses} resize-none`} />
              </div>
              <div>
                <label className={labelClasses}>Return & Refund Policy</label>
                <textarea rows={3} value={policiesForm.returns} onChange={e => setPoliciesForm({...policiesForm, returns: e.target.value})} className={`${inputClasses} resize-none`} />
              </div>
              <div>
                <label className={labelClasses}>Privacy Policy</label>
                <textarea rows={3} value={policiesForm.privacy} onChange={e => setPoliciesForm({...policiesForm, privacy: e.target.value})} className={`${inputClasses} resize-none`} />
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
