import React from 'react';
import { CartItem } from '../types';
import { formatRupiah } from '../constants';
import { Minus, Plus, Trash2 } from 'lucide-react';

interface CartItemRowProps {
  item: CartItem;
  onAdd: () => void;
  onRemove: () => void;
}

const CartItemRow: React.FC<CartItemRowProps> = ({ item, onAdd, onRemove }) => {
  return (
    <div className="group flex items-center gap-3 p-4 bg-white border border-slate-100 rounded-xl mb-3 shadow-sm hover:shadow-md hover:border-emerald-100 transition-all duration-300 ease-[cubic-bezier(0.25,0.8,0.25,1)]">
      
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-slate-800 text-sm truncate">{item.name}</h4>
        <div className="text-xs text-slate-500 mt-1 font-medium">
          {formatRupiah(item.price)}
        </div>
      </div>
      
      <div className="flex flex-col items-end gap-1">
        <div className="font-bold text-emerald-700 text-sm">
          {formatRupiah(item.price * item.qty)}
        </div>
        
        <div className="flex items-center gap-1 bg-slate-50 rounded-lg p-1 border border-slate-200">
          <button 
            onClick={(e) => { e.stopPropagation(); onRemove(); }}
            className={`w-6 h-6 flex items-center justify-center rounded-md transition-colors tap-effect ${item.qty === 1 ? 'text-rose-500 hover:bg-rose-100' : 'text-slate-600 hover:bg-white hover:shadow-sm'}`}
          >
            {item.qty === 1 ? <Trash2 size={12} /> : <Minus size={12} />}
          </button>
          
          <span className="text-xs font-bold w-6 text-center text-slate-700 animate-pop key={item.qty}">{item.qty}</span>
          
          <button 
            onClick={(e) => { e.stopPropagation(); onAdd(); }}
            className="w-6 h-6 flex items-center justify-center rounded-md text-slate-600 hover:bg-white hover:shadow-sm hover:text-emerald-600 transition-colors tap-effect"
          >
            <Plus size={12} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartItemRow;