

const brands = [
  { name: "NIKE", slug: "nike", hex: "FFFFFF", className: "italic font-black tracking-tighter uppercase" },
  { name: "AMIRI", domain: "amiri.com", hex: "FFFFFF", className: "font-serif tracking-[0.2em] uppercase" },
  { name: "Alexander McQueen", domain: "alexandermcqueen.com", hex: "C0C0C0", className: "font-serif tracking-tight" },
  { name: "adidas", slug: "adidas", hex: "FFFFFF", className: "font-black tracking-tighter lowercase" },
  { name: "new balance", slug: "newbalance", hex: "CE1126", className: "font-black tracking-tighter lowercase" },
  { name: "asics", domain: "asics.com", hex: "4B9CD3", className: "font-black italic tracking-tighter lowercase" },
  { name: "JORDAN", slug: "jordan", hex: "E32636", className: "font-black tracking-widest uppercase" },
  { name: "PUMA", slug: "puma", hex: "FFFFFF", className: "font-black tracking-tighter uppercase" },
  { name: "On", domain: "on.com", hex: "FFFFFF", className: "font-black tracking-tight" }
];

export default function Brands() {

  const BrandList = () => (
    <div className="flex items-center gap-16 px-8">
      {brands.map((brand, i) => (
        <div key={i} className="flex items-center gap-4 opacity-50 hover:opacity-100 hover:scale-110 transition-all duration-300 cursor-pointer group shrink-0">
          {brand.slug ? (
            <img 
              src={`https://cdn.simpleicons.org/${brand.slug}/${brand.hex}`} 
              alt={brand.name} 
              className={`h-8 md:h-10 w-auto max-w-[60px] object-contain opacity-80 group-hover:opacity-100 transition-all duration-300 drop-shadow-md ${brand.hex === 'FFFFFF' ? 'dark:invert-0 invert brightness-0 dark:brightness-100' : ''}`} 
            />
          ) : brand.domain ? (
            <img 
              src={`https://www.google.com/s2/favicons?domain=${brand.domain}&sz=128`} 
              alt={brand.name} 
              className="h-8 md:h-10 w-auto max-w-[60px] object-contain opacity-80 group-hover:opacity-100 transition-all duration-300 drop-shadow-md grayscale group-hover:grayscale-0 mix-blend-multiply dark:mix-blend-lighten" 
            />
          ) : null}
          <span 
            className={`text-2xl md:text-4xl ${brand.className} ${brand.hex === 'FFFFFF' ? 'text-black dark:text-white' : ''}`} 
            style={{ 
              color: brand.hex !== 'FFFFFF' ? `#${brand.hex}` : undefined, 
              textShadow: `0 0 20px #${brand.hex}40` 
            }}
          >
            {brand.name}
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="w-full flex flex-col py-12 relative">
      <div className="w-full px-2 mb-2">
        <h2 className="text-primary text-xs md:text-sm font-bold tracking-widest uppercase">
          BRANDS
        </h2>
      </div>
      
      <div className="w-full py-8 border-y border-white/10 relative overflow-hidden">
        {/* Continuous moving strip */}
        <div className="flex overflow-hidden whitespace-nowrap w-full relative">
          <div className="flex w-max animate-marquee">
            <BrandList />
            <BrandList />
          </div>
        </div>
      </div>
    </div>
  );
}
