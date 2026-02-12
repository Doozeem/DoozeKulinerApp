import React from 'react';
import { X, Printer, CheckCircle, Download } from 'lucide-react';
import { CartItem, Order } from '../types';
import ReceiptPrint from './ReceiptPrint';

interface ReceiptPreviewModalProps {
  orderData: {
    cart: CartItem[];
    subtotal: number;
    discount: number;
    total: number;
    cash: number;
    change: number;
    date: string;
    orderId: string;
    paymentMethod: 'cash' | 'qris';
  };
  onClose: () => void;
  onConfirm: () => void;
  isProcessing: boolean;
}

const ReceiptPreviewModal: React.FC<ReceiptPreviewModalProps> = ({ 
  orderData, onClose, onConfirm, isProcessing 
}) => {
  
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm transition-opacity duration-300" onClick={onClose} />
      
      <div className="bg-slate-100 rounded-2xl shadow-2xl w-full max-w-lg relative z-10 flex flex-col max-h-[90vh] animate-pop overflow-hidden">
        
        {/* Header */}
        <div className="bg-white px-6 py-4 border-b border-slate-200 flex justify-between items-center">
          <div>
            <h3 className="font-bold text-lg text-slate-800">Review Pesanan</h3>
            <p className="text-xs text-slate-500">Pastikan data transaksi sudah benar</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors tap-effect">
            <X size={20} />
          </button>
        </div>

        {/* Preview Area */}
        <div className="flex-1 overflow-y-auto p-6 flex justify-center bg-slate-200/50">
           <div className="shadow-xl rounded-sm overflow-hidden transform transition-all duration-300 hover:scale-[1.01]">
              <ReceiptPrint 
                {...orderData} 
                id="preview-receipt" // Distinct ID for the preview instance
                className=""
              />
           </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-white p-5 border-t border-slate-200 flex gap-3">
          <button 
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-colors tap-effect"
          >
            Batal
          </button>
          <button 
            onClick={onConfirm}
            disabled={isProcessing}
            className="flex-[2] py-3 px-4 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed tap-effect"
          >
            {isProcessing ? (
               <span className="animate-pulse">Memproses...</span>
            ) : (
               <>
                 <Printer size={18} />
                 <span>Cetak & Selesai</span>
               </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReceiptPreviewModal;