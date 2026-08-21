import { ShoppingBag, Heart, Eye } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { type ColorVariant } from '../context/ProductsContext';

interface ProductCardProps {
  id: string;
  name: string;
  brand: string;
  price: number;
  image: string;
  isNew?: boolean;
  discountPercentage?: number;
  colorVariants?: ColorVariant[];
  colors?: string[];
}

export default function ProductCard({
  id,
  name,
  brand,
  price,
  image,
  isNew,
  discountPercentage = 0,
  colorVariants = [],
  colors = []
}: ProductCardProps) {
  const navigate = useNavigate();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  const hasDiscount = discountPercentage > 0;
  const discountedPrice = hasDiscount ? price * (1 - discountPercentage / 100) : price;

  // Derive color list
  const displayColors = colorVariants.length > 0
    ? colorVariants
    : colors.map(c => ({ colorName: '', colorHex: c, images: [], sizes: [] }));

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isInWishlist(id)) {
      removeFromWishlist(id);
    } else {
      addToWishlist({ id, name, brand, price: discountedPrice, image });
    }
  };

  const handleNavigateToDetails = (e: React.MouseEvent) => {
    e.preventDefault();
    navigate(`/product/${id}`);
  };

  return (
    <div className="group relative flex flex-col h-full bg-white/[0.01] border border-white/5 rounded-2xl overflow-hidden hover:border-white/20 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
      {/* Wishlist Button */}
      <button
        onClick={handleToggleWishlist}
        className={`absolute top-3 right-3 z-20 p-2 rounded-full backdrop-blur-md border transition-all duration-300 md:opacity-0 md:group-hover:opacity-100 ${isInWishlist(id)
            ? 'bg-red-500/10 border-red-500/30 md:opacity-100'
            : 'bg-black/40 border-white/10 hover:bg-white/10'
          }`}
      >
        <Heart size={14} className={isInWishlist(id) ? "fill-red-500 text-red-500" : "text-white"} />
      </button>

      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 pointer-events-none">
        {isNew && (
          <span className="bg-primary/90 backdrop-blur-md text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-lg">
            New
          </span>
        )}
        {hasDiscount && (
          <span className="bg-red-500/90 backdrop-blur-md text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-lg">
            Sale -{discountPercentage}%
          </span>
        )}
      </div>

      {/* Product Image */}
      <Link to={`/product/${id}`} className="block">
        <div className="relative w-full aspect-square bg-white/[0.02] flex items-center justify-center p-6 overflow-hidden">
          {image ? (
            <img
              src={image}
              alt={name}
              className="w-full h-full object-contain transition-transform duration-700 ease-out group-hover:scale-110"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-muted-foreground/30 text-xs tracking-widest uppercase">{brand}</span>
            </div>
          )}
        </div>
      </Link>

      {/* Content */}
      <div className="flex flex-col flex-1 justify-between p-4 gap-2">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest truncate">{brand}</p>
            {/* Color Swatches on Card */}
            {displayColors.length > 0 && (
              <div className="flex items-center gap-1 shrink-0">
                {displayColors.slice(0, 3).map((c, idx) => (
                  <span
                    key={idx}
                    className="w-2.5 h-2.5 rounded-full border border-white/30"
                    style={{ backgroundColor: c.colorHex }}
                    title={c.colorName || c.colorHex}
                  />
                ))}
                {displayColors.length > 3 && (
                  <span className="text-[8px] text-gray-500 font-mono">+{displayColors.length - 3}</span>
                )}
              </div>
            )}
          </div>

          <Link to={`/product/${id}`} className="block">
            <h3 className="font-medium text-xs text-gray-200 line-clamp-1 group-hover:text-white transition-colors">
              {name}
            </h3>
          </Link>

          {/* Price */}
          <div className="mt-1.5 flex items-center gap-2">
            {hasDiscount ? (
              <>
                <p className="font-bold text-xs text-red-400">{discountedPrice.toFixed(0)} EGP</p>
                <p className="text-[10px] text-gray-500 line-through">{price} EGP</p>
              </>
            ) : (
              <p className="font-bold text-xs text-white">{price} EGP</p>
            )}
          </div>
        </div>

        {/* Action Button: Opens Details to select color & size */}
        <button
          onClick={handleNavigateToDetails}
          className="mt-2 w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:bg-primary hover:border-primary hover:text-white transition-all duration-300 hover:shadow-[0_0_20px_rgba(171,85,247,0.35)] text-xs font-medium tracking-wider uppercase text-gray-300 group/btn"
          aria-label="Select Options"
        >
          <ShoppingBag size={13} className="text-primary group-hover/btn:text-white transition-colors" />
          <span>Select Options</span>
        </button>
      </div>
    </div>
  );
}
