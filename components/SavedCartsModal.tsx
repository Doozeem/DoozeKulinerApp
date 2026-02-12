import React from 'react';
import { X, PauseCircle, PlayCircle, Trash2, Clock } from 'lucide-react';
import { SavedCart } from '../types';
import { formatRupiah } from '../constants';

interface SavedCartsModalProps {
  savedCarts: SavedCart[];
  onClose: () => void;
  onRestore: (cart: SavedCart) => void;
  onDelete: (id: string) => void;
}

const SavedCartsModal: React.FC<SavedCartsModalProps> = ({ savedCarts, onClose, onRestore, onDelete }) => {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300" onClick={onClose} />
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg relative z-10 flex flex-col max-h-[80vh] animate-pop">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
          <div className="flex items-center gap-2">
            <PauseCircle className="text-orange-500" size={20} />
            <h3 className="font-bold text-lg text-slate-800">Pesanan Disimpan (Held)</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200 text-slate-500 transition-colors tap-effect">
            <X size={20} />
          </button>
        </div>
        
        <div className="overflow-y-auto p-6 bg-slate-50/50 flex-1">
          {savedCarts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-slate-400 animate-fade-up">
              <PauseCircle size={48} className="mb-3 opacity-20" />
              <p>Tidak ada pesanan yang disimpan.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {savedCarts.map((cart, index) => {
                 const total = cart.items.reduce((acc, item) => acc + (item.price * item.qty), 0);
                 
                 return (
                  <div key={cart.id} style={{ animationDelay: `${index * 50}ms` }} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-orange-200 transition-all flex justify-between items-center group animate-fade-up">
                    <div className="flex-1 min-w-0 mr-4">
                      <div className="flex items-center gap-2 mb-1">
                         <span className="font-bold text-slate-800 truncate">{cart.customerName || 'Pelanggan'}</span>
                         <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium">Held</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                        <Clock size={12} />
                        {new Date(cart.date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                      <div className="text-sm text-slate-600 truncate">
                        {cart.items.length} Item • Total: <span className="font-bold text-emerald-600">{formatRupiah(total)}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => onDelete(cart.id)}
                        className="p-2.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors tap-effect"
                        title="Hapus"
                      >
                        <Trash2 size={18} />
                      </button>
                      <button 
                        onClick={() => onRestore(cart)}
                        className="p-2.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-lg transition-all shadow-sm flex items-center gap-2 font-bold text-sm tap-effect"
                      >
                        <PlayCircle size={18} /> Proses
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SavedCartsModal;