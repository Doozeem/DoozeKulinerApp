import React, { useState } from 'react';
import { X, Save, Image as ImageIcon } from 'lucide-react';
import { MenuItem } from '../types';

interface AddMenuModalProps {
  onClose: () => void;
  onAdd: (item: MenuItem) => void;
}

const AddMenuModal: React.FC<AddMenuModalProps> = ({ onClose, onAdd }) => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('20');
  const [category, setCategory] = useState<'food' | 'drink' | 'snack'>('food');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) return;

    const newItem: MenuItem = {
      id: Date.now(),
      name,
      price: parseInt(price.replace(/\D/g, '')),
      category: 'custom',
      image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80', // Default placeholder
      stock: parseInt(stock.replace(/\D/g, '')) || 0
    };

    onAdd(newItem);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300" onClick={onClose} />
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative z-10 overflow-hidden animate-pop">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h3 className="font-bold text-lg text-slate-800">Tambah Menu Baru</h3>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200 text-slate-500 transition-colors tap-effect">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="animate-fade-up delay-100">
            <label className="block text-sm font-medium text-slate-700 mb-1">Nama Menu</label>
            <input 
              type="text" 
              required
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
              placeholder="Contoh: Pisang Goreng Keju"
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4 animate-fade-up delay-200">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Harga (Rp)</label>
              <input 
                type="number" 
                required
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                placeholder="15000"
                value={price}
                onChange={e => setPrice(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Stok Awal</label>
              <input 
                type="number" 
                required
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                placeholder="20"
                value={stock}
                onChange={e => setStock(e.target.value)}
              />
            </div>
          </div>

          <div className="animate-fade-up delay-300">
            <label className="block text-sm font-medium text-slate-700 mb-1">Kategori (Default)</label>
            <select 
              className="w-full px-4 py-2 border border-slate-200 rounded-lg bg-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
            >
              <option value="food">Makanan</option>
              <option value="drink">Minuman</option>
              <option value="snack">Camilan</option>
            </select>
            <p className="text-xs text-slate-400 mt-1">*Menu custom akan masuk ke tab 'Semua'</p>
          </div>

          <div className="pt-4 animate-fade-up delay-300">
            <button 
              type="submit"
              className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all flex justify-center items-center gap-2 shadow-lg shadow-emerald-200 tap-effect"
            >
              <Save size={18} />
              Simpan Menu
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddMenuModal;