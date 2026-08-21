import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { products as initialProducts } from '../data/products';

// ─── Variant Types ───────────────────────────────────────
export interface ColorSizeStock {
  size: string;
  stock: number;
}

export interface ColorVariant {
  colorName: string;      // e.g. "Black", "White", "Red"
  colorHex: string;       // e.g. "#000000"
  images: string[];       // Variable number of images (URLs or base64)
  sizes: ColorSizeStock[]; // Sizes and their stock available for THIS SPECIFIC color
}

// ─── Product Type ────────────────────────────────────────
export interface Product {
  id: string;
  brand: string;
  name: string;
  price: number;
  cost?: number;
  image: string;              // Default/thumbnail image
  isNew?: boolean;
  description?: string;
  type: 'new' | 'best';
  // ── Variant fields ──
  colorVariants: ColorVariant[];    // All color options with their specific sizes and images
  
  // ── Legacy (kept for backward compat) ──
  colors?: string[];           // @deprecated — use colorVariants
  sizes?: string[];            // @deprecated — use colorVariants[].sizes
  sizeStocks?: any[];          // @deprecated — use colorVariants[].sizes
  stock: number;               // Total stock (computed from colorVariants)
  
  // ── Metadata ──
  isActive: boolean;
  isDeleted: boolean;
  discountPercentage: number;
  isGift?: boolean;
}

interface ProductsState {
  allProducts: Product[];
}

interface ProductsActions {
  addProduct: (product: Product) => void;
  updateProduct: (id: string, updatedFields: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  restoreProduct: (id: string) => void;
  permanentDeleteProduct: (id: string) => void;
}

// ─── Helpers ─────────────────────────────────────────────
const STORAGE_KEY = 'semo_products';

/** Calculate total stock from all color variants and their sizes */
export function getTotalStock(colorVariants: ColorVariant[]): number {
  return colorVariants.reduce((total, color) => {
    return total + (color.sizes?.reduce((sum, sizeObj) => sum + sizeObj.stock, 0) || 0);
  }, 0);
}

/** Get stock for a specific size+color combination */
export function getVariantStock(colorVariants: ColorVariant[], size: string, colorHex: string): number {
  const color = colorVariants.find((c) => c.colorHex === colorHex);
  if (!color) return 0;
  const sizeObj = color.sizes?.find(s => s.size === size);
  return sizeObj ? sizeObj.stock : 0;
}

/** Get images for a specific color */
export function getColorImages(colorVariants: ColorVariant[], colorHex: string): string[] {
  const variant = colorVariants.find((v) => v.colorHex === colorHex);
  return variant?.images ?? [];
}

/** Get all unique sizes available across ALL colors for a product */
export function getAllUniqueSizes(colorVariants: ColorVariant[]): string[] {
  const sizes = new Set<string>();
  colorVariants.forEach(c => {
    c.sizes?.forEach(s => sizes.add(s.size));
  });
  // Sort numerically if possible, otherwise alphabetically
  return Array.from(sizes).sort((a, b) => {
    const numA = parseInt(a);
    const numB = parseInt(b);
    if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
    return a.localeCompare(b);
  });
}

// Migrate old products to include new variant fields
const migrateProduct = (p: any): Product => {
  // If it has colorVariants, ensure sizes exist (migration from previous variant system)
  if (p.colorVariants && p.colorVariants.length > 0) {
    const hasColorSizes = p.colorVariants[0].sizes !== undefined;
    if (hasColorSizes) {
      return {
        ...p,
        cost: p.cost ?? (p.price * 0.5),
        stock: getTotalStock(p.colorVariants) || p.stock || 0,
        isActive: p.isActive ?? true,
        isDeleted: p.isDeleted ?? false,
        discountPercentage: p.discountPercentage ?? 0,
        isGift: p.isGift ?? false,
      };
    }
    
    // Convert from the old matrix (sizeStocks) to the new per-color sizes
    const newColorVariants: ColorVariant[] = p.colorVariants.map((c: any) => {
      const sizesForThisColor: ColorSizeStock[] = [];
      if (p.sizeStocks) {
        p.sizeStocks.forEach((ss: any) => {
          const stockForColor = ss.colorStocks?.[c.colorHex] || 0;
          if (stockForColor > 0) { // Only add sizes that have stock, or add all if we want to be safe
            sizesForThisColor.push({ size: ss.size, stock: stockForColor });
          }
        });
      }
      return { ...c, sizes: sizesForThisColor.length > 0 ? sizesForThisColor : [{ size: '42', stock: 10 }] };
    });

    return {
      ...p,
      colorVariants: newColorVariants,
      cost: p.cost ?? (p.price * 0.5),
      stock: getTotalStock(newColorVariants) || p.stock || 0,
      isActive: p.isActive ?? true,
      isDeleted: p.isDeleted ?? false,
      discountPercentage: p.discountPercentage ?? 0,
      isGift: p.isGift ?? false,
    };
  }

  // Legacy product — needs migration from very old format
  const oldColors: string[] = p.colors || ['#000000'];
  const defaultSizes = ['38', '39', '40', '41', '42', '43', '44'];
  const totalStock = p.stock ?? 50;
  const stockPerVariant = Math.max(1, Math.floor(totalStock / (oldColors.length * defaultSizes.length)));

  const colorVariants: ColorVariant[] = oldColors.map((hex: string) => ({
    colorName: hex === '#000000' ? 'Black' : hex === '#ffffff' ? 'White' : hex,
    colorHex: hex,
    images: [p.image || ''],
    sizes: defaultSizes.map(size => ({ size, stock: stockPerVariant }))
  }));

  return {
    ...p,
    cost: p.cost ?? (p.price * 0.5),
    isActive: p.isActive ?? true,
    isDeleted: p.isDeleted ?? false,
    discountPercentage: p.discountPercentage ?? 0,
    isGift: p.isGift ?? false,
    colorVariants,
    stock: getTotalStock(colorVariants),
  };
};

const loadProducts = (): Product[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved).map(migrateProduct);
    }
    return initialProducts.map(migrateProduct);
  } catch {
    return initialProducts.map(migrateProduct);
  }
};

