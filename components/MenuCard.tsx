import React from 'react';
import { MenuItem } from '../types';
import { formatRupiah } from '../constants';
import { Plus, Package } from 'lucide-react';

interface MenuCardProps {
  item: MenuItem;
  onAdd: (item: MenuItem) => void;
}

const MenuCard: React.FC<MenuCardProps> = ({ item, onAdd }) => {
  const isOutOfStock = item.stock <= 0;
  const isLowStock = item.stock > 0 && item.stock <= 5;

  return (
    <div 
      onClick={() => !isOutOfStock && onAdd(item)}
      className={`group bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-full relative transition-all duration-300 tap-effect
        ${isOutOfStock ? 'opacity-70 cursor-not-allowed grayscale' : 'hover:shadow-xl cursor-pointer hover:-translate-y-1'}`}
    >
      <div className="relative h-40 overflow-hidden">
        <img 
          src={item.image} 
          alt={item.name} 
          className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.25,0.8,0.25,1)] group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute top-3 left-3">
          <span className="backdrop-blur-md bg-white/90 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-slate-700 shadow-sm">
            {item.category === 'food' ? 'Makanan' : item.category === 'drink' ? 'Minuman' : 'Camilan'}
          </span>
        </div>
        
        {/* Stock Badge */}
        <div className="absolute top-3 right-3">
           {isOutOfStock ? (
             <span className="bg-rose-500 text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm animate-pop">
               Habis
             </span>
           ) : (
             <span className={`px-2 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 shadow-sm transition-colors duration-300 ${isLowStock ? 'bg-orange-100 text-orange-700' : 'bg-slate-800/60 text-white backdrop-blur-md'}`}>
               <Package size={10} />
               {item.stock}
             </span>
           )}
        </div>

        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
        
        {/* Mobile touch ripple visual feedback (simplified via CSS) */}
        <div className="absolute inset-0 bg-emerald-500/0 active:bg-emerald-500/10 transition-colors duration-100 md:hidden" />
      </div>
      
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex-grow">
          <h3 className="font-bold text-slate-800 text-lg leading-tight mb-2 group-hover:text-emerald-600 transition-colors duration-300">{item.name}</h3>
        </div>
        
        <div className="mt-4 flex justify-between items-end">
          <div className="flex flex-col">
            <span className="text-xs text-slate-400 font-medium mb-0.5">Harga</span>
            <span className="font-bold text-emerald-600 text-xl">{formatRupiah(item.price)}</span>
          </div>
          
          <button 
            disabled={isOutOfStock}
            className={`p-2.5 rounded-xl transition-all duration-200 shadow-sm ${
              isOutOfStock 
                ? 'bg-slate-200 text-slate-400' 
                : 'bg-slate-50 text-emerald-600 hover:bg-emerald-600 hover:text-white group-hover:shadow-md active:scale-90 active:bg-emerald-700'
            }`}
          >
            <Plus size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MenuCard;