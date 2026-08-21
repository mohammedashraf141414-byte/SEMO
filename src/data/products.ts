export interface Product {
  id: string;
  brand: string;
  name: string;
  price: number;
  image: string;
  isNew?: boolean;
  description?: string;
  type: 'new' | 'best';
  colors?: string[]; // Array of hex codes or color names
}

export const products: Product[] = [
  { 
    id: '1', 
    brand: 'Jordan', 
    name: 'Jordan 4 Retro Cave Purple', 
    price: 210, 
    isNew: true, 
    type: 'new',
    image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=800',
    description: 'The Air Jordan 4 Retro brings back the classic silhouette with premium materials and eye-catching colors. Built with a mix of genuine leather and synthetic materials.',
    colors: ['#4B0082', '#000000', '#ffffff'] // Purple, Black, White
  },
  { 
    id: '4', 
    brand: 'Nike', 
    name: 'Nike Dunk Low Panda', 
    price: 120, 
    isNew: true, 
    type: 'best',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=800',
    description: 'Created for the hardwood but taken to the streets, the \'80s b-ball icon returns with perfectly shined overlays and classic team colors.',
    colors: ['#000000', '#ffffff'] // Black/White (Panda)
  },
  { 
    id: '5', 
    brand: 'New Balance', 
    name: 'New Balance 9060 Black Castlerock', 
    price: 160, 
    isNew: true, 
    type: 'best',
    image: 'https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&q=80&w=800',
    description: 'The 9060 is a new expression of the refined style and innovation-led design that have made the 99X series home to some of the most iconic models in New Balance history.',
    colors: ['#333333', '#808080'] // Dark Grey, Light Grey
  },
  { 
    id: '6', 
    brand: 'Asics', 
    name: 'Gel-Kayano 14', 
    price: 150, 
    isNew: false, 
    type: 'best',
    image: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&q=80&w=800',
    description: 'Conveying a new perception to the retro running shape, the GEL-KAYANO 14 running shoe resurfaces with its late 2000s aesthetic.',
    colors: ['#C0C0C0', '#000080'] // Silver, Navy Blue
  },
  { 
    id: '7', 
    brand: 'Nike', 
    name: 'Air Force 1 \'07', 
    price: 110, 
    isNew: false, 
    type: 'best',
    image: 'https://images.unsplash.com/photo-1595341888016-a392ef81b7de?auto=format&fit=crop&q=80&w=800',
    description: 'The radiance lives on in the Nike Air Force 1 \'07, the b-ball icon that puts a fresh spin on what you know best.',
    colors: ['#ffffff'] // White
  },
  { 
    id: '8', 
    brand: 'Adidas', 
    name: 'Yeezy Boost 350 V2', 
    price: 230, 
    isNew: true, 
    type: 'best',
    image: 'https://images.unsplash.com/photo-1577742013892-0b32e1858a2e?auto=format&fit=crop&q=80&w=800',
    description: 'The Yeezy Boost 350 V2 features an upper composed of re-engineered Primeknit. The post-dyed monofilament side stripe is woven into the upper.',
    colors: ['#000000', '#333333'] // Black/Grey
  },
  { 
    id: '9', 
    brand: 'Jordan', 
    name: 'Jordan 1 Retro High OG', 
    price: 180, 
    isNew: true, 
    type: 'new',
    image: 'https://images.unsplash.com/photo-1573309463057-79752119c8d8?auto=format&fit=crop&q=80&w=800',
    description: 'Familiar but always fresh, the iconic Air Jordan 1 is remastered for today\'s sneakerhead culture.',
    colors: ['#ff0000', '#ffffff', '#000000'] // Red/White/Black
  },
  { 
    id: '10', 
    brand: 'New Balance', 
    name: '550 White Green', 
    price: 110, 
    isNew: true, 
    type: 'best',
    image: 'https://images.unsplash.com/photo-1662991032338-89c09c1fa6e9?auto=format&fit=crop&q=80&w=800',
    description: 'The original 550 debuted in 1989 and made its mark on basketball courts from coast to coast. After its initial run, the 550 was filed away in the archives.',
    colors: ['#ffffff', '#008000'] // White/Green
  },
  { 
    id: '11', 
    brand: 'Nike', 
    name: 'Air Max 95', 
    price: 175, 
    isNew: true, 
    type: 'new',
    image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&q=80&w=800',
    description: 'Taking inspiration from the human body and \'90s track aesthetics, the Nike Air Max 95 mixes unbelievable comfort with head-turning style.',
    colors: ['#a9a9a9', '#00ff00'] // Grey/Neon Green
  },
  { 
    id: '12', 
    brand: 'Asics', 
    name: 'Gel-1130', 
    price: 95, 
    isNew: true, 
    type: 'new',
    image: 'https://images.unsplash.com/photo-1605340537586-643f367e9140?auto=format&fit=crop&q=80&w=800',
    description: 'Spanning across decades of design evolution, the GEL-1130™ sneaker pays homage to the ninth iteration of the GEL-KAYANO™ series.',
    colors: ['#ffffff', '#c0c0c0', '#0000ff'] // White/Silver/Blue
  },
  { 
    id: '13', 
    brand: 'Vans', 
    name: 'Old Skool Black/White', 
    price: 70, 
    isNew: false, 
    type: 'best',
    image: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&q=80&w=800',
    description: 'The Old Skool was our first footwear design to showcase the famous Vans Sidestripe. A low top, lace-up silhouette crafted with durable suede and canvas.',
    colors: ['#000000', '#ffffff'] // Black/White
  },
  { 
    id: '14', 
    brand: 'Converse', 
    name: 'Chuck 70 Vintage Canvas', 
    price: 90, 
    isNew: false, 
    type: 'best',
    image: 'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?auto=format&fit=crop&q=80&w=800',
    description: 'By 1970, the Chuck had evolved to become the pinnacle of function and utility for sport, and was considered the best basketball sneaker ever.',
    colors: ['#000000', '#ffffff'] // Black/White
  },
  { 
    id: '15', 
    brand: 'Nike', 
    name: 'Dunk Low Retro', 
    price: 110, 
    isNew: true, 
    type: 'new',
    image: 'https://images.unsplash.com/photo-1612821745127-53855be9cded?auto=format&fit=crop&q=80&w=800',
    description: 'The Nike Dunk Low Retro returns with crisp overlays and original team colors. This basketball icon channels 80s vibes.',
    colors: ['#ff0000', '#ffffff'] // Red/White
  },
  { 
    id: '16', 
    brand: 'Adidas', 
    name: 'Samba OG', 
    price: 100, 
    isNew: false, 
    type: 'best',
    image: 'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&q=80&w=800',
    description: 'Born on the pitch, the Samba is a timeless icon of street style. This silhouette stays true to its legacy with a tasteful, low-profile.',
    colors: ['#000000', '#ffffff', '#ffd700'] // Black/White/Gold
  },
  { 
    id: '17', 
    brand: 'Reebok', 
    name: 'Club C 85 Vintage', 
    price: 85, 
    isNew: false, 
    type: 'new',
    image: 'https://images.unsplash.com/photo-1579338559194-a162d19bf842?auto=format&fit=crop&q=80&w=800',
    description: 'Join the club. The Club C 85 Vintage brings courtside style to your everyday look with a soft leather upper and comfortable feel.',
    colors: ['#ffffff', '#000080'] // White/Navy
  },
  { 
    id: '18', 
    brand: 'Puma', 
    name: 'RS-X Core', 
    price: 110, 
    isNew: true, 
    type: 'new',
    image: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&q=80&w=800',
    description: 'The RS-X is back. The future-retro silhouette of this sneaker returns with progressive aesthetic and angular details.',
    colors: ['#000000', '#ff0000', '#ffffff'] // Black/Red/White
  }
];
