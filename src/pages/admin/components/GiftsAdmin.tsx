import { useState } from 'react';
import { useOffers, type OfferRule } from '../../../context/OffersContext';
import { useProducts } from '../../../context/ProductsContext';
import { Plus, Trash2, Gift, Edit2, Upload, ShoppingCart, Package, List } from 'lucide-react';
import GiftInventory from './GiftInventory';

export default function GiftsAdmin() {
  const [activeTab, setActiveTab] = useState<'offers' | 'inventory'>('offers');
  
  const { offers, addOffer, updateOffer, deleteOffer } = useOffers();
  const { products } = useProducts();

  const storeProducts = products.filter(p => !p.isGift);
  const giftProducts = products.filter(p => p.isGift);

  const [isCreating, setIsCreating] = useState(false);
  const [editingOfferId, setEditingOfferId] = useState<string | null>(null);

  // Unified Form State
  const [rewardType, setRewardType] = useState<'custom_gift' | 'from_cart'>('custom_gift');
  const [formData, setFormData] = useState({
    // Display
    bannerTitle: '',
    bannerSubtitle: '',
    bannerImage: '',
    isActive: true,
    // Condition
    buyQuantity: 3,
    conditionBrand: 'all',
    getQuantity: 1,
    // Gift Specific (if rewardType === 'custom_gift')
    selectedGiftIds: [] as string[],
  });

  const uniqueBrands = Array.from(new Set(storeProducts.map(p => p.brand).filter(Boolean)));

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
          setFormData(prev => ({ ...prev, bannerImage: compressed }));
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const resetForm = () => {
    setIsCreating(false);
    setEditingOfferId(null);
    setRewardType('custom_gift');
    setFormData({
      bannerTitle: '', bannerSubtitle: '', bannerImage: '', isActive: true,
      buyQuantity: 3, conditionBrand: 'all', getQuantity: 1,
      selectedGiftIds: [],
    });
  };

  const startEdit = (offer: OfferRule) => {
    let type: 'custom_gift' | 'from_cart' = 'from_cart';
    let gIds: string[] = [];

    if (offer.rewardProductId !== 'same_as_cart') {
      type = 'custom_gift';
      gIds = offer.rewardProductId ? offer.rewardProductId.split(',').filter(Boolean) : [];
    }

    setRewardType(type);
    setEditingOfferId(offer.id);
    setFormData({
      bannerTitle: offer.bannerTitle,
      bannerSubtitle: offer.bannerSubtitle,
      bannerImage: offer.bannerImage || '',
      isActive: offer.isActive,
      buyQuantity: offer.buyQuantity,
      conditionBrand: offer.conditionBrand,
      getQuantity: offer.getQuantity,
      selectedGiftIds: gIds,
    });
    setIsCreating(true);
  };

  const handleSave = () => {
    if (!formData.bannerTitle || !formData.bannerImage) {
      return alert("Banner Title and Image are required!");
    }
    
    let finalRewardProductId = 'same_as_cart';

    if (rewardType === 'custom_gift') {
      if (formData.selectedGiftIds.length === 0) {
        return alert("Please select at least one gift from the inventory!");
      }
      finalRewardProductId = formData.selectedGiftIds.join(',');
    }

    const offerData: OfferRule = {
      id: editingOfferId || (Date.now().toString() + "_offer"),
      title: formData.bannerTitle,
      description: formData.bannerSubtitle,
      bannerTitle: formData.bannerTitle,
      bannerSubtitle: formData.bannerSubtitle,
      bannerImage: formData.bannerImage,
      isActive: formData.isActive,
      buyQuantity: formData.buyQuantity,
      conditionBrand: formData.conditionBrand,
      getQuantity: formData.getQuantity,
      rewardProductId: finalRewardProductId
    };

    if (editingOfferId) {
      updateOffer(editingOfferId, offerData);
    } else {
      addOffer(offerData);
    }
    
    resetForm();
  };

  const handleDelete = (offer: OfferRule) => {
    if (confirm('Are you sure you want to delete this offer?')) {
      deleteOffer(offer.id);
    }
  };

  const toggleGiftSelection = (id: string) => {
    setFormData(prev => {
      const isSelected = prev.selectedGiftIds.includes(id);
      if (isSelected) {
        return { ...prev, selectedGiftIds: prev.selectedGiftIds.filter(gId => gId !== id) };
      } else {
        return { ...prev, selectedGiftIds: [...prev.selectedGiftIds, id] };
      }
    });
  };

  const handleSelectAll = (type: 'store' | 'gifts') => {
    setFormData(prev => {
      const itemsToSelect = type === 'store' ? storeProducts : giftProducts;
      const ids = itemsToSelect.map(p => p.id);
      const allSelected = ids.every(id => prev.selectedGiftIds.includes(id));
      
      if (allSelected) {
        return {
          ...prev,
          selectedGiftIds: prev.selectedGiftIds.filter(id => !ids.includes(id))
        };
      } else {
        const newSelected = [...prev.selectedGiftIds];
        ids.forEach(id => {
          if (!newSelected.includes(id)) newSelected.push(id);
        });
        return {
          ...prev,
          selectedGiftIds: newSelected
        };
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex border-b border-white/10 mb-6">
        <button
          onClick={() => setActiveTab('offers')}
          className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${
            activeTab === 'offers' ? 'border-primary text-primary' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2">
            <List size={18} /> Promotional Offers
          </div>
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${
            activeTab === 'inventory' ? 'border-primary text-primary' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2">
            <Gift size={18} /> Gift Inventory
          </div>
        </button>
      </div>

      {activeTab === 'inventory' ? (
        <GiftInventory />
      ) : (
        <div className="space-y-6 animate-in fade-in">
          {/* Header */}
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">Promotional Offers</h2>
              <p className="text-sm text-gray-400">Create promotional offers that appear on your homepage.</p>
            </div>
            {!isCreating && (
              <button 
                onClick={() => { resetForm(); setIsCreating(true); }}
                className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-[0_0_15px_rgba(171,85,247,0.3)] hover:scale-105"
              >
                <Plus size={16} />
                Create New Offer
              </button>
            )}
          </div>

          {/* Content */}
          {isCreating ? (
            <div className="bg-[#111] border border-white/10 rounded-3xl p-6 md:p-8 animate-in fade-in">
              <h3 className="text-xl font-bold text-white mb-8 flex items-center gap-2">
                <List className="text-primary" /> {editingOfferId ? 'Edit Special Offer' : 'Create Special Offer'}
              </h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* Display & Image */}
                <div className="space-y-6">
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider border-b border-white/5 pb-2">1. Display Details (Homepage)</h4>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1.5">Offer Title</label>
                      <input 
                        type="text" 
                        value={formData.bannerTitle} 
                        onChange={e => setFormData({...formData, bannerTitle: e.target.value})}
                        className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary/50 transition-colors"
                        placeholder="e.g. SPECIAL SUMMER OFFER"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1.5">Offer Subtitle</label>
                      <input 
                        type="text" 
                        value={formData.bannerSubtitle} 
                        onChange={e => setFormData({...formData, bannerSubtitle: e.target.value})}
                        className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary/50 transition-colors"
                        placeholder="e.g. Buy 3 Sneakers, get a free cap!"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1.5">Offer Banner Image</label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          value={formData.bannerImage} 
                          onChange={e => setFormData({...formData, bannerImage: e.target.value})}
                          className="flex-1 bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary/50 transition-colors"
                          placeholder="Paste image URL here..."
                        />
                        <label className="flex items-center justify-center bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-4 cursor-pointer transition-colors text-gray-300">
                          <Upload size={16} />
                          <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                        </label>
                      </div>
                      {formData.bannerImage && (
                        <div className="mt-4 w-full h-40 bg-black/50 border border-white/10 rounded-xl overflow-hidden flex items-center justify-center p-2">
                          <img src={formData.bannerImage} alt="Preview" className="w-full h-full object-contain" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Rules & Reward */}
                <div className="space-y-6">
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider border-b border-white/5 pb-2">2. Rule & Reward</h4>
                  
                  <div className="space-y-6">
                    {/* Condition */}
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                      <h5 className="text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider">Condition (What they must do)</h5>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-white w-12">BUY</span>
                        <input 
                          type="number" min="1" 
                          value={formData.buyQuantity} 
                          onChange={e => setFormData({...formData, buyQuantity: Number(e.target.value)})}
                          className="w-20 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-center text-white focus:border-primary/50 outline-none"
                        />
                        <span className="text-sm text-gray-400">items of</span>
                        <select
                          value={formData.conditionBrand}
                          onChange={e => setFormData({...formData, conditionBrand: e.target.value})}
                          className="flex-1 min-w-0 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-primary/50"
                        >
                          <option value="all">Any Product</option>
                          {uniqueBrands.map(brand => (
                            <option key={brand} value={brand}>{brand}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    
                    {/* Reward Type Selection */}
                    <div className="flex gap-2 p-1 bg-black/50 border border-white/10 rounded-xl">
                      <button
                        onClick={() => setRewardType('custom_gift')}
                        className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                          rewardType === 'custom_gift' ? 'bg-primary text-white shadow-lg' : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        <Package size={16} /> Choose Gifts
                      </button>
                      <button
                        onClick={() => setRewardType('from_cart')}
                        className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                          rewardType === 'from_cart' ? 'bg-primary text-white shadow-lg' : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        <ShoppingCart size={16} /> Free Item From Cart
                      </button>
                    </div>

                    {/* Reward Configuration */}
                    <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5">
                      <h5 className="text-xs font-bold text-primary mb-3 uppercase tracking-wider">Reward (What they get)</h5>
                      <div className="flex items-center gap-3 mb-4">
                        <span className="text-sm font-medium text-primary w-12">GET</span>
                        <input 
                          type="number" min="1" 
                          value={formData.getQuantity} 
                          onChange={e => setFormData({...formData, getQuantity: Number(e.target.value)})}
                          className="w-20 bg-black/50 border border-primary/30 rounded-lg px-3 py-2 text-sm text-center text-white font-bold focus:border-primary outline-none"
                        />
                        <span className="text-sm text-gray-300 font-medium">Free</span>
                      </div>

                      {rewardType === 'custom_gift' ? (
                        <div className="mt-4 pt-4 border-t border-primary/20">
                          <label className="block text-xs font-medium text-gray-400 mb-3">Select which gifts they can choose from:</label>
                          {products.length === 0 ? (
                            <div className="text-sm text-yellow-500 bg-yellow-500/10 p-3 rounded-lg border border-yellow-500/20">
                              You don't have any products or gifts to select. Add some first.
                            </div>
                          ) : (
                            <div className="space-y-4 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
                              {/* Dedicated Gifts */}
                              {giftProducts.length > 0 && (
                                <div>
                                  <div className="flex items-center justify-between sticky top-0 bg-[#111] py-1 z-10 mb-2">
                                    <h6 className="text-xs font-bold text-white/70 uppercase tracking-wider">Gift Inventory</h6>
                                    <button 
                                      onClick={() => handleSelectAll('gifts')}
                                      className="text-xs text-primary hover:text-primary/80 font-medium"
                                    >
                                      Select All
                                    </button>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {giftProducts.map(gift => {
                                      const isSelected = formData.selectedGiftIds.includes(gift.id);
                                      return (
                                        <div 
                                          key={gift.id}
                                          onClick={() => toggleGiftSelection(gift.id)}
                                          className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                                            isSelected ? 'border-primary bg-primary/10' : 'border-white/5 bg-black/30 hover:border-white/20'
                                          }`}
                                        >
                                          <div className="w-10 h-10 bg-black rounded-lg overflow-hidden flex-shrink-0">
                                            <img src={gift.image} alt={gift.name} className="w-full h-full object-contain" />
                                          </div>
                                          <div className="flex-1 min-w-0">
                                            <h4 className="text-sm font-medium text-white truncate">{gift.name}</h4>
                                            <p className="text-xs text-gray-500">{gift.stock} left</p>
                                          </div>
                                          <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                                            isSelected ? 'border-primary bg-primary text-white' : 'border-gray-600'
                                          }`}>
                                            {isSelected && <span className="text-xs font-bold">✓</span>}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                              
                              {/* Store Products */}
                              {storeProducts.length > 0 && (
                                <div>
                                  <div className="flex items-center justify-between sticky top-0 bg-[#111] py-1 z-10 mb-2 mt-2">
                                    <h6 className="text-xs font-bold text-white/70 uppercase tracking-wider">Store Products</h6>
                                    <button 
                                      onClick={() => handleSelectAll('store')}
                                      className="text-xs text-primary hover:text-primary/80 font-medium"
                                    >
                                      Select All
                                    </button>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {storeProducts.map(product => {
                                      const isSelected = formData.selectedGiftIds.includes(product.id);
                                      return (
                                        <div 
                                          key={product.id}
                                          onClick={() => toggleGiftSelection(product.id)}
                                          className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                                            isSelected ? 'border-primary bg-primary/10' : 'border-white/5 bg-black/30 hover:border-white/20'
                                          }`}
                                        >
                                          <div className="w-10 h-10 bg-black rounded-lg overflow-hidden flex-shrink-0">
                                            <img src={product.image} alt={product.name} className="w-full h-full object-contain" />
                                          </div>
                                          <div className="flex-1 min-w-0">
                                            <h4 className="text-sm font-medium text-white truncate">{product.name}</h4>
                                            <p className="text-xs text-gray-500">${product.price}</p>
                                          </div>
                                          <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                                            isSelected ? 'border-primary bg-primary text-white' : 'border-gray-600'
                                          }`}>
                                            {isSelected && <span className="text-xs font-bold">✓</span>}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="mt-4 pt-4 border-t border-primary/20 text-sm text-gray-300">
                          The cheapest eligible item already in their cart will be discounted 100%.
                        </div>
                      )}
                    </div>

                    <div className="flex justify-end gap-3 pt-6 border-t border-white/5">
                      <button onClick={resetForm} className="px-6 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10">Cancel</button>
                      <button onClick={handleSave} className="px-8 py-3 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-bold transition-all shadow-[0_0_15px_rgba(171,85,247,0.4)]">
                        {editingOfferId ? 'Update Offer' : 'Save Offer & Publish'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {offers.map(offer => {
                const isCustomGift = offer.rewardProductId !== 'same_as_cart';
                const selectedIds = isCustomGift ? offer.rewardProductId?.split(',').filter(Boolean) : [];
                
                return (
                  <div key={offer.id} className={`bg-[#111] border ${offer.isActive ? 'border-primary/50 shadow-[0_0_20px_rgba(171,85,247,0.1)]' : 'border-white/10'} rounded-3xl overflow-hidden relative group transition-all flex flex-col`}>
                    
                    {/* Banner Image Preview */}
                    <div className="w-full h-40 bg-black overflow-hidden relative">
                      {offer.bannerImage ? (
                        <img src={offer.bannerImage} className="w-full h-full object-contain p-2" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-900"><Gift size={32} className="text-gray-700"/></div>
                      )}
                      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => startEdit(offer)} className="text-white hover:text-primary transition-colors p-2 bg-black/60 backdrop-blur-md rounded-lg" title="Edit"><Edit2 size={14} /></button>
                        <button onClick={() => handleDelete(offer)} className="text-white hover:text-red-400 transition-colors p-2 bg-black/60 backdrop-blur-md rounded-lg" title="Delete"><Trash2 size={14} /></button>
                      </div>
                    </div>

                    <div className="p-5 flex flex-col flex-1">
                      <h3 className="text-lg font-bold text-white group-hover:text-primary transition-colors mb-1">{offer.bannerTitle}</h3>
                      <p className="text-xs text-gray-400 line-clamp-1 mb-4">{offer.bannerSubtitle}</p>
                      
                      <div className="bg-black/50 rounded-xl p-4 mb-4 border border-white/5 space-y-2 mt-auto">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Buy</span>
                          <span className="text-white font-medium">{offer.buyQuantity} x {offer.conditionBrand === 'all' ? 'Any Item' : offer.conditionBrand}</span>
                        </div>
                        <div className="flex justify-between text-sm border-t border-white/5 pt-2">
                          <span className="text-gray-500">Get</span>
                          <span className="text-primary font-bold">
                            {offer.getQuantity} x {isCustomGift ? 'Selected Gifts' : 'Cheapest in Cart'} (Free)
                          </span>
                        </div>
                        {isCustomGift && (
                          <div className="flex justify-between text-xs border-t border-white/5 pt-2 mt-2">
                            <span className="text-gray-500">Available Options</span>
                            <span className="text-gray-300">{selectedIds?.length} Gifts</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" className="sr-only peer" checked={offer.isActive} onChange={(e) => updateOffer(offer.id, { isActive: e.target.checked })} />
                          <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                          <span className="ml-2 text-xs font-medium text-gray-400">{offer.isActive ? 'Active on Homepage' : 'Paused'}</span>
                        </label>
                      </div>
                    </div>
                  </div>
                );
              })}
              {offers.length === 0 && (
                <div className="col-span-full py-16 text-center border-2 border-dashed border-white/10 rounded-3xl">
                  <Gift size={48} className="text-primary/50 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">No Offers Created</h3>
                  <p className="text-sm text-gray-400 max-w-sm mx-auto mb-6">Create your first promotional offer to display on the homepage.</p>
                  <button onClick={() => setIsCreating(true)} className="bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-xl text-sm font-bold shadow-[0_0_15px_rgba(171,85,247,0.3)] transition-all">
                    Create First Offer
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
