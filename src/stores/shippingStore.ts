import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

// ─── Types ───────────────────────────────────────────────
export interface Courier {
  id: string;
  name: string;
  phone: string;
  vehicle: 'Motorcycle' | 'Car' | 'Van' | 'Truck';
  status: 'Active' | 'On Leave' | 'Terminated';
  custody?: number;
  deliveriesCompleted?: number;
}

export interface ShippingZone {
  id: string;
  name: string;
  governorates: string[];
  standardRate: number;
  fastRate: number;
  isActive: boolean;
}

interface ShippingState {
  couriers: Courier[];
  zones: ShippingZone[];
}

interface ShippingActions {
  addCourier: (courier: Omit<Courier, 'id'>) => void;
  updateCourier: (id: string, updates: Partial<Courier>) => void;
  deleteCourier: (id: string) => void;
  addZone: (zone: Omit<ShippingZone, 'id'>) => void;
  updateZone: (id: string, updates: Partial<ShippingZone>) => void;
  getShippingRate: (governorate: string, type: 'standard' | 'fast') => number;
}

// ─── Defaults ────────────────────────────────────────────
const DEFAULT_ZONES: ShippingZone[] = [
  { id: 'zone_cairo_giza', name: 'Cairo & Giza', governorates: ['Cairo', 'Giza'], standardRate: 50, fastRate: 100, isActive: true },
  { id: 'zone_alexandria', name: 'Alexandria', governorates: ['Alexandria'], standardRate: 60, fastRate: 120, isActive: true },
  { id: 'zone_delta', name: 'Delta Region', governorates: ['Dakahlia', 'Qalyubia', 'Gharbia', 'Sharqia'], standardRate: 70, fastRate: 150, isActive: true },
  { id: 'zone_canal', name: 'Canal Cities', governorates: ['Port Said', 'Ismailia', 'Suez'], standardRate: 80, fastRate: 160, isActive: true },
  { id: 'zone_redsea', name: 'Red Sea', governorates: ['Red Sea'], standardRate: 120, fastRate: 250, isActive: true },
  { id: 'zone_upper', name: 'Upper Egypt', governorates: ['Beni Suef', 'Faiyum', 'Minya', 'Assiut', 'Sohag', 'Qena', 'Luxor', 'Aswan'], standardRate: 100, fastRate: 200, isActive: true },
];

const DEFAULT_COURIERS: Courier[] = [
  { id: 'COUR-001', name: 'Ahmed Hassan', phone: '01012345678', vehicle: 'Motorcycle', status: 'Active' },
  { id: 'COUR-002', name: 'Mahmoud Ali', phone: '01123456789', vehicle: 'Van', status: 'Active' },
];

// ─── Helpers ─────────────────────────────────────────────
const loadCouriers = (): Courier[] => {
  try {
    const saved = localStorage.getItem('semo_couriers');
    return saved ? JSON.parse(saved) : DEFAULT_COURIERS;
  } catch {
    return DEFAULT_COURIERS;
  }
};

const loadZones = (): ShippingZone[] => {
  try {
    const saved = localStorage.getItem('semo_shipping_zones');
    return saved ? JSON.parse(saved) : DEFAULT_ZONES;
  } catch {
    return DEFAULT_ZONES;
  }
};

const persistCouriers = (couriers: Courier[]) => {
  try {
    localStorage.setItem('semo_couriers', JSON.stringify(couriers));
  } catch (e) {
    console.warn('Could not save couriers to localStorage:', e);
  }
};

const persistZones = (zones: ShippingZone[]) => {
  try {
    localStorage.setItem('semo_shipping_zones', JSON.stringify(zones));
  } catch (e) {
    console.warn('Could not save shipping zones to localStorage:', e);
  }
};

// ─── Store ───────────────────────────────────────────────
export const useShippingStore = create<ShippingState & ShippingActions>()(
  subscribeWithSelector((set, get) => ({
    couriers: loadCouriers(),
    zones: loadZones(),

    addCourier: (courier) => {
      const newCourier: Courier = {
        ...courier,
        id: `COUR-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      };
      set((state) => ({ couriers: [...state.couriers, newCourier] }));
    },

    updateCourier: (id, updates) => {
      set((state) => ({
        couriers: state.couriers.map((c) => (c.id === id ? { ...c, ...updates } : c)),
      }));
    },

    deleteCourier: (id) => {
      set((state) => ({ couriers: state.couriers.filter((c) => c.id !== id) }));
    },

    addZone: (zone) => {
      const newZone: ShippingZone = {
        ...zone,
        id: `zone_${Math.random().toString(36).substring(2, 8)}`,
      };
      set((state) => ({ zones: [...state.zones, newZone] }));
    },

    updateZone: (id, updates) => {
      set((state) => ({
        zones: state.zones.map((z) => (z.id === id ? { ...z, ...updates } : z)),
      }));
    },

    getShippingRate: (governorate, type) => {
      const zone = get().zones.find((z) => z.governorates.includes(governorate));
      if (!zone) return type === 'fast' ? 150 : 50;
      return type === 'fast' ? zone.fastRate : zone.standardRate;
    },
  }))
);

// ─── Auto-persist ────────────────────────────────────────
useShippingStore.subscribe(
  (state) => state.couriers,
  (couriers) => persistCouriers(couriers)
);

useShippingStore.subscribe(
  (state) => state.zones,
  (zones) => persistZones(zones)
);

// ─── Backward-compatible hook ────────────────────────────
export function useShipping() {
  const couriers = useShippingStore((s) => s.couriers);
  const zones = useShippingStore((s) => s.zones);
  const addCourier = useShippingStore((s) => s.addCourier);
  const updateCourier = useShippingStore((s) => s.updateCourier);
  const deleteCourier = useShippingStore((s) => s.deleteCourier);
  const addZone = useShippingStore((s) => s.addZone);
  const updateZone = useShippingStore((s) => s.updateZone);
  const getShippingRate = useShippingStore((s) => s.getShippingRate);

  return { couriers, addCourier, updateCourier, deleteCourier, zones, addZone, updateZone, getShippingRate };
}
