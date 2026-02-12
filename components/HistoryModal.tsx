import React, { useMemo } from 'react';
import { X, History, Calendar, TrendingUp, ShoppingBag, DollarSign, Printer, Download } from 'lucide-react';
import { Order } from '../types';
import { formatRupiah } from '../constants';

interface HistoryModalProps {
  history: Order[];
  onClose: () => void;
  onReprint: (order: Order) => void;
  onDownload: (order: Order) => void;
}

const HistoryModal: React.FC<HistoryModalProps> = ({ history, onClose, onReprint, onDownload }) => {
  
  // Analytics
  const analytics = useMemo(() => {
    const totalRevenue = history.reduce((acc, curr) => acc + curr.total, 0);
    const totalOrders = history.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    
    return { totalRevenue, totalOrders, avgOrderValue };
  }, [history]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300" onClick={onClose} />
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl relative z-10 flex flex-col max-h-[85vh] animate-pop">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
          <div className="flex items-center gap-2">
            <History className="text-emerald-600" size={20} />
            <h3 className="font-bold text-lg text-slate-800">Riwayat & Analitik</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200 text-slate-500 transition-colors tap-effect">
            <X size={20} />
          </button>
        </div>

        {/* Analytics Dashboard */}
        <div className="p-6 pb-2 bg-slate-50">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm animate-fade-up delay-100">
                 <div className="flex items-center gap-2 text-emerald-600 mb-1">
                    <DollarSign size={16} />
                    <span className="text-xs font-bold uppercase tracking-wider">Pendapatan</span>
                 </div>
                 <div className="text-xl font-bold text-slate-800">{formatRupiah(analytics.totalRevenue)}</div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm animate-fade-up delay-200">
                 <div className="flex items-center gap-2 text-blue-600 mb-1">
                    <ShoppingBag size={16} />
                    <span className="text-xs font-bold uppercase tracking-wider">Transaksi</span>
                 </div>
                 <div className="text-xl font-bold text-slate-800">{analytics.totalOrders} Order</div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm animate-fade-up delay-300">
                 <div className="flex items-center gap-2 text-orange-600 mb-1">
                    <TrendingUp size={16} />
                    <span className="text-xs font-bold uppercase tracking-wider">Rata-Rata</span>
                 </div>
                 <div className="text-xl font-bold text-slate-800">{formatRupiah(analytics.avgOrderValue)}</div>
              </div>
           </div>
        </div>
        
        <div className="overflow-y-auto p-6 bg-slate-50/50 flex-1">
          <div className="flex justify-between items-center mb-4">
             <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wide">Daftar Transaksi Terbaru</h4>
          </div>

          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-slate-400 animate-fade-up">
              <p>Belum ada data transaksi.</p>
            </div>
          ) : (
            <div className="space-y-3">
                {history.map((order, index) => (
                  <div key={order.id} style={{ animationDelay: `${index * 50 + 300}ms` }} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-emerald-200 transition-all animate-fade-up">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="font-mono text-xs font-bold bg-slate-100 px-2 py-1 rounded text-slate-600">{order.id}</span>
                        <div className="flex items-center gap-1 text-xs text-slate-400 mt-1">
                          <Calendar size={12} />
                          {new Date(order.date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                          <span className="mx-1">•</span>
                          <span className={`font-bold ${order.paymentMethod === 'qris' ? 'text-blue-500' : 'text-emerald-500'}`}>
                            {order.paymentMethod === 'qris' ? 'QRIS' : 'TUNAI'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right mr-2">
                          <div className="font-bold text-emerald-600">{formatRupiah(order.total)}</div>
                          {order.discount > 0 && <div className="text-xs text-rose-400 line-through">{formatRupiah(order.subtotal)}</div>}
                        </div>
                        <button 
                          onClick={() => onDownload(order)}
                          className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-emerald-100 hover:text-emerald-700 transition-colors tap-effect"
                          title="Download PDF"
                        >
                          <Download size={18} />
                        </button>
                        <button 
                          onClick={() => onReprint(order)}
                          className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 hover:text-slate-800 transition-colors tap-effect"
                          title="Cetak Struk"
                        >
                          <Printer size={18} />
                        </button>
                      </div>
                    </div>
                    
                    <div className="pt-2 border-t border-dashed border-slate-100">
                      <p className="text-xs text-slate-500 truncate">
                        {order.items.map(i => `${i.qty} ${i.name}`).join(', ')}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HistoryModal;