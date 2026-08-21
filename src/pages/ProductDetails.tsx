import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ShoppingBag, ArrowLeft, ShieldCheck, Truck, RotateCcw, Ruler, X, ZoomIn, ZoomOut, Heart, AlertCircle } from 'lucide-react';
import { useProducts, getColorImages } from '../context/ProductsContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/ProductCard';
import { useReviews } from '../context/ReviewsContext';
import { useUser } from '@clerk/clerk-react';
import { Star } from 'lucide-react';

export default function ProductDetails() {
  const { id } = useParams();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const { products } = useProducts();
  const product = products.find(p => p.id === id);
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { getReviewsForProduct, addReview } = useReviews();
  const { user } = useUser();
  
  // Color & Size selection state
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Initialize or reset color and size when product changes
  useEffect(() => {
    if (product) {
      if (product.colorVariants && product.colorVariants.length > 0) {
        const firstColor = product.colorVariants[0];
        setSelectedColor(firstColor.colorHex);
        setActiveImageIndex(0);
        if (firstColor.sizes && firstColor.sizes.length > 0) {
          // Select first size that has stock if possible, otherwise first size
          const inStockSize = firstColor.sizes.find(s => s.stock > 0);
          setSelectedSize(inStockSize ? inStockSize.size : firstColor.sizes[0].size);
        } else {
          setSelectedSize('');
        }
      } else {
        setSelectedColor('');
        setSelectedSize('');
      }
    }
  }, [product?.id]);

  // Current active color variant
  const activeColorVariant = product?.colorVariants?.find(c => c.colorHex === selectedColor) || product?.colorVariants?.[0];
  
  // Available sizes strictly for this specific color
  const availableSizes = activeColorVariant?.sizes || [];

  // Stock for current size & color
  const currentSizeObj = availableSizes.find(s => s.size === selectedSize);
  const currentVariantStock = currentSizeObj ? currentSizeObj.stock : 0;
  const isOutOfStock = !selectedColor || !selectedSize || currentVariantStock <= 0;

  // Handle color change: update color, reset active image, and sync size
  const handleColorSelect = (hex: string) => {
    setSelectedColor(hex);
    setActiveImageIndex(0);
    const variant = product?.colorVariants?.find(c => c.colorHex === hex);
    if (variant && variant.sizes?.length > 0) {
      const exists = variant.sizes.some(s => s.size === selectedSize);
      if (!exists) {
        const inStockSize = variant.sizes.find(s => s.stock > 0);
        setSelectedSize(inStockSize ? inStockSize.size : variant.sizes[0].size);
      }
    } else {
      setSelectedSize('');
    }
  };

  // Gallery state — show images strictly for the selected color
  const galleryImages = activeColorVariant && activeColorVariant.images?.length > 0
    ? activeColorVariant.images
    : product ? [product.image] : [];
  
  // Magnifier state
  const [magnifierMode, setMagnifierMode] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [isHovering, setIsHovering] = useState(false);

  // Reviews State
  const productReviews = id ? getReviewsForProduct(id).filter(r => r.status === 'approved') : [];
  const avgRating = productReviews.length > 0 ? (productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length).toFixed(1) : '0.0';
  
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isReviewSubmitted, setIsReviewSubmitted] = useState(false);

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-32">
        <div className="text-center">
          <h1 className="text-xl font-medium mb-4 text-white">Product Not Found</h1>
          <Link to="/shop" className="text-primary hover:underline text-xs">Return to Shop</Link>
        </div>
      </div>
    );
  }

  const hasDiscount = (product.discountPercentage || 0) > 0;
  const discountedPrice = hasDiscount ? product.price * (1 - (product.discountPercentage || 0) / 100) : product.price;

  const handleAddToCart = () => {
    if (!selectedColor) {
      alert('Please select a color first.');
      return;
    }
    if (!selectedSize) {
      alert('Please select a size first.');
      return;
    }
    if (currentVariantStock <= 0) {
      alert('This size is currently out of stock for the selected color.');
      return;
    }
    const colorImages = activeColorVariant?.images?.length ? activeColorVariant.images : [product.image];
    addToCart({ 
      productId: product.id, 
      name: product.name, 
      brand: product.brand, 
      price: discountedPrice, 
      image: colorImages[0] || product.image,
      size: selectedSize,
      color: selectedColor
    });
  };

  const handleToggleWishlist = () => {
    if (!product) return;
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist({
        id: product.id,
        name: product.name,
        brand: product.brand,
        price: discountedPrice,
        image: product.image
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!magnifierMode) return;
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePos({ x, y });
  };

  // Related products
  const relatedProducts = products
    .filter(p => p.id !== product.id && p.isActive !== false)
    .sort((a, b) => {
      if (a.type === product.type && b.type !== product.type) return -1;
      if (a.type !== product.type && b.type === product.type) return 1;
      return 0;
    })
    .slice(0, 3);
  
  const activeImage = galleryImages[activeImageIndex] || product.image;

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !product) return;
    
    addReview({
      productId: product.id,
      userId: user.id,
      authorName: user.fullName || user.username || 'Anonymous',
      rating: reviewRating,
      comment: reviewComment,
    });
    
    setReviewComment('');
    setReviewRating(5);
    setIsReviewSubmitted(true);
  };

  return (
    <div className="min-h-screen pt-32 pb-24 bg-background">
      <div className="container mx-auto px-4 max-w-5xl">
        <Link to="/shop" className="inline-flex items-center gap-2 text-[10px] text-muted-foreground hover:text-white transition-colors mb-6 uppercase tracking-widest">
          <ArrowLeft size={12} />
          Back to Shop
        </Link>

        <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
          {/* Image Gallery */}
          <div className="flex flex-col gap-3">
            <div 
              className={`bg-white/[0.02] rounded-xl border border-white/5 relative overflow-hidden aspect-square flex items-center justify-center group ${magnifierMode ? 'cursor-zoom-in' : ''}`}
              onMouseMove={handleMouseMove}
              onMouseEnter={() => setIsHovering(true)}
              onMouseLeave={() => setIsHovering(false)}
            >
              {/* Magnifier Toggle */}
              <button
                onClick={() => setMagnifierMode(!magnifierMode)}
                className={`absolute top-4 right-4 z-20 p-2 rounded-lg backdrop-blur-md transition-all ${magnifierMode ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-black/40 text-gray-400 hover:text-white border border-white/10'}`}
                title={magnifierMode ? "Disable Magnifier" : "Enable Magnifier"}
              >
                {magnifierMode ? <ZoomOut size={16} /> : <ZoomIn size={16} />}
              </button>

              {product.isNew && (
                <span className="absolute top-4 left-4 bg-primary/90 backdrop-blur-md text-white text-[9px] font-bold px-2 py-1 rounded-sm z-10 uppercase tracking-widest">
                  New
                </span>
              )}
              
              <img 
                src={activeImage} 
                alt={product.name} 
                className={`w-full h-full object-contain p-8 transition-transform duration-200 ease-out ${(magnifierMode && isHovering) ? 'scale-[2.0]' : 'scale-100'}`}
                style={(magnifierMode && isHovering) ? { transformOrigin: `${mousePos.x}% ${mousePos.y}%` } : undefined}
              />
            </div>
            
            {/* Thumbnails */}
            {galleryImages.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {galleryImages.map((img, index) => (
                  <button 
                    key={index} 
                    onClick={() => setActiveImageIndex(index)}
                    className={`aspect-square rounded-lg border flex items-center justify-center p-2 transition-colors ${index === activeImageIndex ? 'border-primary/50 bg-primary/5 shadow-[0_0_12px_rgba(171,85,247,0.2)]' : 'border-white/5 bg-white/[0.01] hover:border-white/20'}`}
                  >
                    <img src={img} alt={`thumbnail-${index}`} className={`w-full h-full object-contain transition-opacity ${index === activeImageIndex ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="flex flex-col justify-center">
            <div className="mb-6 border-b border-white/5 pb-6">
              <p className="text-[9px] text-muted-foreground uppercase tracking-widest mb-2">{product.brand}</p>
              <h1 className="text-xl md:text-2xl font-medium mb-2 text-white">{product.name}</h1>
              
              <div className="flex items-center gap-2 mb-4">
                <div className="flex text-yellow-400">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star key={star} size={14} className={star <= Math.round(Number(avgRating)) ? "fill-yellow-400" : "text-gray-600"} />
                  ))}
                </div>
                <span className="text-sm font-bold text-white">{avgRating} / 5</span>
                <span className="text-xs text-gray-400">({productReviews.length} reviews)</span>
              </div>

              {hasDiscount ? (
                <div className="flex items-center gap-3">
                  <p className="text-lg font-semibold text-red-500">{discountedPrice.toFixed(0)} EGP</p>
                  <p className="text-sm text-gray-500 line-through">{product.price} EGP</p>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded-full">-{product.discountPercentage}%</span>
                </div>
              ) : (
                <p className="text-lg font-semibold text-primary">{product.price} EGP</p>
              )}
            </div>

            <p className="text-xs text-gray-400 leading-relaxed mb-6">
              {product.description}
            </p>

            {/* Color Selector */}
            {product.colorVariants && product.colorVariants.length > 0 && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest">
                    Color: <span className="text-white font-medium">{activeColorVariant?.colorName || selectedColor}</span>
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  {product.colorVariants.map((cv) => (
                    <button
                      key={cv.colorHex}
                      onClick={() => handleColorSelect(cv.colorHex)}
                      className={`w-7 h-7 rounded-full border-2 transition-all flex items-center justify-center ${selectedColor === cv.colorHex ? 'border-primary ring-2 ring-primary/30 scale-110' : 'border-white/20 hover:border-white/60'}`}
                      style={{ backgroundColor: cv.colorHex }}
                      aria-label={`Select color ${cv.colorName}`}
                      title={cv.colorName}
                    >
                      {selectedColor === cv.colorHex && (
                        <span className="w-1.5 h-1.5 rounded-full bg-white shadow-sm" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selector — strictly sizes available for this specific color */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest">
                  Size (EU): {selectedSize ? <span className="text-white font-semibold">{selectedSize}</span> : <span className="text-red-400">Select a size</span>}
                </span>
                <button 
                  onClick={() => setIsSizeGuideOpen(true)}
                  className="text-[10px] flex items-center gap-1 text-gray-400 hover:text-white transition-colors"
                >
                  <Ruler size={12} />
                  Size Guide
                </button>
              </div>

              {availableSizes.length > 0 ? (
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                  {availableSizes.map(s => {
                    const isOos = s.stock <= 0;
                    const isSelected = selectedSize === s.size;
                    return (
                      <button
                        key={s.size}
                        onClick={() => !isOos && setSelectedSize(s.size)}
                        className={`py-2 px-1 rounded-lg border text-xs font-medium transition-all relative flex flex-col items-center justify-center ${
                          isOos
                            ? 'border-white/5 bg-white/[0.01] text-gray-600 cursor-not-allowed line-through'
                            : isSelected 
                              ? 'border-primary bg-primary/10 text-primary font-bold shadow-[0_0_12px_rgba(171,85,247,0.25)]' 
                              : 'border-white/10 bg-white/[0.02] text-gray-300 hover:border-white/30 hover:text-white'
                        }`}
                        disabled={isOos}
                      >
                        <span>{s.size}</span>
                        {s.stock > 0 && s.stock <= 3 && (
                          <span className="text-[8px] text-yellow-400 font-normal mt-0.5">({s.stock} left)</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                  <AlertCircle size={14} />
                  <span>No sizes currently available for this color variant.</span>
                </div>
              )}
            </div>

            {/* Stock Warning Indicator */}
            {currentVariantStock > 0 && currentVariantStock <= 5 && (
              <p className="text-[11px] text-yellow-400 mb-3 font-medium flex items-center gap-1.5">
                <span>⚠️</span> Only {currentVariantStock} item{currentVariantStock > 1 ? 's' : ''} left in stock for size {selectedSize}!
              </p>
            )}

            <div className="flex gap-4">
              <button 
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className={`flex-1 font-medium py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all text-xs tracking-wider uppercase font-semibold ${
                  isOutOfStock
                    ? 'bg-white/5 text-gray-500 cursor-not-allowed border border-white/10'
                    : 'bg-primary hover:bg-primary/90 text-white shadow-[0_0_20px_rgba(171,85,247,0.35)] hover:shadow-[0_0_30px_rgba(171,85,247,0.5)] hover:-translate-y-0.5'
                }`}
              >
                <ShoppingBag size={15} />
                {!selectedColor ? 'Select Color' : !selectedSize ? 'Select Size' : isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
              </button>
              
              <button
                onClick={handleToggleWishlist}
                className={`w-12 shrink-0 flex items-center justify-center rounded-xl border transition-all ${
                  product && isInWishlist(product.id) 
                    ? 'bg-red-500/10 border-red-500 text-red-500' 
                    : 'bg-white/[0.02] border-white/10 text-gray-400 hover:border-white/30 hover:text-white'
                }`}
                title={product && isInWishlist(product.id) ? "Remove from Wishlist" : "Add to Wishlist"}
              >
                <Heart size={20} className={product && isInWishlist(product.id) ? "fill-current" : ""} />
              </button>
            </div>

            <div className="mt-8 space-y-3">
              <div className="flex items-start gap-2 text-gray-400">
                <ShieldCheck className="text-primary mt-0.5" size={14} />
                <div>
                  <p className="text-xs font-medium text-gray-200">100% Authentic</p>
                  <p className="text-[10px] mt-0.5">Guaranteed authenticity on all items</p>
                </div>
              </div>
              <div className="flex items-start gap-2 text-gray-400">
                <Truck className="text-primary mt-0.5" size={14} />
                <div>
                  <p className="text-xs font-medium text-gray-200">Fast Delivery</p>
                  <p className="text-[10px] mt-0.5">Express shipping available worldwide</p>
                </div>
              </div>
              <div className="flex items-start gap-2 text-gray-400">
                <RotateCcw className="text-primary mt-0.5" size={14} />
                <div>
                  <p className="text-xs font-medium text-gray-200">Free Returns</p>
                  <p className="text-[10px] mt-0.5">14-day easy return policy</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-24 border-t border-white/5 pt-12">
          <h2 className="text-xl font-medium mb-8 text-white">Customer Reviews</h2>
          
          <div className="grid md:grid-cols-2 gap-12">
            {/* Review List */}
            <div className="space-y-6">
              {productReviews.length === 0 ? (
                <p className="text-gray-500 text-sm">No reviews yet. Be the first to review this product!</p>
              ) : (
                productReviews.map(review => (
                  <div key={review.id} className="bg-[#111] p-5 rounded-xl border border-white/5">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-sm font-medium text-white">{review.authorName}</p>
                        <p className="text-[10px] text-gray-500">{new Date(review.date).toLocaleDateString()}</p>
                      </div>
                      <div className="flex text-yellow-400">
                        {[1, 2, 3, 4, 5].map(star => (
                          <Star key={star} size={12} className={star <= review.rating ? "fill-yellow-400" : "text-gray-600"} />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-gray-400 leading-relaxed">{review.comment}</p>
                  </div>
                ))
              )}
            </div>

            {/* Review Form */}
            <div className="bg-[#111] p-6 rounded-2xl border border-white/5 h-fit">
              <h3 className="text-lg font-medium mb-4 text-white">Write a Review</h3>
              
              {!user ? (
                <div className="text-center p-6 bg-black/40 rounded-xl border border-white/5">
                  <p className="text-sm text-gray-400 mb-4">You must be logged in to write a review.</p>
                  <p className="text-xs text-primary font-medium">Please sign in to continue.</p>
                </div>
              ) : isReviewSubmitted ? (
                <div className="text-center p-6 bg-green-500/10 rounded-xl border border-green-500/20">
                  <p className="text-green-500 font-medium mb-1">Review Submitted!</p>
                  <p className="text-xs text-green-500/70">Your review is pending approval from an administrator.</p>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-2">Rating</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="focus:outline-none transition-transform hover:scale-110"
                        >
                          <Star 
                            size={24} 
                            className={star <= reviewRating ? "fill-yellow-400 text-yellow-400" : "text-gray-600 hover:text-yellow-400/50"} 
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-2">Your Review</label>
                    <textarea
                      required
                      rows={4}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-primary/50 transition-colors resize-none"
                      placeholder="What did you like or dislike about this product?"
                    />
                  </div>
                  
                  <button
                    type="submit"
                    className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3 rounded-xl transition-all shadow-[0_0_15px_rgba(171,85,247,0.3)] text-sm"
                  >
                    Submit Review
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-24 border-t border-white/5 pt-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-medium text-white">You May Also Like</h2>
              <Link to="/shop" className="text-[10px] text-muted-foreground hover:text-white uppercase tracking-widest">View All</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              {relatedProducts.map(related => (
                <ProductCard key={related.id} {...related} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Size Guide Modal */}
      {isSizeGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={() => setIsSizeGuideOpen(false)} />
          <div className="relative bg-background border border-white/10 rounded-xl p-5 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-white">Size Guide</h3>
              <button onClick={() => setIsSizeGuideOpen(false)} className="text-gray-400 hover:text-white transition-colors p-1">
                <X size={16} />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="text-[10px] text-muted-foreground uppercase bg-white/[0.02]">
                  <tr>
                    <th className="px-3 py-2 rounded-tl-md">EU</th>
                    <th className="px-3 py-2">US (Men)</th>
                    <th className="px-3 py-2">UK</th>
                    <th className="px-3 py-2 rounded-tr-md">CM</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {['38', '39', '40', '41', '42', '43', '44', '45'].map((eu, index) => {
                    const us = (index + 6).toString();
                    const uk = (index + 5).toString();
                    const cm = (24 + index * 0.5).toFixed(1);
                    return (
                      <tr key={eu} className="hover:bg-white/[0.01]">
                        <td className="px-3 py-2 font-medium text-white">{eu}</td>
                        <td className="px-3 py-2 text-gray-400">{us}</td>
                        <td className="px-3 py-2 text-gray-400">{uk}</td>
                        <td className="px-3 py-2 text-gray-400">{cm}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