const persistProducts = (products: Product[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  } catch (e) {
    console.warn('Could not save products to localStorage:', e);
  }
};

// ─── Store ───────────────────────────────────────────────
export const useProductsStore = create<ProductsState & ProductsActions>()(
  subscribeWithSelector((set) => ({
    allProducts: loadProducts(),

    addProduct: (product) => {
      // Recalculate total stock from colorVariants
      const totalStock = getTotalStock(product.colorVariants || []);
      set((state) => ({
        allProducts: [{ ...product, stock: totalStock }, ...state.allProducts],
      }));
    },

    updateProduct: (id, updatedFields) => {
      set((state) => ({
        allProducts: state.allProducts.map((p) => {
          if (p.id !== id) return p;
          const updated = { ...p, ...updatedFields };
          // Recalculate total stock if colorVariants changed
          if (updatedFields.colorVariants) {
            updated.stock = getTotalStock(updated.colorVariants);
          }
          return updated;
        }),
      }));
    },

    // Soft delete
    deleteProduct: (id) => {
      set((state) => ({
        allProducts: state.allProducts.map((p) =>
          p.id === id ? { ...p, isDeleted: true } : p
        ),
      }));
    },

    // Restore from trash
    restoreProduct: (id) => {
      set((state) => ({
        allProducts: state.allProducts.map((p) =>
          p.id === id ? { ...p, isDeleted: false } : p
        ),
      }));
    },

    // Permanent delete
    permanentDeleteProduct: (id) => {
      set((state) => ({
        allProducts: state.allProducts.filter((p) => p.id !== id),
      }));
    },
  }))
);

// ─── Auto-persist ────────────────────────────────────────
useProductsStore.subscribe(
  (state) => state.allProducts,
  (products) => persistProducts(products)
);

// ─── Derived selectors ───────────────────────────────────
export const useActiveProducts = () =>
  useProductsStore((s) => s.allProducts.filter((p) => !p.isDeleted));

export const useDeletedProducts = () =>
  useProductsStore((s) => s.allProducts.filter((p) => p.isDeleted));

// ─── Backward-compatible hook ────────────────────────────
export function useProducts() {
  const allProducts = useProductsStore((s) => s.allProducts);
  const addProduct = useProductsStore((s) => s.addProduct);
  const updateProduct = useProductsStore((s) => s.updateProduct);
  const deleteProduct = useProductsStore((s) => s.deleteProduct);
  const restoreProduct = useProductsStore((s) => s.restoreProduct);
  const permanentDeleteProduct = useProductsStore((s) => s.permanentDeleteProduct);

  const products = allProducts.filter((p) => !p.isDeleted);
  const deletedProducts = allProducts.filter((p) => p.isDeleted);

  return {
    products,
    deletedProducts,
    addProduct,
    updateProduct,
    deleteProduct,
    restoreProduct,
    permanentDeleteProduct,
  };
}
