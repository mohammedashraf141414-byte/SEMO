import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrdersContext';
import { usePromo } from '../context/PromoContext';
import { useProducts } from '../context/ProductsContext';
import { useShipping } from '../context/ShippingContext';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Upload, Banknote, Smartphone, Wallet, ChevronDown, MapPin, Loader2 } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useUser } from '@clerk/clerk-react';

// Custom Select Component
interface CustomSelectProps {
  value: string;
  onChange: (val: string) => void;
  options: string[];
  placeholder: string;
  disabled?: boolean;
}

function CustomSelect({ value, onChange, options, placeholder, disabled }: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={`relative w-full ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`} ref={ref}>
      <div
        className={`w-full bg-black/40 border ${isOpen ? 'border-primary/50' : 'border-white/10'} rounded-lg px-4 py-2.5 text-sm transition-colors text-gray-300 flex items-center justify-between`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        <span className={value ? 'text-white' : 'text-gray-500'}>{value || placeholder}</span>
        <ChevronDown size={16} className={`text-primary transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      {isOpen && !disabled && (
        <div className="absolute z-50 w-full mt-2 bg-[#050505] border border-white/10 rounded-lg shadow-[0_0_20px_rgba(0,0,0,0.5)] max-h-48 overflow-y-auto custom-scrollbar">
          {options.map((opt) => (
            <div
              key={opt}
              className={`px-4 py-2.5 text-sm transition-colors cursor-pointer ${value === opt ? 'bg-primary text-white font-medium' : 'text-gray-200 hover:bg-primary hover:text-white'}`}
              onClick={() => {
                onChange(opt);
                setIsOpen(false);
              }}
            >
              {opt}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Egyptian Governorates and Areas
const GOVERNORATES: Record<string, string[]> = {
  'Cairo': ['Nasr City', 'Heliopolis', 'Maadi', 'New Cairo', 'Downtown', 'Zamalek', 'Shoubra', 'Mokattam'],
  'Giza': ['6th of October', 'Sheikh Zayed', 'Dokki', 'Mohandeseen', 'Haram', 'Faisal', 'Imbaba'],
  'Alexandria': ['Smouha', 'Sidi Gaber', 'Gleem', 'Roushdy', 'Mandara', 'Miami', 'Agami', 'Borg El Arab'],
  'Dakahlia': ['Mansoura', 'Talkha', 'Mit Ghamr', 'Dekernes', 'Aga'],
  'Red Sea': ['Hurghada', 'El Gouna', 'Safaga', 'Marsa Alam', 'Ras Gharib'],
  'Port Said': ['Port Fouad', 'El Dawahy', 'Al Manakh', 'Al Sharq'],
  'Qalyubia': ['Banha', 'Shoubra El Kheima', 'Qalyub', 'Khanka'],
  'Gharbia': ['Tanta', 'El Mahalla', 'Zifta', 'Kafr El Zayat'],
  'Sharqia': ['Zagazig', '10th of Ramadan', 'Minya El Qamh', 'Bilbeis'],
};

export default function Checkout() {
  const { items, cartTotal, clearCart } = useCart();
  const { addOrder, orders } = useOrders();
  const { validatePromo, incrementUsage, generateVoucher, voucherConfig, promoCodes } = usePromo();
  const { products } = useProducts();
  const { getShippingRate } = useShipping();
  const { user, isLoaded } = useUser();
  const [isOrderPlaced, setIsOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState('');

  // Form State
  const [governorate, setGovernorate] = useState('');
  const [area, setArea] = useState('');
  const [detailedAddress, setDetailedAddress] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [locationLink, setLocationLink] = useState('');
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [shippingOption, setShippingOption] = useState<'standard' | 'fast'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'instapay' | 'wallet'>('cash');
  const [screenshot, setScreenshot] = useState<File | null>(null);

  // Promo State
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discountValue: number; type: 'fixed' | 'percentage' } | null>(null);
  const [promoMessage, setPromoMessage] = useState({ text: '', isError: false });

  // Auto-apply user voucher if they have one
  useEffect(() => {
    if (isLoaded && user?.primaryEmailAddress?.emailAddress) {
      const email = user.primaryEmailAddress.emailAddress.toLowerCase();
      const userVoucher = promoCodes.find(p => p.isVoucher && p.isActive && p.timesUsed === 0 && p.userEmail?.toLowerCase() === email);
      if (userVoucher && !appliedPromo) {
        setAppliedPromo({ code: userVoucher.code, discountValue: userVoucher.value, type: userVoucher.type });
        setPromoMessage({ text: 'Your voucher was automatically applied!', isError: false });
        setPromoInput(userVoucher.code);
      }
    }
  }, [isLoaded, user, promoCodes, appliedPromo]);

  const standardRate = governorate ? getShippingRate(governorate, 'standard') : 50;
  const fastRate = governorate ? getShippingRate(governorate, 'fast') : 150;
  const shippingCost = shippingOption === 'fast' ? fastRate : standardRate;
  
  let discountAmount = 0;
  if (appliedPromo) {
    if (appliedPromo.type === 'percentage') {
      discountAmount = cartTotal * (appliedPromo.discountValue / 100);
    } else {
      discountAmount = appliedPromo.discountValue;
    }
    // Prevent discount from exceeding subtotal
    discountAmount = Math.min(discountAmount, cartTotal);
  }

  const originalTotal = cartTotal + shippingCost;
  const finalTotal = cartTotal - discountAmount + shippingCost;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setScreenshot(e.target.files[0]);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate that all items have size and color chosen
    const missingOptionsItem = items.find(item => {
      const isGift = item.price === 0 || item.name.includes('(FREE GIFT)');
      if (isGift) return false;
      return !item.size || !item.color;
    });

    if (missingOptionsItem) {
      alert(`The product "${missingOptionsItem.name}" is missing size or color selection. Please return to the product page and select all options.`);
      return;
    }

    if (!governorate || !area) {
      alert('Please select both a Governorate and an Area/Region.');
      return;
    }
    if (!screenshot) {
      alert('Please upload a payment/transfer screenshot before placing the order.');
      return;
    }

    // Compress and convert image to base64
    const compressImage = (file: File, maxWidth = 600, quality = 0.6): Promise<string> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
          const img = new Image();
          img.src = event.target?.result as string;
          img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
            if (width > maxWidth) {
              height = (height * maxWidth) / width;
              width = maxWidth;
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', quality));
          };
          img.onerror = reject;
        };
        reader.onerror = reject;
      });
    };

    let base64Screenshot = '';
    try {
      base64Screenshot = await compressImage(screenshot);
    } catch {
      alert('Error processing image. Please try again.');
      return;
    }

    const newOrderId = `ORD-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const itemsWithCost = items.map(item => {
      const product = products.find(p => p.id === item.id);
      return {
        ...item,
        cost: product?.cost || (item.price * 0.5)
      };
    });

    addOrder({
      id: newOrderId,
      date: new Date().toISOString(),
      status: 'Pending',
      items: itemsWithCost,
      total: finalTotal,
      shippingFee: shippingCost,
      customerName: customerName,
      customerPhone: customerPhone,
      shippingAddress: `${detailedAddress}, ${area}, ${governorate}`,
      orderNotes: orderNotes,
      locationLink: locationLink,
      shippingMethod: shippingOption,
      paymentMethod: paymentMethod,
      paymentScreenshot: base64Screenshot,
      promoCodeApplied: appliedPromo?.code,
      discountAmount: discountAmount > 0 ? discountAmount : undefined,
      originalTotal: originalTotal
    });

    if (appliedPromo) {
      incrementUsage(appliedPromo.code);
    }

    // Voucher Generation Logic
    if (voucherConfig.isActive) {
      // Count previous orders for this phone number
      const previousOrders = orders.filter(o => o.customerPhone === customerPhone).length;
      // If placing this order brings them to exactly the threshold, generate a voucher
      if (previousOrders === voucherConfig.ordersThreshold - 1) {
        generateVoucher(customerPhone, voucherConfig.discountValue);
      }
    }

    setOrderId(newOrderId);
    clearCart();
    setIsOrderPlaced(true);
  };

  if (isOrderPlaced) {
    return (
      <div className="min-h-screen pt-32 pb-24 flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <CheckCircle2 size={64} className="text-green-500 mx-auto mb-2" />
          <h1 className="text-2xl font-semibold">Order Confirmed</h1>
          <p className="text-sm text-muted-foreground mb-4">Thank you for your order! We are reviewing your payment.</p>
          <div className="bg-white/5 border border-white/10 p-4 rounded-xl inline-block mb-8">
            <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Order Tracking ID</p>
            <p className="text-xl font-mono text-primary font-bold">{orderId}</p>
          </div>
          <div className="flex items-center justify-center gap-4">
            <Link to="/dashboard" className="bg-primary hover:bg-primary/90 text-white font-medium py-3 px-8 rounded-lg transition-colors text-sm border border-transparent">
              Track Order
            </Link>
            <Link to="/shop" className="bg-white/10 hover:bg-white/20 text-white font-medium py-3 px-8 rounded-lg transition-colors text-sm border border-white/10">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen pt-32 pb-24 flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-semibold">Checkout</h1>
          <p className="text-sm text-muted-foreground">Your cart is empty.</p>
          <Link to="/shop" className="inline-block text-primary hover:text-primary/80 transition-colors text-sm">Return to Shop</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-24 bg-background">
      <div className="container mx-auto px-4 max-w-5xl">
        <Link to="/shop" className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-white transition-colors mb-8 uppercase tracking-wider">
          <ArrowLeft size={14} />
          Back to Shop
        </Link>

        <h1 className="text-2xl font-semibold mb-8">Checkout</h1>

        <div className="grid lg:grid-cols-3 gap-10">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handlePlaceOrder} className="space-y-8 bg-white/[0.02] border border-white/5 p-6 md:p-8 rounded-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] pointer-events-none"></div>

              {/* Contact Information */}
              <div className="relative z-10">
                <h3 className="text-sm font-medium mb-4 text-gray-300 border-b border-white/10 pb-2">Contact Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input required value={customerName} onChange={e => setCustomerName(e.target.value)} type="text" placeholder="Full Name" className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-colors" />
                  <input required value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} type="tel" placeholder="Phone Number" className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-colors" />
                  <input required value={customerEmail} onChange={e => setCustomerEmail(e.target.value)} type="email" placeholder="Email Address" className="w-full md:col-span-2 bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-colors" />
                </div>
              </div>

              {/* Shipping Address */}
              <div className="relative z-10">
                <h3 className="text-sm font-medium mb-4 text-gray-300 border-b border-white/10 pb-2">Shipping Address</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <CustomSelect
                    value={governorate}
                    onChange={(val) => {
                      setGovernorate(val);
                      setArea('');
                    }}
                    options={Object.keys(GOVERNORATES)}
                    placeholder="Select Governorate"
                  />

                  <CustomSelect
                    value={area}
                    onChange={(val) => setArea(val)}
                    options={governorate ? GOVERNORATES[governorate] : []}
                    placeholder="Select Area / Region"
                    disabled={!governorate}
                  />

                  <input required value={detailedAddress} onChange={e => setDetailedAddress(e.target.value)} type="text" placeholder="Detailed Address (Street Name, Building No., Apt)" className="md:col-span-2 w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-colors" />

                  <textarea value={orderNotes} onChange={e => setOrderNotes(e.target.value)} placeholder="Order Notes (Optional e.g., 'Please call before delivery')" rows={3} className="md:col-span-2 w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-colors resize-none custom-scrollbar" />

                  {/* Location Link */}
                  <div className="md:col-span-2 flex gap-2">
                    <div className="relative flex-1">
                      <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                      <input
                        value={locationLink}
                        onChange={e => setLocationLink(e.target.value)}
                        type="url"
                        placeholder="Location Link (Google Maps URL)"
                        className="w-full bg-black/40 border border-white/10 rounded-lg pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-colors"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={isGettingLocation}
                      onClick={() => {
                        setIsGettingLocation(true);
                        navigator.geolocation.getCurrentPosition(
                          (pos) => {
                            const { latitude, longitude } = pos.coords;
                            setLocationLink(`https://www.google.com/maps?q=${latitude},${longitude}`);
                            setIsGettingLocation(false);
                          },
                          () => {
                            alert('Could not get your location. Please allow location access or paste a link manually.');
                            setIsGettingLocation(false);
                          },
                          { enableHighAccuracy: true, timeout: 10000 }
                        );
                      }}
                      className="flex items-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap"
                    >
                      {isGettingLocation ? <Loader2 size={14} className="animate-spin" /> : <MapPin size={14} />}
                      {isGettingLocation ? 'Locating...' : 'My Location'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Shipping Options */}
              <div className="relative z-10">
                <h3 className="text-sm font-medium mb-4 text-gray-300 border-b border-white/10 pb-2">Shipping Options</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className={`relative flex items-center justify-between p-4 cursor-pointer rounded-xl border transition-all duration-300 ${shippingOption === 'standard' ? 'border-primary bg-primary/10 shadow-[0_0_15px_rgba(171,85,247,0.15)]' : 'border-white/10 bg-white/[0.01] hover:bg-white/[0.03] hover:border-white/30'}`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${shippingOption === 'standard' ? 'border-primary' : 'border-gray-500'}`}>
                        {shippingOption === 'standard' && <div className="w-2.5 h-2.5 bg-primary rounded-full" />}
                      </div>
                      <input
                        type="radio"
                        name="shipping"
                        value="standard"
                        checked={shippingOption === 'standard'}
                        onChange={() => setShippingOption('standard')}
                        className="sr-only"
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-200">Standard Shipping</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">3-5 Business Days</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-primary">{standardRate} EGP</span>
                  </label>

                  <label className={`relative flex items-center justify-between p-4 cursor-pointer rounded-xl border transition-all duration-300 ${shippingOption === 'fast' ? 'border-primary bg-primary/10 shadow-[0_0_15px_rgba(171,85,247,0.15)]' : 'border-white/10 bg-white/[0.01] hover:bg-white/[0.03] hover:border-white/30'}`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${shippingOption === 'fast' ? 'border-primary' : 'border-gray-500'}`}>
                        {shippingOption === 'fast' && <div className="w-2.5 h-2.5 bg-primary rounded-full" />}
                      </div>
                      <input
                        type="radio"
                        name="shipping"
                        value="fast"
                        checked={shippingOption === 'fast'}
                        onChange={() => setShippingOption('fast')}
                        className="sr-only"
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-200">Fast Shipping</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">1-2 Business Days</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-primary">{fastRate} EGP</span>
                  </label>
                </div>
              </div>

              {/* Payment Method */}
              <div className="relative z-10">
                <h3 className="text-sm font-medium mb-4 text-gray-300 border-b border-white/10 pb-2">Payment Method</h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                  {/* Cash */}
                  <label className={`relative flex flex-col items-center justify-center p-4 cursor-pointer rounded-xl border transition-all duration-300 gap-2 text-center ${paymentMethod === 'cash' ? 'border-primary bg-primary/10 shadow-[0_0_15px_rgba(171,85,247,0.15)]' : 'border-white/10 bg-white/[0.01] hover:bg-white/[0.03] hover:border-white/30'}`}>
                    <input type="radio" name="payment" value="cash" checked={paymentMethod === 'cash'} onChange={() => setPaymentMethod('cash')} className="sr-only" />
                    <Banknote className={paymentMethod === 'cash' ? 'text-primary' : 'text-gray-400 transition-colors'} size={24} strokeWidth={1.5} />
                    <span className={`text-[11px] font-medium transition-colors uppercase tracking-wider ${paymentMethod === 'cash' ? 'text-white' : 'text-gray-400'}`}>Cash on Delivery</span>
                  </label>

                  {/* Instapay */}
                  <label className={`relative flex flex-col items-center justify-center p-4 cursor-pointer rounded-xl border transition-all duration-300 gap-2 text-center ${paymentMethod === 'instapay' ? 'border-primary bg-primary/10 shadow-[0_0_15px_rgba(171,85,247,0.15)]' : 'border-white/10 bg-white/[0.01] hover:bg-white/[0.03] hover:border-white/30'}`}>
                    <input type="radio" name="payment" value="instapay" checked={paymentMethod === 'instapay'} onChange={() => setPaymentMethod('instapay')} className="sr-only" />
                    <Smartphone className={paymentMethod === 'instapay' ? 'text-primary' : 'text-gray-400 transition-colors'} size={24} strokeWidth={1.5} />
                    <span className={`text-[11px] font-medium transition-colors uppercase tracking-wider ${paymentMethod === 'instapay' ? 'text-white' : 'text-gray-400'}`}>Instapay</span>
                  </label>

                  {/* Wallet */}
                  <label className={`relative flex flex-col items-center justify-center p-4 cursor-pointer rounded-xl border transition-all duration-300 gap-2 text-center ${paymentMethod === 'wallet' ? 'border-primary bg-primary/10 shadow-[0_0_15px_rgba(171,85,247,0.15)]' : 'border-white/10 bg-white/[0.01] hover:bg-white/[0.03] hover:border-white/30'}`}>
                    <input type="radio" name="payment" value="wallet" checked={paymentMethod === 'wallet'} onChange={() => setPaymentMethod('wallet')} className="sr-only" />
                    <Wallet className={paymentMethod === 'wallet' ? 'text-primary' : 'text-gray-400 transition-colors'} size={24} strokeWidth={1.5} />
                    <span className={`text-[11px] font-medium transition-colors uppercase tracking-wider ${paymentMethod === 'wallet' ? 'text-white' : 'text-gray-400'}`}>Vodafone Cash</span>
                  </label>
                </div>

                {/* Dynamic Payment Instructions */}
                <div className="p-6 border border-white/5 bg-black/40 rounded-xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-[50px] pointer-events-none group-hover:bg-primary/20 transition-all duration-700"></div>

                  {paymentMethod === 'cash' && (
                    <div className="space-y-4 relative z-10 animate-in fade-in slide-in-from-bottom-2 duration-300">
                      <div className="flex items-start gap-4">
                        <div className="p-2 bg-primary/20 rounded-lg">
                          <Banknote className="text-primary shrink-0" size={20} />
                        </div>
                        <div>
                          <p className="font-medium text-gray-200 mb-1">Advance Shipping Payment</p>
                          <p className="text-xs text-gray-400 leading-relaxed mb-4">
                            To secure your cash on delivery order, please transfer the shipping fee <span className="text-white font-semibold">({shippingCost} EGP)</span> in advance. The product total will be collected upon delivery.
                          </p>
                          <div className="flex flex-col gap-2">
                            <span className="text-[10px] text-gray-500 uppercase tracking-widest">Transfer To:</span>
                            <div className="bg-white/5 p-3 rounded-lg border border-white/10 w-fit">
                              <p className="text-xs text-primary font-mono tracking-wider">VF Cash / Instapay: 01012345678</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'instapay' && (
                    <div className="space-y-4 relative z-10 animate-in fade-in slide-in-from-bottom-2 duration-300">
                      <div className="flex items-start gap-4">
                        <div className="p-2 bg-primary/20 rounded-lg">
                          <Smartphone className="text-primary shrink-0" size={20} />
                        </div>
                        <div>
                          <p className="font-medium text-gray-200 mb-1">Instapay Transfer</p>
                          <p className="text-xs text-gray-400 leading-relaxed mb-4">
                            Please transfer the total amount <span className="text-white font-semibold">({finalTotal.toFixed(2)} EGP)</span> using Instapay to the following account username:
                          </p>
                          <div className="flex flex-col gap-2">
                            <span className="text-[10px] text-gray-500 uppercase tracking-widest">Instapay Username:</span>
                            <div className="bg-white/5 p-3 rounded-lg border border-white/10 w-fit">
                              <p className="text-xs text-primary font-mono tracking-wider">username@instapay</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'wallet' && (
                    <div className="space-y-4 relative z-10 animate-in fade-in slide-in-from-bottom-2 duration-300">
                      <div className="flex items-start gap-4">
                        <div className="p-2 bg-primary/20 rounded-lg">
                          <Wallet className="text-primary shrink-0" size={20} />
                        </div>
                        <div>
                          <p className="font-medium text-gray-200 mb-1">Vodafone Cash Transfer</p>
                          <p className="text-xs text-gray-400 leading-relaxed mb-4">
                            Please transfer the total amount <span className="text-white font-semibold">({finalTotal.toFixed(2)} EGP)</span> to our Vodafone Cash number below:
                          </p>
                          <div className="flex flex-col gap-2">
                            <span className="text-[10px] text-gray-500 uppercase tracking-widest">Vodafone Cash Number:</span>
                            <div className="bg-white/5 p-3 rounded-lg border border-white/10 w-fit">
                              <p className="text-xs text-primary font-mono tracking-wider">01012345678</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Screenshot Upload for all methods */}
                  <div className="mt-6 pt-6 border-t border-white/10 relative z-10">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-medium text-gray-300">
                        Upload Transfer Screenshot <span className="text-red-400">*</span>
                      </p>
                      {screenshot && (
                        <button
                          type="button"
                          onClick={() => setScreenshot(null)}
                          className="text-[10px] text-red-400 hover:text-red-300 transition-colors"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <label className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-300 ${screenshot ? 'border-primary/50 bg-primary/5' : 'border-white/20 bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/40'}`}>
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        {screenshot ? (
                          <>
                            <CheckCircle2 size={24} className="text-primary mb-2" />
                            <p className="text-sm font-medium text-white">{screenshot.name}</p>
                            <p className="text-[10px] text-gray-400 mt-1">Ready for verification</p>
                          </>
                        ) : (
                          <>
                            <Upload size={24} className="text-gray-400 mb-2" />
                            <p className="text-xs text-gray-300 mb-1">
                              Click to upload screenshot
                            </p>
                            <p className="text-[10px] text-gray-500">
                              (PNG, JPG, JPEG) Max 5MB
                            </p>
                          </>
                        )}
                      </div>
                      <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} required />
                    </label>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className={`w-full font-bold py-4 rounded-xl transition-all duration-300 text-sm mt-6 flex justify-center items-center gap-2 uppercase tracking-widest ${screenshot
                    ? 'bg-primary hover:bg-primary/90 text-white shadow-[0_0_20px_rgba(171,85,247,0.3)] hover:shadow-[0_0_30px_rgba(171,85,247,0.5)] hover:-translate-y-0.5'
                    : 'bg-white/5 text-gray-500 cursor-not-allowed border border-white/10'
                  }`}
                disabled={!screenshot}
              >
                Place Order
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div>
            <div className="bg-white/[0.02] border border-white/5 p-6 md:p-8 rounded-xl sticky top-28 backdrop-blur-sm">
              <h3 className="text-sm font-medium mb-6 text-gray-300 border-b border-white/10 pb-2">Order Summary</h3>

              <div className="space-y-4 mb-6 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {items.map(item => (
                  <div key={`${item.id}-${item.size}-${item.color}`} className="flex gap-4 items-center p-3 rounded-xl hover:bg-white/[0.03] transition-colors border border-transparent hover:border-white/5 group">
                    <div className="w-16 h-16 bg-white/5 rounded-lg overflow-hidden flex-shrink-0 p-2">
                      <img src={item.image} alt={item.name} className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-xs text-gray-200 line-clamp-1">{item.name}</h4>
                      <p className="text-[10px] text-muted-foreground mt-0.5 uppercase tracking-wider">{item.brand}</p>
                      {(item.size || item.color) && (
                        <div className="flex gap-2 mt-2">
                          {item.size && <span className="text-[9px] bg-white/10 px-1.5 py-0.5 rounded text-gray-300">EU {item.size}</span>}
                          {item.color && (
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-white/20 inline-block shadow-sm"
                              style={{ backgroundColor: item.color }}
                            />
                          )}
                        </div>
                      )}
                    </div>
                    <div className="text-right pl-2">
                      <p className="font-semibold text-xs text-primary">{item.price} EGP</p>
                      <p className="text-[10px] text-muted-foreground mt-1">Qty: {item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-white/10 pt-6 space-y-4">
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Subtotal</span>
                  <span className="font-medium text-gray-200">{cartTotal.toFixed(2)} EGP</span>
                </div>

                {/* Promo Code Section */}
                <div className="py-2">
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      placeholder="Enter promo code"
                      value={promoInput}
                      onChange={e => setPromoInput(e.target.value)}
                      disabled={!!appliedPromo}
                      className={`flex-1 bg-black/40 border rounded-lg px-3 py-2 text-xs focus:outline-none text-white uppercase transition-colors ${appliedPromo ? 'border-primary/50 text-primary bg-primary/5' : 'border-white/10 focus:border-primary/50'}`}
                    />
                    {appliedPromo ? (
                      <button 
                        onClick={() => {
                          setAppliedPromo(null);
                          setPromoInput('');
                          setPromoMessage({ text: '', isError: false });
                        }}
                        className="px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-xs font-medium transition-colors border border-red-500/20 shrink-0"
                      >
                        Remove
                      </button>
                    ) : (
                      <button 
                        onClick={() => {
                          if (!promoInput) return;
                          // If there's an email, pass it to validate if it's a voucher
                          const userEmail = user?.primaryEmailAddress?.emailAddress;
                          const res = validatePromo(promoInput, customerPhone, userEmail);
                          if (res.isValid) {
                            setAppliedPromo({ code: promoInput.toUpperCase(), discountValue: res.discountValue, type: res.type });
                            setPromoMessage({ text: res.message, isError: false });
                          } else {
                            setPromoMessage({ text: res.message, isError: true });
                          }
                        }}
                        className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-medium transition-colors border border-white/10 shrink-0"
                      >
                        Apply
                      </button>
                    )}
                  </div>
                  {promoMessage.text && (
                    <p className={`text-[10px] mt-1.5 flex items-center gap-1 ${promoMessage.isError ? 'text-red-400' : 'text-green-400'}`}>
                      {promoMessage.isError ? null : <CheckCircle2 size={10} />}
                      {promoMessage.text}
                    </p>
                  )}
                </div>

                {appliedPromo && (
                  <div className="flex justify-between text-xs text-primary font-medium bg-primary/5 p-2 rounded-lg border border-primary/10">
                    <span>Discount ({appliedPromo.code})</span>
                    <span>-{discountAmount.toFixed(2)} EGP</span>
                  </div>
                )}

                <div className="flex justify-between text-xs text-gray-400">
                  <span>Shipping ({shippingOption})</span>
                  <span className="font-medium text-gray-200">{shippingCost} EGP</span>
                </div>

                <div className="flex justify-between items-end mt-4 pt-4 border-t border-white/10 text-white">
                  <div>
                    <span className="text-base font-bold">Total</span>
                    <p className="text-[9px] text-gray-500 mt-1 uppercase tracking-wider">Including VAT</p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-primary">{finalTotal.toFixed(2)} EGP</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
