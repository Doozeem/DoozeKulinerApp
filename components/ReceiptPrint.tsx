import React from 'react';
import { CartItem } from '../types';
import { formatRupiah } from '../constants';
import { Store, MapPin, Phone, ChefHat, Sparkles } from 'lucide-react';

interface ReceiptPrintProps {
  cart: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  cash: number;
  change: number;
  date: string;
  orderId: string;
  paymentMethod?: 'cash' | 'qris';
  id?: string;
  className?: string;
}

const ReceiptPrint: React.FC<ReceiptPrintProps> = ({ 
  cart, subtotal, discount, total, cash, change, date, orderId, paymentMethod = 'cash', id = "printable-receipt", className = ""
}) => {
  return (
    <div id={id} className={`bg-white text-slate-900 font-mono-receipt text-xs leading-relaxed max-w-[80mm] mx-auto ${className}`}>
      {/* Paper texture effect for visual preview only */}
      <div className="p-6 bg-white relative">
        
        {/* Header */}
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="mb-2 relative">
             <ChefHat className="text-emerald-600" size={48} strokeWidth={2} />
             <Sparkles className="text-orange-400 absolute -top-1 -right-4" size={20} fill="currentColor" />
          </div>
          <h1 className="text-xl font-bold tracking-wider uppercase mb-1">DOOZE KULINER</h1>
          <div className="flex items-center justify-center gap-1 text-[10px] text-slate-500">
            <MapPin size={10} />
            <span>Jl. Rasa Nusantara No. 88, JKS</span>
          </div>
          <div className="flex items-center justify-center gap-1 text-[10px] text-slate-500">
            <Phone size={10} />
            <span>021-555-9999</span>
          </div>
        </div>

        {/* Order Meta */}
        <div className="mb-4 pb-4 border-b-2 border-dashed border-slate-300">
          <div className="flex justify-between text-[10px] text-slate-500 uppercase">
            <span>TANGGAL</span>
            <span>{date}</span>
          </div>
          <div className="flex justify-between text-[10px] text-slate-500 uppercase mt-1">
            <span>ORDER ID</span>
            <span className="font-bold text-slate-800">{orderId}</span>
          </div>
          <div className="flex justify-between text-[10px] text-slate-500 uppercase mt-1">
            <span>KASIR</span>
            <span>ADMIN 01</span>
          </div>
        </div>

        {/* Items */}
        <div className="flex flex-col gap-3 mb-4 pb-4 border-b-2 border-dashed border-slate-300">
          {cart.map((item) => (
            <div key={item.id}>
              <div className="font-bold text-sm mb-1">{item.name}</div>
              <div className="flex justify-between items-end">
                <div className="text-slate-500">
                  {item.qty} x {formatRupiah(item.price)}
                </div>
                <div className="font-medium">
                  {formatRupiah(item.price * item.qty)}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="flex flex-col gap-2 text-sm mb-6">
          <div className="flex justify-between text-slate-500">
            <span>Subtotal</span>
            <span>{formatRupiah(subtotal)}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-emerald-600">
              <span>Diskon</span>
              <span>-{formatRupiah(discount)}</span>
            </div>
          )}
          
          <div className="my-2 border-t-2 border-slate-800 pt-2">
            <div className="flex justify-between text-base font-bold">
              <span>TOTAL</span>
              <span>{formatRupiah(total)}</span>
            </div>
          </div>

          <div className="flex justify-between items-center text-xs mt-1">
            <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600 uppercase font-bold">{paymentMethod === 'qris' ? 'QRIS' : 'TUNAI'}</span>
          </div>

          {paymentMethod === 'cash' && (
            <>
              <div className="flex justify-between text-slate-500 mt-1">
                <span>Tunai</span>
                <span>{formatRupiah(cash)}</span>
              </div>
              <div className="flex justify-between text-slate-800 font-bold mt-1">
                <span>Kembali</span>
                <span>{formatRupiah(change)}</span>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="text-center">
          <p className="text-slate-500 text-[10px] mb-4">Terima kasih atas kunjungan Anda!<br/>Barang yang sudah dibeli tidak dapat ditukar.</p>
          
          {/* Mock Barcode */}
          <div className="h-12 bg-slate-100 flex items-center justify-center gap-1 overflow-hidden opacity-50">
             {[...Array(20)].map((_, i) => (
               <div key={i} className={`h-full bg-slate-900 ${Math.random() > 0.5 ? 'w-1' : 'w-0.5'}`}></div>
             ))}
          </div>
          <p className="text-[8px] text-slate-400 mt-1 font-mono">{orderId}</p>
        </div>

        {/* Zigzag Bottom Effect (CSS) */}
        <div className="absolute -bottom-2 left-0 w-full h-4 bg-transparent bg-[radial-gradient(circle,transparent_50%,#fff_50%)] bg-[length:10px_10px] rotate-180"></div>
      </div>
    </div>
  );
};

export default ReceiptPrint;