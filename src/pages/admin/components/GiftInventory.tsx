import { useState } from 'react';
import { useProducts } from '../../../context/ProductsContext';
import { Plus, Trash2, Edit2, Upload, Gift } from 'lucide-react';

export default function GiftInventory() {
  const { products, addProduct, updateProduct, deleteProduct } = useProducts();
  const giftProducts = products.filter(p => p.isGift);

  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    image: '',
    stock: 100,
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_SIZE = 800;
          let width = img.width;
          let height = img.height;
          if (width > height && width > MAX_SIZE) {
            height = (height * MAX_SIZE) / width;
            width = MAX_SIZE;
          } else if (height > MAX_SIZE) {
            width = (width * MAX_SIZE) / height;
            height = MAX_SIZE;
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', 0.7);
          setFormData(prev => ({ ...prev, image: compressed }));
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const startEdit = (product: any) => {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      image: product.image,
      stock: product.stock,
    });
    setIsCreating(true);
  };

  const resetForm = () => {
    setIsCreating(false);
    setEditingId(null);
    setFormData({ name: '', image: '', stock: 100 });
  };

  const handleSave = () => {
    if (!formData.name || !formData.image) {
      return alert("Name and Image are required!");
    }

    if (editingId) {
      updateProduct(editingId, {
        name: formData.name,
        image: formData.image,
        stock: formData.stock,
      });
    } else {
      addProduct({
        id: Date.now().toString() + "_gift_inv",
        name: formData.name,
        brand: 'SEMO Gift',
        price: 0,
        stock: formData.stock,
        image: formData.image,
        type: 'new',
        isActive: true,
        isDeleted: false,
        discountPercentage: 0,
        isGift: true,
        colorVariants: [],
        colors: []
      });
    }
    resetForm();
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this gift from inventory?')) {
      deleteProduct(id);
    }
  };

  if (isCreating) {
    return (
      <div className="bg-[#111] border border-white/10 rounded-3xl p-6 md:p-8 animate-in fade-in">
        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <Gift className="text-primary" /> {editingId ? 'Edit Gift' : 'Create New Gift'}
        </h3>
        
        <div className="space-y-6 max-w-xl">
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">Gift Name</label>
            <input 
              type="text" 
              value={formData.name} 
              onChange={e => setFormData({...formData, name: e.target.value})}
              className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary/50"
              placeholder="e.g. SEMO Cap"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">Stock</label>
            <input 
              type="number" min="0"
              value={formData.stock} 
              onChange={e => setFormData({...formData, stock: Number(e.target.value)})}
              className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary/50"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">Gift Image</label>
            <div className="flex gap-2">
              <input 
                type="text" 
                value={formData.image} 
                onChange={e => setFormData({...formData, image: e.target.value})}
                className="flex-1 bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary/50"
                placeholder="Image URL..."
              />
              <label className="flex items-center justify-center bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-4 cursor-pointer text-gray-300">
                <Upload size={16} />
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
            </div>
            {formData.image && (
              <div className="mt-4 w-40 h-40 bg-black/50 border border-white/10 rounded-xl overflow-hidden flex items-center justify-center p-2">
                <img src={formData.image} alt="Preview" className="w-full h-full object-contain" />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button onClick={resetForm} className="px-6 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-white bg-white/5 hover:bg-white/10">Cancel</button>
            <button onClick={handleSave} className="px-6 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-bold shadow-lg">Save Gift</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-bold text-white mb-1">Gift Inventory</h3>
          <p className="text-sm text-gray-400">Manage all available gifts that you can use in promotional offers.</p>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-primary/30"
        >
          <Plus size={16} /> Add New Gift
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {giftProducts.map(product => (
          <div key={product.id} className="bg-[#111] border border-white/10 rounded-2xl overflow-hidden relative group">
            <div className="aspect-square bg-black p-4 relative">
              <img src={product.image} className="w-full h-full object-contain" alt={product.name} />
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => startEdit(product)} className="text-white hover:text-primary p-2 bg-black/60 rounded-lg backdrop-blur-md"><Edit2 size={14} /></button>
                <button onClick={() => handleDelete(product.id)} className="text-white hover:text-red-400 p-2 bg-black/60 rounded-lg backdrop-blur-md"><Trash2 size={14} /></button>
              </div>
            </div>
            <div className="p-4 border-t border-white/10">
              <h4 className="font-bold text-white text-sm line-clamp-1">{product.name}</h4>
              <p className="text-xs text-gray-400 mt-1">{product.stock} in stock</p>
            </div>
          </div>
        ))}
        {giftProducts.length === 0 && (
          <div className="col-span-full py-12 text-center bg-[#111] rounded-3xl border border-dashed border-white/10">
            <Gift className="mx-auto text-primary/40 mb-3" size={32} />
            <h4 className="text-white font-bold mb-1">No Gifts in Inventory</h4>
            <p className="text-gray-400 text-sm">Add some gifts so you can select them in your offers.</p>
          </div>
        )}
      </div>
    </div>
  );
}
