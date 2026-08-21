import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

// ─── Types ───────────────────────────────────────────────
export interface StoreSettings {
  storeName: string;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  address: string;
  maintenanceMode: boolean;
  socialLinks: {
    facebook: string;
    instagram: string;
    tiktok: string;
  };
  policies: {
    shipping: string;
    returns: string;
    privacy: string;
  };
}

interface SettingsState {
  settings: StoreSettings;
}

interface SettingsActions {
  updateSettings: (updates: Partial<StoreSettings>) => void;
  updateSocialLinks: (updates: Partial<StoreSettings['socialLinks']>) => void;
  updatePolicies: (updates: Partial<StoreSettings['policies']>) => void;
}

// ─── Defaults ────────────────────────────────────────────
const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'Semo Store',
  contactEmail: 'support@semo.com',
  contactPhone: '+20 100 000 0000',
  whatsappNumber: '+20 100 000 0000',
  address: 'Cairo, Egypt',
  maintenanceMode: false,
  socialLinks: {
    facebook: '',
    instagram: '',
    tiktok: '',
  },
  policies: {
    shipping: 'Orders are processed within 24 hours. Shipping takes 2-5 business days depending on your location.',
    returns: 'You have 14 days to return your item if it is in its original condition.',
    privacy: 'Your data is completely safe with us and will not be shared with third parties.',
  },
};

// ─── Helpers ─────────────────────────────────────────────
const STORAGE_KEY = 'semo_settings';

const loadSettings = (): StoreSettings => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
};

const persistSettings = (settings: StoreSettings) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.warn('Could not save settings to localStorage:', e);
  }
};

// ─── Store ───────────────────────────────────────────────
export const useSettingsStore = create<SettingsState & SettingsActions>()(
  subscribeWithSelector((set) => ({
    settings: loadSettings(),

    updateSettings: (updates) => {
      set((state) => ({
        settings: { ...state.settings, ...updates },
      }));
    },

    updateSocialLinks: (updates) => {
      set((state) => ({
        settings: {
          ...state.settings,
          socialLinks: { ...state.settings.socialLinks, ...updates },
        },
      }));
    },

    updatePolicies: (updates) => {
      set((state) => ({
        settings: {
          ...state.settings,
          policies: { ...state.settings.policies, ...updates },
        },
      }));
    },
  }))
);

// ─── Auto-persist ────────────────────────────────────────
useSettingsStore.subscribe(
  (state) => state.settings,
  (settings) => persistSettings(settings)
);

// ─── Backward-compatible hook ────────────────────────────
export function useSettings() {
  const settings = useSettingsStore((s) => s.settings);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const updateSocialLinks = useSettingsStore((s) => s.updateSocialLinks);
  const updatePolicies = useSettingsStore((s) => s.updatePolicies);

  return { settings, updateSettings, updateSocialLinks, updatePolicies };
}
