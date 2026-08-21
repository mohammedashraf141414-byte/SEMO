import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

// ─── Types ───────────────────────────────────────────────
export interface PromoCode {
  id: string;
  code: string;
  type: 'fixed' | 'percentage';
  value: number;
  isActive: boolean;
  usageLimit: number;
  timesUsed: number;
  isVoucher: boolean;
  customerPhone?: string;
  userEmail?: string;
}

interface VoucherConfig {
  ordersThreshold: number;
  discountValue: number;
  isActive: boolean;
}

interface PromoState {
  promoCodes: PromoCode[];
  voucherConfig: VoucherConfig;
}

interface PromoActions {
  addPromo: (promo: PromoCode) => void;
  updatePromo: (id: string, updates: Partial<PromoCode>) => void;
  deletePromo: (id: string) => void;
  incrementUsage: (code: string) => void;
  validatePromo: (code: string, customerPhone?: string, userEmail?: string) => {
    isValid: boolean;
    discountValue: number;
    type: 'fixed' | 'percentage';
    message: string;
  };
  generateVoucher: (customerPhone: string, value: number) => string;
  generateManualVoucher: (userEmail: string, value: number) => void;
  updateVoucherConfig: (updates: Partial<VoucherConfig>) => void;
}

// ─── Helpers ─────────────────────────────────────────────
const loadPromos = (): PromoCode[] => {
  try {
    const saved = localStorage.getItem('semo_promos');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const loadVoucherConfig = (): VoucherConfig => {
  try {
    const saved = localStorage.getItem('semo_voucher_config');
    return saved ? JSON.parse(saved) : { ordersThreshold: 5, discountValue: 100, isActive: true };
  } catch {
    return { ordersThreshold: 5, discountValue: 100, isActive: true };
  }
};

// ─── Store ───────────────────────────────────────────────
export const usePromoStore = create<PromoState & PromoActions>()(
  subscribeWithSelector((set, get) => ({
    promoCodes: loadPromos(),
    voucherConfig: loadVoucherConfig(),

    addPromo: (promo) => {
      set((state) => ({ promoCodes: [...state.promoCodes, promo] }));
    },

    updatePromo: (id, updates) => {
      set((state) => ({
        promoCodes: state.promoCodes.map((p) => (p.id === id ? { ...p, ...updates } : p)),
      }));
    },

    deletePromo: (id) => {
      set((state) => ({ promoCodes: state.promoCodes.filter((p) => p.id !== id) }));
    },

    incrementUsage: (code) => {
      set((state) => ({
        promoCodes: state.promoCodes.map((p) => {
          if (p.code.toUpperCase() === code.toUpperCase()) {
            return { ...p, timesUsed: p.timesUsed + 1 };
          }
          return p;
        }),
      }));
    },

    validatePromo: (codeString, customerPhone?, userEmail?) => {
      const promo = get().promoCodes.find(
        (p) => p.code.toUpperCase() === codeString.toUpperCase()
      );

      if (!promo) {
        return { isValid: false, discountValue: 0, type: 'fixed' as const, message: 'Invalid promo code.' };
      }

      if (!promo.isActive) {
        return { isValid: false, discountValue: 0, type: 'fixed' as const, message: 'This promo code is no longer active.' };
      }

      if (promo.usageLimit > 0 && promo.timesUsed >= promo.usageLimit) {
        return { isValid: false, discountValue: 0, type: 'fixed' as const, message: 'This promo code has reached its usage limit.' };
      }

      if (promo.isVoucher) {
        if (promo.customerPhone && promo.customerPhone !== customerPhone) {
          return { isValid: false, discountValue: 0, type: 'fixed' as const, message: 'This voucher is not linked to your phone number.' };
        }
        if (promo.userEmail && promo.userEmail.toLowerCase() !== userEmail?.toLowerCase()) {
          return { isValid: false, discountValue: 0, type: 'fixed' as const, message: 'This voucher is linked to another account.' };
        }
      }

      return {
        isValid: true,
        discountValue: promo.value,
        type: promo.type,
        message: 'Promo code applied successfully!',
      };
    },

    generateVoucher: (customerPhone, value) => {
      const code = `VOUCHER-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      const newVoucher: PromoCode = {
        id: Date.now().toString(),
        code,
        type: 'fixed',
        value,
        isActive: true,
        usageLimit: 1,
        timesUsed: 0,
        isVoucher: true,
        customerPhone,
      };
      get().addPromo(newVoucher);
      return code;
    },

    generateManualVoucher: (userEmail, value) => {
      const code = `GIFT-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      const newVoucher: PromoCode = {
        id: Date.now().toString(),
        code,
        type: 'fixed',
        value,
        isActive: true,
        usageLimit: 1,
        timesUsed: 0,
        isVoucher: true,
        userEmail,
      };
      get().addPromo(newVoucher);
    },

    updateVoucherConfig: (updates) => {
      set((state) => ({
        voucherConfig: { ...state.voucherConfig, ...updates },
      }));
    },
  }))
);

// ─── Auto-persist ────────────────────────────────────────
usePromoStore.subscribe(
  (state) => state.promoCodes,
  (promoCodes) => {
    try { localStorage.setItem('semo_promos', JSON.stringify(promoCodes)); } catch (e) { console.warn('Could not save promos:', e); }
  }
);

usePromoStore.subscribe(
  (state) => state.voucherConfig,
  (config) => {
    try { localStorage.setItem('semo_voucher_config', JSON.stringify(config)); } catch (e) { console.warn('Could not save voucher config:', e); }
  }
);

// ─── Backward-compatible hook ────────────────────────────
export function usePromo() {
  const promoCodes = usePromoStore((s) => s.promoCodes);
  const voucherConfig = usePromoStore((s) => s.voucherConfig);
  const addPromo = usePromoStore((s) => s.addPromo);
  const updatePromo = usePromoStore((s) => s.updatePromo);
  const deletePromo = usePromoStore((s) => s.deletePromo);
  const incrementUsage = usePromoStore((s) => s.incrementUsage);
  const validatePromo = usePromoStore((s) => s.validatePromo);
  const generateVoucher = usePromoStore((s) => s.generateVoucher);
  const generateManualVoucher = usePromoStore((s) => s.generateManualVoucher);
  const updateVoucherConfig = usePromoStore((s) => s.updateVoucherConfig);

  return {
    promoCodes,
    addPromo,
    updatePromo,
    deletePromo,
    incrementUsage,
    validatePromo,
    generateVoucher,
    generateManualVoucher,
    voucherConfig,
    updateVoucherConfig,
  };
}
