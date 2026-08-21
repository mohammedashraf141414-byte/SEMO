import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Order } from '../context/OrdersContext';

interface ThermalInvoiceProps {
  order: Order | null;
}

export default function ThermalInvoice({ order }: ThermalInvoiceProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!order || !mounted) return null;

  const originalTotal = order.total;
  const discountPerc = order.discountPercentage || 0;
  const discountAmount = originalTotal * (discountPerc / 100);
  const shippingCost = order.shippingMethod === 'fast' ? 150 : 50;
  const finalTotal = (originalTotal - discountAmount) + shippingCost;

  const invoiceContent = (
    <div className="hidden print:flex w-full bg-white text-black p-4 font-mono text-xs absolute top-0 left-0 z-[999999] justify-center items-start min-h-screen">
      <style>{`
        @media print {
          @page { margin: 0; size: 80mm auto; }
          body, html { margin: 0; padding: 0; background: white !important; }
          #root { display: none !important; } /* Hide the entire application */
          * { color: black !important; text-shadow: none !important; box-shadow: none !important; border-color: black !important; }
        }
      `}</style>
      
      <div className="print-invoice-container w-[80mm] max-w-full">
        {/* Header Section */}
        <div className="flex flex-col items-center border-b-[2px] border-black border-dashed pb-4 mb-4 mt-4">
          {/* Logo */}
          <div className="flex items-center justify-center mb-1">
            <img src="/logo.svg" alt="SEMO" className="w-32 h-auto" style={{ filter: 'brightness(0)' }} />
          </div>
          <p className="text-[10px] text-center font-bold mt-2">ELEVATE YOUR STYLE</p>
          
          <div className="mt-3 text-center text-[10px]">
             <p>Cairo, Egypt</p>
             <p>Tel: +20 1012345678</p>
             <p>IG: @semo.store</p>
          </div>
        </div>

        {/* Order Details */}
        <div className="mb-4 text-[10px] uppercase font-bold space-y-1 border-b-[2px] border-black border-dashed pb-4">
          <div className="flex justify-between">
             <span>Order No:</span>
             <span>#{order.id.slice(0, 8)}</span>
          </div>
          <div className="flex justify-between">
             <span>Date:</span>
             <span>{new Date(order.date).toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
             <span>Customer:</span>
             <span className="text-right">{order.customerName || 'Guest'}</span>
          </div>
          <div className="flex justify-between">
             <span>Phone:</span>
             <span className="text-right">{order.customerPhone || 'N/A'}</span>
          </div>
          <div className="mt-2 pt-2 border-t border-black">
             <span>Shipping Address:</span>
             <p className="mt-1 font-normal lowercase capitalize-first leading-relaxed break-words">
                {order.shippingAddress}
             </p>
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-4">
           <table className="w-full text-left text-[10px] border-collapse border-2 border-black">
             <thead>
               <tr className="border-b-2 border-black bg-gray-100">
                 <th className="py-2 px-2 border-r-2 border-black w-[50%] font-bold">Item</th>
                 <th className="py-2 px-2 text-center border-r-2 border-black w-[20%] font-bold">Qty</th>
                 <th className="py-2 px-2 text-right w-[30%] font-bold">Price</th>
               </tr>
             </thead>
             <tbody>
               {order.items.map(item => (
                 <tr key={`${item.id}-${item.size}-${item.color}`} className="border-b border-black">
                   <td className="py-2 px-2 border-r-2 border-black">
                     <div className="font-bold leading-tight uppercase">{item.name}</div>
                     {(item.size || item.color) && (
                        <div className="text-[9px] mt-1 font-normal">
                           {item.size ? `Size: ${item.size}` : ''} {item.color ? `| Color: ${item.color}` : ''}
                        </div>
                     )}
                   </td>
                   <td className="py-2 px-2 text-center align-top font-bold border-r-2 border-black">{item.quantity}</td>
                   <td className="py-2 px-2 text-right align-top font-bold">{(item.price * item.quantity).toFixed(2)}</td>
                 </tr>
               ))}
             </tbody>
           </table>
        </div>

        {/* Totals Section */}
        <div className="space-y-1.5 text-right border-b-[2px] border-black border-dashed pb-4 mb-4 text-[10px]">
          <div className="flex justify-between">
             <span>Subtotal:</span>
             <span>{originalTotal.toFixed(2)} EGP</span>
          </div>
          {discountPerc > 0 && (
             <div className="flex justify-between font-bold">
                <span>Discount ({discountPerc}%):</span>
                <span>-{discountAmount.toFixed(2)} EGP</span>
             </div>
          )}
          <div className="flex justify-between font-bold">
             <span>Shipping:</span>
             <span>{shippingCost.toFixed(2)} EGP</span>
          </div>
          <div className="flex justify-between font-bold text-sm mt-2 pt-2 border-t-[2px] border-black">
             <span>TOTAL:</span>
             <span>{finalTotal.toFixed(2)} EGP</span>
          </div>
          
          <div className="flex justify-between mt-3 pt-2 border-t border-black text-[9px] uppercase">
             <span>Payment Method:</span>
             <span>{order.paymentMethod}</span>
          </div>
          <div className="flex justify-between text-[9px] uppercase">
             <span>Payment Status:</span>
             <span>{order.status === 'Cancelled' ? 'VOID' : (order.paymentScreenshot ? 'TRANSFER VERIFIED' : 'PENDING / COD')}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-[10px] space-y-2 mt-6">
          <p className="font-bold text-base uppercase tracking-widest">Thank You!</p>
          <p className="font-mono mt-4 text-xs font-bold uppercase">Order #{order.id.split('-')[0]}</p>
          
          <p className="mt-4 text-[9px] uppercase font-bold px-4">Returns accepted within 14 days with original receipt.</p>
        </div>
        
        {/* Extra space for the cutter */}
        <div className="h-12"></div>
      </div>
    </div>
  );

  return createPortal(invoiceContent, document.body);
}
