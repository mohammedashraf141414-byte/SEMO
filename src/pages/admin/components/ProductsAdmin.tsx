import { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useProducts, type Product, type ColorVariant } from '../../../context/ProductsContext';
import { getTotalStock } from '../../../stores/productsStore';
import { 
  Plus, Edit, Trash2, Search, X, Package, AlertTriangle, Activity, Trash, 
  RotateCcw, Palette, Upload, Link as LinkIcon, ImagePlus
} from 'lucide-react';

// ─── Image Upload Helper ──────────────────────────────────
function compressAndConvert(file: File, maxWidth = 900, quality = 0.75): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width, h = img.height;
        if (w > maxWidth) { h = (h * maxWidth) / w; w = maxWidth; }
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d')?.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
}

// ─── Default Empty Variant Data ───────────────────────────
const emptyColor = (name = 'Black', hex = '#000000'): ColorVariant => ({ 
  colorName: name, 
  colorHex: hex, 
  images: [],
  sizes: [
    { size: '38', stock: 5 },
    { size: '39', stock: 5 },
    { size: '40', stock: 10 },
    { size: '41', stock: 10 },
    { size: '42', stock: 15 },
    { size: '43', stock: 10 },
    { size: '44', stock: 5 }
  ]
});

export default function ProductsAdmin() {
  const { products, deletedProducts, addProduct, updateProduct, deleteProduct, restoreProduct, permanentDeleteProduct } = useProducts();
  const [searchTerm, setSearchTerm] = useState('');
  const [showTrash, setShowTrash] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [activeTab, setActiveTab] = useState<'basic' | 'variants'>('basic');

  // ─── Form State ─────────────────────────────────────────
  const [formData, setFormData] = useState<Partial<Product>>({
    brand: '', name: '', price: 0, image: '', type: 'new', isNew: true,
    isActive: true, discountPercentage: 0, cost: 0, description: '',
  });
  const [formColors, setFormColors] = useState<ColorVariant[]>([emptyColor()]);

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.brand.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // KPIs
  const totalProducts = products.length;
  const lowStockProducts = products.filter(p => p.stock <= 5).length;
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  const activeProducts = products.filter(p => p.isActive).length;

  const KPIs = [
    { label: 'Total Products', value: totalProducts, icon: Package, color: 'text-blue-400', bgColor: 'bg-blue-500/10', borderColor: 'border-blue-500/20' },
    { label: 'Low Stock', value: lowStockProducts, icon: AlertTriangle, color: 'text-red-400', bgColor: 'bg-red-500/10', borderColor: 'border-red-500/20' },
    { label: 'Total Stock', value: totalStock, icon: Package, color: 'text-primary', bgColor: 'bg-primary/10', borderColor: 'border-primary/20' },
    { label: 'Active', value: activeProducts, icon: Activity, color: 'text-green-400', bgColor: 'bg-green-500/10', borderColor: 'border-green-500/20' },
  ];

  // ─── Open Modals ────────────────────────────────────────
  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({ brand: '', name: '', price: 0, cost: 0, image: '', type: 'new', isNew: true, isActive: true, discountPercentage: 0, description: '' });
    setFormColors([emptyColor('Black', '#000000')]);
    setActiveTab('basic');
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({ ...product });
    setFormColors(
      product.colorVariants?.length > 0 
        ? JSON.parse(JSON.stringify(product.colorVariants))
        : [emptyColor('Default', '#000000')]
    );
    setActiveTab('basic');
    setIsModalOpen(true);
  };

  // ─── Color Management ───────────────────────────────────
  const addColor = () => {
    const defaultPalette = [
      { name: 'White', hex: '#ffffff' },
      { name: 'Red', hex: '#ef4444' },
      { name: 'Blue', hex: '#3b82f6' },
      { name: 'Green', hex: '#22c55e' },
      { name: 'Grey', hex: '#6b7280' },
    ];
    const nextPreset = defaultPalette[formColors.length % defaultPalette.length];
    setFormColors([...formColors, emptyColor(nextPreset.name, nextPreset.hex)]);
  };

  const removeColor = (idx: number) => {
    setFormColors(formColors.filter((_, i) => i !== idx));
  };

  const updateColor = (idx: number, field: keyof ColorVariant, value: any) => {
    const updated = [...formColors];
    (updated[idx] as any)[field] = value;
    setFormColors(updated);
  };

  // ─── Size/Stock per Color Management ────────────────────
  const addSizeToColor = (colorIdx: number, size: string) => {
    if (!size.trim()) return;
    const updated = [...formColors];
    const s = size.trim();
    if (!updated[colorIdx].sizes.find(item => item.size === s)) {
      updated[colorIdx].sizes.push({ size: s, stock: 10 });
      updated[colorIdx].sizes.sort((a, b) => {
        const numA = parseInt(a.size);
        const numB = parseInt(b.size);
        if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
        return a.size.localeCompare(b.size);
      });
      setFormColors(updated);
    }
  };

  const removeSizeFromColor = (colorIdx: number, sizeIdx: number) => {
    const updated = [...formColors];
    updated[colorIdx].sizes = updated[colorIdx].sizes.filter((_, i) => i !== sizeIdx);
    setFormColors(updated);
  };

  const updateSizeStock = (colorIdx: number, sizeIdx: number, stock: number) => {
    const updated = [...formColors];
    updated[colorIdx].sizes[sizeIdx].stock = Math.max(0, stock);
    setFormColors(updated);
  };

  // ─── Image Handling ─────────────────────────────────────
  const setSlotImage = (colorIdx: number, slotIdx: number, imageUrl: string) => {
    const updated = [...formColors];
    const images = [...updated[colorIdx].images];
    images[slotIdx] = imageUrl;
    updated[colorIdx].images = images.filter(Boolean);
    setFormColors(updated);
  };

  const removeSlotImage = (colorIdx: number, slotIdx: number) => {
    const updated = [...formColors];
    updated[colorIdx].images = updated[colorIdx].images.filter((_, i) => i !== slotIdx);
    setFormColors(updated);
  };

  // ─── Submit ─────────────────────────────────────────────
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formColors.length === 0) {
      alert("Please add at least one color variant.");
      return;
    }

    const defaultThumbnail = formColors[0]?.images?.[0] || formData.image || '';

    const product: Product = {
      ...formData,
      id: editingProduct?.id || `PROD-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      colorVariants: formColors,
      stock: getTotalStock(formColors),
      image: defaultThumbnail,
      colors: formColors.map(c => c.colorHex),
      isDeleted: editingProduct?.isDeleted ?? false,
    } as Product;

    if (editingProduct) {
      updateProduct(editingProduct.id, product);
    } else {
      addProduct(product);
    }
    setIsModalOpen(false);
  };

  const getDiscountedPrice = (price: number, discount: number) => price * (1 - discount / 100);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {KPIs.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div key={i} className="bg-white/[0.02] border border-white/10 rounded-2xl p-5 relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-[30px] group-hover:bg-primary/10 transition-colors pointer-events-none"></div>
              <div className="flex items-start justify-between mb-3 relative z-10">
                <div className={`p-2.5 rounded-xl ${kpi.bgColor} border ${kpi.borderColor}`}>
                  <Icon size={18} className={kpi.color} />
                </div>
              </div>
              <p className="text-2xl font-bold text-white mb-1">{kpi.value}</p>
              <p className="text-[11px] text-gray-500 uppercase tracking-wider">{kpi.label}</p>
            </div>
          );
        })}
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-white">Products Management</h1>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative w-full md:w-64">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 z-10" />
            <input type="text" placeholder="Search products..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-lg py-2 pl-9 pr-4 text-sm text-white focus:outline-none focus:border-primary/50" />
          </div>
          <button onClick={() => setShowTrash(!showTrash)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap border ${showTrash ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-white/5 text-gray-400 border-white/10 hover:text-white hover:bg-white/10'}`}>
            <Trash size={16} /><span className="hidden sm:inline">Trash</span>
            {deletedProducts.length > 0 && <span className="w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">{deletedProducts.length}</span>}
          </button>
          <button onClick={openAddModal} className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap">
            <Plus size={16} /> Add Product
          </button>
        </div>
      </div>

      {/* Trash View */}
      {showTrash && (
        <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4"><Trash2 size={18} className="text-red-400" /><h3 className="text-sm font-bold text-white">Trash ({deletedProducts.length})</h3></div>
          {deletedProducts.length === 0 ? <p className="text-sm text-gray-500">Trash is empty.</p> : (
            <div className="space-y-3">
              {deletedProducts.map(p => (
                <div key={p.id} className="flex items-center justify-between bg-black/30 border border-white/5 rounded-xl p-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/5 rounded-lg p-1 shrink-0">{p.image && <img src={p.image} alt={p.name} className="w-full h-full object-contain" />}</div>
                    <div><p className="text-sm text-white font-medium">{p.name}</p><p className="text-[10px] text-gray-500 uppercase">{p.brand}</p></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => restoreProduct(p.id)} className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500/10 hover:bg-green-500/20 text-green-400 border border-green-500/20 rounded-lg text-xs font-medium transition-colors"><RotateCcw size={12} /> Restore</button>
                    <button onClick={() => { if (confirm('Permanently delete?')) permanentDeleteProduct(p.id); }} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg text-xs font-medium transition-colors"><Trash2 size={12} /> Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Products Table */}
      <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[850px]">
            <thead>
              <tr className="border-b border-white/10 text-[10px] uppercase tracking-widest text-gray-500 bg-black/20">
                <th className="py-3 px-3 font-medium w-[28%]">Product</th>
                <th className="py-3 px-3 font-medium w-[10%]">Brand</th>
                <th className="py-3 px-3 font-medium w-[12%]">Price</th>
                <th className="py-3 px-3 font-medium w-[18%]">Colors & Images</th>
                <th className="py-3 px-3 font-medium w-[10%]">Stock</th>
                <th className="py-3 px-3 font-medium w-[10%]">Status</th>
                <th className="py-3 px-3 font-medium text-right w-[12%]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map(product => {
                const colorsCount = (product.colorVariants || []).length;
                const totalImages = (product.colorVariants || []).reduce((sum, c) => sum + (c.images?.length || 0), 0);
                return (
                  <tr key={product.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 bg-white/5 rounded-lg p-1 shrink-0 border border-white/10">
                          {product.image ? (
                            <img src={product.image} alt={product.name} className="w-full h-full object-contain" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-600 text-[9px]">NO IMG</div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className="font-medium text-xs text-white line-clamp-1 block">{product.name}</span>
                          {product.discountPercentage > 0 && <span className="text-[8px] font-bold px-1 py-0.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded-full">-{product.discountPercentage}%</span>}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[10px] text-gray-400 uppercase tracking-wider">{product.brand}</td>
                    <td className="py-3 px-3">
                      {product.discountPercentage > 0 ? (
                        <div className="flex flex-col">
                          <span className="text-[10px] text-gray-500 line-through">{product.price} EGP</span>
                          <span className="text-xs font-bold text-green-400">{getDiscountedPrice(product.price, product.discountPercentage).toFixed(0)} EGP</span>
                        </div>
                      ) : <span className="text-xs font-medium text-primary">{product.price} EGP</span>}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5">
                          {(product.colorVariants || []).map((cv, i) => (
                            <div 
                              key={i} 
                              className="w-4 h-4 rounded-full border border-white/30 shadow-sm" 
                              style={{ backgroundColor: cv.colorHex }} 
                              title={`${cv.colorName || cv.colorHex} (${cv.images?.length || 0} images)`} 
                            />
                          ))}
                        </div>
                        <span className="text-[9px] text-gray-500">
                          {colorsCount} color{colorsCount !== 1 ? 's' : ''} • {totalImages} image{totalImages !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-xs font-bold ${product.stock <= 5 ? 'text-red-400' : product.stock <= 15 ? 'text-yellow-400' : 'text-white'}`}>{product.stock}</span>
                        {product.stock <= 5 && <span className="text-[8px] px-1 py-0.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded-full font-bold">LOW</span>}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => updateProduct(product.id, { isActive: !product.isActive })} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-300 shrink-0 ${product.isActive ? 'bg-green-500' : 'bg-gray-600'}`}>
                          <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform duration-300 shadow-md ${product.isActive ? 'translate-x-[18px]' : 'translate-x-[3px]'}`} />
                        </button>
                        <span className={`text-[9px] font-medium uppercase ${product.isActive ? 'text-green-400' : 'text-gray-500'}`}>{product.isActive ? 'Active' : 'Off'}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button onClick={() => openEditModal(product)} className="inline-flex items-center justify-center w-7 h-7 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors border border-white/10" title="Edit Product"><Edit size={12} /></button>
                        <button onClick={() => deleteProduct(product.id)} className="inline-flex items-center justify-center w-7 h-7 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors border border-red-500/20" title="Move to trash"><Trash2 size={12} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredProducts.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-gray-500 text-sm">No products found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* ═══ Add/Edit Modal (PORTALED TO DOCUMENT.BODY) ═══ */}
      {isModalOpen && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 md:p-10 overflow-hidden">
          <div className="bg-[#121212] border border-white/20 rounded-3xl w-full max-w-4xl max-h-[90vh] h-[90vh] flex flex-col shadow-[0_30px_90px_rgba(0,0,0,0.95)] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            {/* Modal Header (Fixed at top) */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-black/60 shrink-0">
              <div>
                <h2 className="text-xl font-bold text-white tracking-wide">{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
                <p className="text-xs text-gray-400 mt-0.5">Manage product info, colors, 4 images per color, and sizes stock.</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="text-gray-400 hover:text-white p-2 rounded-xl hover:bg-white/10 transition-colors"
                title="Close"
              >
                <X size={22} />
              </button>
            </div>

            {/* Tab Navigation (Fixed below header) */}
            <div className="flex border-b border-white/10 bg-black/30 px-6 shrink-0">
              {([
                ['basic', '1. Basic Info & Pricing', Package], 
                ['variants', '2. Colors, 4 Images & Sizes Stock', Palette]
              ] as const).map(([key, label, Icon]) => (
                <button 
                  key={key} 
                  type="button"
                  onClick={() => setActiveTab(key as any)} 
                  className={`flex items-center gap-2 px-6 py-3.5 text-xs font-semibold tracking-wide transition-all border-b-2 ${activeTab === key ? 'text-primary border-primary bg-primary/10' : 'text-gray-400 border-transparent hover:text-white hover:bg-white/[0.02]'}`}
                >
                  <Icon size={16} />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* Tab Content & Footer in Form */}
            <form onSubmit={handleSubmit} className="flex-1 min-h-0 flex flex-col overflow-hidden">
              
              {/* Scrollable body */}
              <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">

                {/* ── TAB: Basic Info ── */}
                {activeTab === 'basic' && (
                  <div className="space-y-5 max-w-3xl mx-auto">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs text-gray-300 uppercase tracking-widest font-semibold">Brand</label>
                        <input required type="text" value={formData.brand} onChange={e => setFormData({ ...formData, brand: e.target.value })} placeholder="e.g. Nike, Jordan" className="w-full bg-black/50 border border-white/15 rounded-xl p-3 text-sm text-white focus:border-primary outline-none transition-colors" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs text-gray-300 uppercase tracking-widest font-semibold">Price (EGP)</label>
                        <input required type="number" min="0" value={formData.price} onChange={e => setFormData({ ...formData, price: Number(e.target.value) })} placeholder="e.g. 1400" className="w-full bg-black/50 border border-white/15 rounded-xl p-3 text-sm text-white focus:border-primary outline-none transition-colors" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs text-gray-300 uppercase tracking-widest font-semibold">Cost (EGP)</label>
                        <input type="number" min="0" value={formData.cost || 0} onChange={e => setFormData({ ...formData, cost: Number(e.target.value) })} placeholder="e.g. 700" className="w-full bg-black/50 border border-white/15 rounded-xl p-3 text-sm text-white focus:border-primary outline-none transition-colors" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs text-gray-300 uppercase tracking-widest font-semibold">Product Name</label>
                      <input required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Air Jordan 4 Retro Cave Purple" className="w-full bg-black/50 border border-white/15 rounded-xl p-3 text-sm text-white focus:border-primary outline-none transition-colors" />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs text-gray-300 uppercase tracking-widest font-semibold">Description</label>
                      <textarea value={formData.description || ''} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="Detailed product description..." rows={4} className="w-full bg-black/50 border border-white/15 rounded-xl p-3 text-sm text-white focus:border-primary outline-none resize-none transition-colors" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs text-gray-300 uppercase tracking-widest font-semibold">Discount % (Optional)</label>
                        <input type="number" min="0" max="99" value={formData.discountPercentage} onChange={e => setFormData({ ...formData, discountPercentage: Number(e.target.value) })} className="w-full bg-black/50 border border-white/15 rounded-xl p-3 text-sm text-white focus:border-primary outline-none transition-colors" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs text-gray-300 uppercase tracking-widest font-semibold">Section Tag</label>
                        <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value as 'new' | 'best' })} className="w-full bg-black/50 border border-white/15 rounded-xl p-3 text-sm text-white focus:border-primary outline-none transition-colors">
                          <option value="new">New Arrival</option>
                          <option value="best">Best Seller</option>
                        </select>
                      </div>
                    </div>

                    {(formData.discountPercentage || 0) > 0 && (formData.price || 0) > 0 && (
                      <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex items-center justify-between">
                        <span className="text-xs text-red-400 font-medium">Sale Preview:</span>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-gray-500 line-through">{formData.price} EGP</span>
                          <span className="text-base font-bold text-green-400">{getDiscountedPrice(formData.price || 0, formData.discountPercentage || 0).toFixed(0)} EGP</span>
                        </div>
                      </div>
                    )}

                    <div className="flex gap-8 pt-2">
                      <label className="flex items-center gap-2.5 cursor-pointer">
                        <input type="checkbox" checked={formData.isNew} onChange={e => setFormData({ ...formData, isNew: e.target.checked })} className="w-4 h-4 accent-primary" />
                        <span className="text-sm text-gray-200">Show "NEW" Badge</span>
                      </label>
                      <label className="flex items-center gap-2.5 cursor-pointer">
                        <input type="checkbox" checked={formData.isActive} onChange={e => setFormData({ ...formData, isActive: e.target.checked })} className="w-4 h-4 accent-green-500" />
                        <span className="text-sm text-gray-200">Active (Visible in Store)</span>
                      </label>
                    </div>

                    <div className="pt-4 flex justify-end">
                      <button 
                        type="button" 
                        onClick={() => setActiveTab('variants')} 
                        className="px-6 py-3 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/40 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors"
                      >
                        Next: Manage Colors, 4 Images & Sizes →
                      </button>
                    </div>
                  </div>
                )}

                {/* ── TAB: Colors, 4 Images per Color & Sizes Stock ── */}
                {activeTab === 'variants' && (
                  <div className="space-y-6 max-w-3xl mx-auto">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-primary/5 border border-primary/20 rounded-2xl p-4">
                      <div>
                        <h3 className="text-sm font-bold text-white">Color Variants ({formColors.length})</h3>
                        <p className="text-xs text-gray-400">For each color, you can upload 4 images and set stock for each size.</p>
                      </div>
                      <button 
                        type="button" 
                        onClick={addColor} 
                        className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-xl text-xs font-bold transition-all shadow-[0_0_15px_rgba(171,85,247,0.3)] shrink-0"
                      >
                        <Plus size={14} /> Add Color Variant
                      </button>
                    </div>

                    <div className="space-y-6">
                      {formColors.map((color, ci) => (
                        <ColorVariantEditor
                          key={ci}
                          color={color}
                          onUpdate={(field, value) => updateColor(ci, field, value)}
                          onRemove={() => removeColor(ci)}
                          onSetSlotImage={(slotIdx, url) => setSlotImage(ci, slotIdx, url)}
                          onRemoveSlotImage={(slotIdx) => removeSlotImage(ci, slotIdx)}
                          onAddSize={(size) => addSizeToColor(ci, size)}
                          onRemoveSize={(sizeIdx) => removeSizeFromColor(ci, sizeIdx)}
                          onUpdateSizeStock={(sizeIdx, stock) => updateSizeStock(ci, sizeIdx, stock)}
                          canRemove={formColors.length > 1}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Fixed Footer with Save & Cancel Buttons */}
              <div className="px-6 py-4 bg-[#0a0a0a] border-t border-white/10 shrink-0 flex items-center justify-end gap-3 z-30">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)} 
                  className="px-6 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl text-sm font-medium transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-8 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-bold tracking-wider uppercase transition-all shadow-[0_0_20px_rgba(171,85,247,0.35)]"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Color Variant Editor Sub-Component with 4 Images per Color
// ═══════════════════════════════════════════════════════════
interface ColorVariantEditorProps {
  color: ColorVariant;
  onUpdate: (field: keyof ColorVariant, value: any) => void;
  onRemove: () => void;
  onSetSlotImage: (slotIdx: number, url: string) => void;
  onRemoveSlotImage: (slotIdx: number) => void;
  onAddSize: (size: string) => void;
  onRemoveSize: (sizeIdx: number) => void;
  onUpdateSizeStock: (sizeIdx: number, stock: number) => void;
  canRemove: boolean;
}

function ColorVariantEditor({ 
  color, 
  onUpdate, 
  onRemove, 
  onSetSlotImage, 
  onRemoveSlotImage, 
  onAddSize, 
  onRemoveSize, 
  onUpdateSizeStock, 
  canRemove 
}: ColorVariantEditorProps) {
  const [customSize, setCustomSize] = useState('');
  const [activeUrlSlot, setActiveUrlSlot] = useState<number | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const totalStockForColor = color.sizes.reduce((sum, s) => sum + s.stock, 0);

  const handleFileUpload = async (slotIdx: number, file: File) => {
    try {
      const base64 = await compressAndConvert(file);
      onSetSlotImage(slotIdx, base64);
    } catch {
      alert("Failed to process uploaded image.");
    }
  };

  const handleUrlSubmit = (slotIdx: number) => {
    if (urlInput.trim()) {
      onSetSlotImage(slotIdx, urlInput.trim());
      setUrlInput('');
      setActiveUrlSlot(null);
    }
  };

  const slotLabels = ['Main View', 'Side Angle', 'Top View', 'Detail / Back'];
  const commonSizes = ['38', '39', '40', '41', '42', '43', '44', '45', 'S', 'M', 'L', 'XL'];

  return (
    <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-5 space-y-5 shadow-xl relative overflow-hidden">
      {/* Background glow according to color */}
      <div 
        className="absolute top-0 right-0 w-48 h-48 opacity-15 blur-3xl pointer-events-none rounded-full" 
        style={{ backgroundColor: color.colorHex }} 
      />

      {/* ── 1. Color Variant Header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-white/10 relative z-10">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center">
            <input 
              type="color" 
              value={color.colorHex} 
              onChange={e => onUpdate('colorHex', e.target.value)} 
              className="w-9 h-9 rounded-xl cursor-pointer border border-white/20 bg-transparent [&::-webkit-color-swatch]:rounded-lg [&::-webkit-color-swatch-wrapper]:p-0" 
              title="Pick Color"
            />
          </div>
          <div className="flex items-center gap-2">
            <input 
              type="text" 
              required 
              value={color.colorName} 
              onChange={e => onUpdate('colorName', e.target.value)} 
              placeholder="Color Name (e.g. Black)" 
              className="bg-black/50 border border-white/15 rounded-xl px-3 py-1.5 text-sm font-semibold text-white focus:border-primary outline-none w-48" 
            />
            <span className="text-[10px] text-gray-400 font-mono">{color.colorHex}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-white/5 border border-white/10 rounded-xl px-3 py-1 text-xs text-gray-300">
            Total Stock: <span className="text-white font-bold">{totalStockForColor}</span>
          </div>
          {canRemove && (
            <button 
              type="button" 
              onClick={onRemove} 
              className="flex items-center gap-1 text-red-400 hover:text-red-300 transition-colors px-2.5 py-1 bg-red-500/10 hover:bg-red-500/20 rounded-xl border border-red-500/20 text-xs font-medium"
            >
              <Trash2 size={13} />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      {/* ── 2. Images Section: 4 Slots per Color ── */}
      <div className="space-y-2.5 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Palette size={15} className="text-primary" />
            <h4 className="text-xs uppercase tracking-wider font-bold text-gray-200">
              Color Images ({color.images.length}/4)
            </h4>
          </div>
          <span className="text-[10px] text-gray-400">4 image angles for this color</span>
        </div>

        {/* 4 Dedicated Slots Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[0, 1, 2, 3].map((slotIdx) => {
            const currentImg = color.images[slotIdx];
            return (
              <div 
                key={slotIdx} 
                className="bg-black/40 border border-white/10 rounded-xl p-2.5 flex flex-col items-center justify-between relative group hover:border-white/20 transition-all min-h-[160px]"
              >
                {/* Slot Label Badge */}
                <div className="w-full flex items-center justify-between text-[10px] text-gray-400 mb-1.5">
                  <span className="font-semibold text-primary">#{slotIdx + 1} {slotLabels[slotIdx]}</span>
                  {slotIdx === 0 && <span className="px-1 py-0.1 bg-primary/20 text-primary rounded font-bold text-[9px]">Main</span>}
                </div>

                {currentImg ? (
                  <div className="relative w-full h-24 bg-white/[0.02] rounded-lg overflow-hidden flex items-center justify-center p-1.5 border border-white/5">
                    <img src={currentImg} alt={`Slot ${slotIdx + 1}`} className="w-full h-full object-contain" />
                    {/* Action Overlay */}
                    <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-1">
                      <button
                        type="button"
                        onClick={() => fileInputRefs.current[slotIdx]?.click()}
                        className="p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs"
                        title="Replace File"
                      >
                        <Upload size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveSlotImage(slotIdx)}
                        className="p-1.5 bg-red-500/20 hover:bg-red-500/40 text-red-400 rounded-lg text-xs"
                        title="Remove Image"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="w-full flex-1 border border-dashed border-white/10 rounded-lg flex flex-col items-center justify-center p-2 gap-1.5 text-center hover:border-primary/40 transition-colors">
                    <ImagePlus size={18} className="text-gray-500" />
                    <p className="text-[10px] text-gray-400">Add {slotLabels[slotIdx]}</p>
                    
                    <div className="flex items-center gap-1 mt-1">
                      <button
                        type="button"
                        onClick={() => fileInputRefs.current[slotIdx]?.click()}
                        className="flex items-center gap-1 px-2 py-0.5 bg-white/10 hover:bg-white/20 text-white rounded text-[9px] font-medium transition-colors"
                      >
                        <Upload size={10} /> Upload
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveUrlSlot(activeUrlSlot === slotIdx ? null : slotIdx);
                          setUrlInput('');
                        }}
                        className="flex items-center gap-1 px-2 py-0.5 bg-primary/20 hover:bg-primary/30 text-primary rounded text-[9px] font-medium transition-colors"
                      >
                        <LinkIcon size={10} /> URL
                      </button>
                    </div>
                  </div>
                )}

                {/* Hidden File Input */}
                <input 
                  type="file" 
                  accept="image/*" 
                  ref={el => { fileInputRefs.current[slotIdx] = el; }}
                  className="hidden" 
                  onChange={e => {
                    if (e.target.files?.[0]) {
                      handleFileUpload(slotIdx, e.target.files[0]);
                      e.target.value = '';
                    }
                  }} 
                />

                {/* URL Input Dropdown if active */}
                {activeUrlSlot === slotIdx && (
                  <div className="absolute inset-x-2 bottom-2 z-20 bg-[#161616] border border-primary/40 p-2 rounded-xl shadow-2xl animate-in zoom-in-95">
                    <div className="flex gap-1">
                      <input 
                        type="url" 
                        value={urlInput} 
                        onChange={e => setUrlInput(e.target.value)} 
                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleUrlSubmit(slotIdx); } }}
                        placeholder="Image URL..." 
                        className="flex-1 bg-black/60 border border-white/10 rounded-lg px-2 py-1 text-[10px] text-white focus:border-primary outline-none" 
                        autoFocus
                      />
                      <button 
                        type="button" 
                        onClick={() => handleUrlSubmit(slotIdx)} 
                        className="px-2 py-1 bg-primary text-white rounded-lg text-[9px] font-bold"
                      >
                        Set
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setActiveUrlSlot(null)} 
                        className="px-1.5 py-1 text-gray-400 hover:text-white"
                      >
                        <X size={11} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── 3. Sizes & Stock Section per Color ── */}
      <div className="space-y-3 relative z-10 pt-3 border-t border-white/10">
        <div className="flex items-center justify-between">
          <h4 className="text-xs uppercase tracking-wider font-bold text-gray-200">
            Available Sizes & Stock for this color ({color.sizes.length} sizes)
          </h4>
          <span className="text-[10px] text-gray-400">Stock per size</span>
        </div>

        {/* Existing Sizes Stock Matrix */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
          {color.sizes.map((s, si) => (
            <div key={si} className="bg-black/50 border border-white/10 rounded-xl p-2 flex flex-col items-center gap-1 group hover:border-white/20 transition-colors">
              <div className="w-full flex items-center justify-between">
                <span className="text-xs font-bold text-white">Size {s.size}</span>
                <button 
                  type="button" 
                  onClick={() => onRemoveSize(si)} 
                  className="text-gray-500 hover:text-red-400 transition-colors"
                  title="Remove size"
                >
                  <X size={12} />
                </button>
              </div>

              <div className="w-full flex items-center justify-between gap-1 bg-white/5 rounded-lg px-2 py-0.5 border border-white/5">
                <span className="text-[9px] text-gray-400">Stock:</span>
                <input 
                  type="number" 
                  min="0"
                  value={s.stock} 
                  onChange={(e) => onUpdateSizeStock(si, Number(e.target.value))} 
                  className="w-10 bg-transparent text-center font-bold text-xs text-white outline-none focus:text-primary" 
                />
              </div>
            </div>
          ))}
        </div>

        {/* Quick Add Common Sizes + Custom Size */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[10px] text-gray-400 uppercase tracking-wider">Quick Add:</span>
          {commonSizes.map(s => {
            const isAdded = color.sizes.some(item => item.size === s);
            return (
              <button
                key={s}
                type="button"
                onClick={() => onAddSize(s)}
                disabled={isAdded}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold transition-all ${
                  isAdded 
                    ? 'bg-green-500/15 text-green-400 border border-green-500/30 cursor-default' 
                    : 'bg-white/5 hover:bg-primary/20 hover:text-primary text-gray-300 border border-white/10'
                }`}
              >
                {s} {isAdded && '✓'}
              </button>
            );
          })}

          {/* Custom Size Input */}
          <div className="flex items-center gap-1 ml-auto">
            <input 
              type="text" 
              value={customSize} 
              onChange={e => setCustomSize(e.target.value)} 
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (customSize) { onAddSize(customSize); setCustomSize(''); } } }}
              placeholder="Custom..." 
              className="bg-black/40 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white outline-none focus:border-primary/50 w-24" 
            />
            <button 
              type="button" 
              onClick={() => { if (customSize) { onAddSize(customSize); setCustomSize(''); } }}
              className="px-2.5 py-1 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-medium"
            >
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
