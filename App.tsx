import React, { useState, useMemo, useEffect } from 'react';
import { ShoppingCart, RefreshCw, Printer, Search, Calculator, ChefHat, LayoutGrid, Coffee, UtensilsCrossed, Cookie, ChevronDown, History, PlusCircle, Percent, PauseCircle, PlayCircle, QrCode, Banknote, Wallet, Save, Store, Sparkles } from 'lucide-react';
import { MENU_ITEMS, formatRupiah } from './constants';
import { MenuItem, CartItem, Order, SavedCart } from './types';
import MenuCard from './components/MenuCard';
import CartItemRow from './components/CartItemRow';
import ReceiptPrint from './components/ReceiptPrint';
import ReceiptPreviewModal from './components/ReceiptPreviewModal';
import AddMenuModal from './components/AddMenuModal';
import HistoryModal from './components/HistoryModal';
import SavedCartsModal from './components/SavedCartsModal';
import Toast, { ToastMessage, ToastType } from './components/Toast';

function App() {
  // --- STATE WITH PERSISTENCE ---
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    const saved = localStorage.getItem('dooze_menu');
    return saved ? JSON.parse(saved) : MENU_ITEMS;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('dooze_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [savedCarts, setSavedCarts] = useState<SavedCart[]>(() => {
    const saved = localStorage.getItem('dooze_saved_carts');
    return saved ? JSON.parse(saved) : [];
  });

  const [history, setHistory] = useState<Order[]>(() => {
    const saved = localStorage.getItem('dooze_history');
    return saved ? JSON.parse(saved) : [];
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  
  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'qris'>('cash');
  const [cashReceived, setCashReceived] = useState<string>('');
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  
  // Logic State
  const [reprintOrder, setReprintOrder] = useState<Order | null>(null);
  const [pendingOrder, setPendingOrder] = useState<any | null>(null); // For preview before confirm
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'food' | 'drink' | 'snack' | 'custom'>('all');
  
  const [orderId, setOrderId] = useState(() => {
     return localStorage.getItem('dooze_last_order_id') || 'ORD-0001';
  });
  
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // UI States
  const [showMobileCart, setShowMobileCart] = useState(false);
  const [showAddMenuModal, setShowAddMenuModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showSavedCartsModal, setShowSavedCartsModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  // --- PERSISTENCE EFFECTS ---
  useEffect(() => localStorage.setItem('dooze_menu', JSON.stringify(menuItems)), [menuItems]);
  useEffect(() => localStorage.setItem('dooze_cart', JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem('dooze_saved_carts', JSON.stringify(savedCarts)), [savedCarts]);
  useEffect(() => localStorage.setItem('dooze_history', JSON.stringify(history)), [history]);
  useEffect(() => localStorage.setItem('dooze_last_order_id', orderId), [orderId]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // --- TOAST LOGIC ---
  const showToast = (message: string, type: ToastType = 'info') => {
    const newToast: ToastMessage = { id: Date.now(), message, type };
    setToasts((prev) => [...prev, newToast]);
  };

  const removeToast = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // --- LOGIC ---
  const generateNextOrderId = () => {
    const currentNum = parseInt(orderId.split('-')[1]);
    const nextId = `ORD-${(currentNum + 1).toString().padStart(4, '0')}`;
    setOrderId(nextId);
  };

  const handleAddNewItem = (newItem: MenuItem) => {
    setMenuItems(prev => [newItem, ...prev]);
    setShowAddMenuModal(false);
    setSelectedCategory('all');
    showToast(`Menu "${newItem.name}" berhasil ditambahkan`, 'success');
  };

  // STOCK CHECK LOGIC
  const getCartQty = (itemId: number) => {
    return cart.find(i => i.id === itemId)?.qty || 0;
  };

  const addToCart = (item: MenuItem) => {
    const currentQtyInCart = getCartQty(item.id);
    
    if (currentQtyInCart >= item.stock) {
      showToast(`Stok "${item.name}" tidak mencukupi!`, 'error');
      return;
    }

    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const removeFromCart = (id: number) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === id);
      if (existing && existing.qty > 1) {
        return prev.map((i) =>
          i.id === id ? { ...i, qty: i.qty - 1 } : i
        );
      }
      return prev.filter((i) => i.id !== id);
    });
  };

  const resetCart = () => {
    if (cart.length === 0) return;
    if (window.confirm('Apakah Anda yakin ingin mereset keranjang?')) {
      clearCartState();
      showToast('Keranjang berhasil dikosongkan', 'info');
    }
  };

  const clearCartState = () => {
    setCart([]);
    setCashReceived('');
    setDiscountPercent(0);
    setPaymentMethod('cash');
    setShowMobileCart(false);
    setPendingOrder(null);
  };

  // --- HOLD ORDER LOGIC ---
  const handleHoldOrder = () => {
    if (cart.length === 0) return;
    const note = prompt("Masukan nama pelanggan / catatan (Opsional):") || `Order #${savedCarts.length + 1}`;
    
    const newSavedCart: SavedCart = {
      id: Date.now().toString(),
      items: [...cart],
      customerName: note,
      date: new Date()
    };

    setSavedCarts(prev => [newSavedCart, ...prev]);
    clearCartState();
    showToast('Pesanan berhasil disimpan!', 'success');
  };

  const handleRestoreCart = (savedCart: SavedCart) => {
    if (cart.length > 0) {
      if(!window.confirm("Keranjang saat ini tidak kosong. Timpa dengan pesanan yang disimpan?")) return;
    }
    
    // Check stock availability before restoring
    let stockIssue = false;
    savedCart.items.forEach(cartItem => {
       const product = menuItems.find(p => p.id === cartItem.id);
       if(product && cartItem.qty > product.stock) stockIssue = true;
    });

    if(stockIssue) {
       showToast("Beberapa item di pesanan tersimpan melebihi stok saat ini.", "warning");
    }

    setCart(savedCart.items);
    setSavedCarts(prev => prev.filter(c => c.id !== savedCart.id));
    setShowSavedCartsModal(false);
    setShowMobileCart(true);
    showToast('Pesanan berhasil dikembalikan', 'success');
  };

  // --- REPRINT & DOWNLOAD LOGIC ---
  const handleReprint = (order: Order) => {
    setReprintOrder(order);
    showToast('Mencetak struk arsip...', 'info');
    // Allow React to render the receipt with new data before printing
    setTimeout(() => {
      window.print();
      // Reset after printing logic is triggered
      setTimeout(() => setReprintOrder(null), 500);
    }, 100);
  };

  const handleDownloadPdf = async (order: Order) => {
    // 1. Set data to be rendered in receipt component
    setReprintOrder(order);
    showToast('Sedang membuat PDF...', 'info');

    // 2. Wait for React to render the DOM
    await new Promise(resolve => setTimeout(resolve, 200));

    const element = document.getElementById('printable-receipt');
    if (!element) {
      showToast('Gagal menemukan elemen struk', 'error');
      setReprintOrder(null);
      return;
    }

    // 3. Make visible for capture (temporarily remove 'hidden' class)
    const originalClasses = element.className;
    element.classList.remove('hidden');
    
    const opt = {
      margin:       0,
      filename:     `Struk-${order.id}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'mm', format: 'a6', orientation: 'portrait' }
    };

    try {
      // @ts-ignore - html2pdf is loaded via CDN script in index.html
      await window.html2pdf().set(opt).from(element).save();
      showToast('Struk berhasil didownload', 'success');
    } catch (error) {
      console.error('Download error:', error);
      showToast('Gagal mendownload PDF', 'error');
    } finally {
      // 4. Hide again and reset state
      element.className = originalClasses;
      setReprintOrder(null);
    }
  };

  // Calculations
  const subtotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  }, [cart]);

  const discountAmount = (subtotal * discountPercent) / 100;
  const grandTotal = subtotal - discountAmount;
  const totalQty = useMemo(() => cart.reduce((acc, item) => acc + item.qty, 0), [cart]);
  
  const cashValue = parseInt(cashReceived.replace(/\D/g, '') || '0', 10);
  const change = paymentMethod === 'qris' ? 0 : cashValue - grandTotal;

  // --- PAYMENT FLOW START ---
  const handleInitiatePayment = () => {
    if (cart.length === 0) return;
    if (paymentMethod === 'cash' && change < 0) {
      showToast('Uang pembayaran kurang!', 'error');
      return;
    }

    // Prepare pending order data
    const orderData = {
      cart: [...cart],
      subtotal: subtotal,
      discount: discountAmount,
      total: grandTotal,
      cash: paymentMethod === 'qris' ? grandTotal : cashValue,
      change: change,
      date: new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      orderId: orderId,
      paymentMethod: paymentMethod
    };

    setPendingOrder(orderData);
    setShowPreviewModal(true);
  };

  const handleConfirmPayment = async () => {
    setIsProcessingPayment(true);
    
    // Simulate delay for effect
    await new Promise(resolve => setTimeout(resolve, 800));

    // 1. Save to History
    const newOrder: Order = {
      id: pendingOrder.orderId,
      date: new Date().toISOString(),
      items: pendingOrder.cart,
      subtotal: pendingOrder.subtotal,
      discount: pendingOrder.discount,
      total: pendingOrder.total,
      paymentMethod: pendingOrder.paymentMethod,
      cashReceived: pendingOrder.cash,
      change: pendingOrder.change
    };

    setHistory(prev => [newOrder, ...prev]);

    // 2. Reduce Stock
    setMenuItems(prev => prev.map(item => {
       const cartItem = cart.find(c => c.id === item.id);
       if (cartItem) {
         return { ...item, stock: Math.max(0, item.stock - cartItem.qty) };
       }
       return item;
    }));

    showToast('Transaksi Berhasil! Mencetak...', 'success');
    
    // 3. Print
    window.print();
    
    setIsProcessingPayment(false);
    setShowPreviewModal(false);
    
    // 4. Reset
    setTimeout(() => {
      clearCartState();
      generateNextOrderId();
    }, 500);
  };

  // Determine what data to send to the hidden receipt printer (used for Reprint/Download)
  // Logic: If Reprinting, use that. If Pending Confirmation (and we just clicked Print in modal), use pending. 
  // If nothing, use current cart (though it won't be printed).
  const receiptData = useMemo(() => {
    if (reprintOrder) {
      return {
        cart: reprintOrder.items,
        subtotal: reprintOrder.subtotal,
        discount: reprintOrder.discount,
        total: reprintOrder.total,
        cash: reprintOrder.cashReceived,
        change: reprintOrder.change,
        date: new Date(reprintOrder.date).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
        orderId: reprintOrder.id,
        paymentMethod: reprintOrder.paymentMethod
      };
    }
    
    if (pendingOrder) {
      return pendingOrder;
    }

    // Default Fallback
    return {
      cart: cart,
      subtotal: subtotal,
      discount: discountAmount,
      total: grandTotal,
      cash: paymentMethod === 'qris' ? grandTotal : cashValue,
      change: change,
      date: currentTime.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      orderId: orderId,
      paymentMethod: paymentMethod
    };
  }, [reprintOrder, pendingOrder, cart, subtotal, discountAmount, grandTotal, cashValue, change, currentTime, orderId, paymentMethod]);

  const handleCashInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '');
    setCashReceived(val);
  };

  const filteredMenu = useMemo(() => {
    return menuItems.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory, menuItems]);

  const categories = [
    { id: 'all', label: 'Semua', icon: LayoutGrid },
    { id: 'food', label: 'Makanan', icon: UtensilsCrossed },
    { id: 'drink', label: 'Minuman', icon: Coffee },
    { id: 'snack', label: 'Camilan', icon: Cookie },
  ];

  return (
    <div className="flex flex-col md:flex-row h-screen bg-slate-100 overflow-hidden font-sans text-slate-800">
      
      {/* Toast Container */}
      <Toast toasts={toasts} removeToast={removeToast} />

      {/* LEFT PANEL: MENU AREA */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative w-full md:w-auto transition-all duration-500 ease-in-out">
        
        {/* Modern Header */}
        <header className="bg-white px-4 md:px-6 py-4 shadow-sm z-20 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4 animate-fade-up">
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
            <div className="flex items-center gap-3 pl-1 tap-effect cursor-pointer group">
              <div className="relative transform transition-transform group-hover:rotate-6">
                <div className="absolute inset-0 bg-emerald-200 rounded-full blur-lg opacity-40 group-hover:opacity-60 transition-opacity"></div>
                <ChefHat className="text-emerald-600 drop-shadow-sm relative z-10" size={46} strokeWidth={2} />
                <Sparkles className="text-orange-400 absolute -top-1 -right-3 animate-pulse z-20" size={22} fill="currentColor" />
              </div>
              <div className="ml-1 flex flex-col justify-center">
                <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none flex items-center gap-1">
                  Dooze
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Kuliner</span>
                </h1>
                <div className="h-1 w-12 bg-orange-400 rounded-full mt-1 ml-0.5 opacity-80"></div>
              </div>
            </div>
            
            {/* Mobile Header Actions */}
            <div className="flex sm:hidden gap-2">
                 <button 
                  onClick={() => setShowSavedCartsModal(true)}
                  className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg relative tap-effect"
                >
                  <PauseCircle size={24} />
                  {savedCarts.length > 0 && <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-orange-500 rounded-full border border-white animate-pop"></span>}
                </button>
                <button 
                  onClick={() => setShowHistoryModal(true)}
                  className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg relative tap-effect"
                >
                  <History size={24} />
                  {history.length > 0 && <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full border border-white animate-pop"></span>}
                </button>
            </div>
          </div>
          
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64 group">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors duration-300" size={18} />
              <input 
                type="text" 
                placeholder="Cari menu..." 
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-300 shadow-sm focus:bg-white"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Desktop Action Buttons */}
            <div className="hidden sm:flex gap-2">
              <button 
                onClick={() => setShowAddMenuModal(true)}
                className="p-2.5 bg-slate-50 text-slate-600 border border-slate-200 rounded-xl hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 transition-all duration-200 tap-effect"
                title="Tambah Menu"
              >
                <PlusCircle size={20} />
              </button>
              <button 
                onClick={() => setShowSavedCartsModal(true)}
                className="p-2.5 bg-slate-50 text-slate-600 border border-slate-200 rounded-xl hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 transition-all duration-200 relative tap-effect"
                title="Pesanan Disimpan"
              >
                <PauseCircle size={20} />
                {savedCarts.length > 0 && <span className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full border-2 border-white animate-pop"></span>}
              </button>
              <button 
                onClick={() => setShowHistoryModal(true)}
                className="p-2.5 bg-slate-50 text-slate-600 border border-slate-200 rounded-xl hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 transition-all duration-200 relative tap-effect"
                title="Riwayat Transaksi"
              >
                <History size={20} />
                {history.length > 0 && <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white animate-pop"></span>}
              </button>
            </div>
          </div>
        </header>

        {/* Category Tabs & Add Menu Button (Mobile) */}
        <div className="px-4 md:px-6 py-3 bg-white/80 backdrop-blur-md border-b border-slate-200 overflow-x-auto no-scrollbar flex items-center justify-between sticky top-0 z-10 animate-fade-up delay-100">
          <div className="flex gap-2 min-w-max">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all duration-300 border tap-effect ${
                    isActive 
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-200 scale-105' 
                      : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-600'
                  }`}
                >
                  <Icon size={14} />
                  {cat.label}
                </button>
              )
            })}
          </div>
           {/* Mobile Add Menu Button (Small) */}
           <button 
                onClick={() => setShowAddMenuModal(true)}
                className="sm:hidden ml-2 p-2 bg-emerald-100 text-emerald-700 rounded-lg tap-effect"
              >
                <PlusCircle size={18} />
            </button>
        </div>

        {/* Menu Grid */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth bg-slate-100/50">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-5 pb-32 md:pb-0 animate-fade-up delay-200">
            {filteredMenu.map((item, index) => (
              <div key={item.id} style={{ animationDelay: `${index * 50}ms` }} className="animate-pop">
                <MenuCard 
                  item={item} 
                  onAdd={addToCart} 
                />
              </div>
            ))}
            {filteredMenu.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center py-12 text-slate-400 animate-fade-up">
                <div className="bg-slate-200 p-6 rounded-full mb-4">
                  <Search size={32} className="text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-600">Menu tidak ditemukan</h3>
                <p className="text-sm text-slate-400">Coba kata kunci lain atau tambah menu baru.</p>
                <button 
                  onClick={() => setShowAddMenuModal(true)}
                  className="mt-4 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 tap-effect shadow-lg shadow-emerald-200"
                >
                  Tambah Menu Baru
                </button>
              </div>
            )}
          </div>
        </div>
        
        {/* Mobile Bottom Floating Bar */}
        {cart.length > 0 && !showMobileCart && (
          <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 z-40 bg-gradient-to-t from-white via-white to-transparent pt-8 animate-fade-up">
            <button
              onClick={() => setShowMobileCart(true)}
              className="w-full bg-slate-900 text-white p-4 rounded-2xl shadow-xl shadow-slate-300 flex justify-between items-center transform transition-all duration-300 tap-effect border border-slate-800 ring-2 ring-slate-900/10"
            >
              <div className="flex flex-col items-start">
                 <div className="flex items-center gap-2">
                    <span className="font-bold bg-emerald-500 text-white px-2 py-0.5 rounded-lg text-xs animate-pop">{totalQty} Item</span>
                    <span className="text-xs opacity-80 text-slate-300">Lihat Keranjang</span>
                 </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg">{formatRupiah(grandTotal)}</span>
                <ChevronDown className="rotate-180 text-emerald-500" size={20} />
              </div>
            </button>
          </div>
        )}
      </div>

      {/* RIGHT PANEL: CART & CHECKOUT (Responsive Drawer) */}
      <div 
        className={`
          fixed inset-x-0 bottom-0 z-50 flex flex-col bg-white shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] 
          md:relative md:inset-auto md:w-[380px] lg:w-[420px] md:shadow-2xl md:border-l md:border-slate-200 md:h-full
          transition-transform duration-500 cubic-bezier(0.32, 0.72, 0, 1)
          ${showMobileCart ? 'translate-y-0' : 'translate-y-[110%] md:translate-y-0'}
          rounded-t-[2rem] md:rounded-none
        `}
        style={{ height: showMobileCart ? '90vh' : 'auto' }} // Mobile drawer height
      >
        
        {/* Cart Header */}
        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-white shadow-sm md:shadow-none z-10 rounded-t-[2rem] md:rounded-none relative">
          {/* Mobile Handle for Drawer feel */}
          <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-12 h-1.5 bg-slate-200 rounded-full md:hidden"></div>

          <div className="flex items-center gap-3 mt-2 md:mt-0">
             {/* Mobile Close Button */}
            <button 
              onClick={() => setShowMobileCart(false)}
              className="md:hidden p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors tap-effect"
            >
              <ChevronDown size={24} />
            </button>
            
            <div>
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <ShoppingCart className="text-emerald-600" size={20} />
                Pesanan
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5 hidden md:block">ID: <span className="text-slate-600 font-mono">{orderId}</span></p>
            </div>
          </div>
          <div className="flex items-center gap-1 mt-2 md:mt-0">
            <button 
              onClick={handleHoldOrder}
              disabled={cart.length === 0}
              className="p-2.5 hover:bg-orange-50 rounded-xl text-slate-400 hover:text-orange-500 transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400 tap-effect"
              title="Tahan Pesanan"
            >
              <PauseCircle size={18} />
            </button>
            <button 
              onClick={resetCart}
              disabled={cart.length === 0}
              className="p-2.5 hover:bg-rose-50 rounded-xl text-slate-400 hover:text-rose-600 transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400 tap-effect"
              title="Reset Keranjang"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        {/* Cart List */}
        <div className="flex-1 overflow-y-auto p-5 bg-slate-50/50 md:h-full">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4 animate-fade-up">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center animate-pulse">
                <ShoppingCart size={32} className="text-slate-300" />
              </div>
              <div className="text-center px-6">
                <p className="font-medium text-slate-500">Keranjang Kosong</p>
                <p className="text-xs text-slate-400 mt-1">Pilih menu di sebelah kiri untuk memulai pesanan.</p>
                <button 
                  onClick={() => setShowMobileCart(false)}
                  className="md:hidden mt-6 w-full py-3 bg-white border border-slate-200 rounded-xl text-emerald-600 font-semibold text-sm shadow-sm tap-effect"
                >
                  Kembali ke Menu
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              {cart.map((item) => (
                <div key={item.id} className="animate-slide-in">
                  <CartItemRow 
                    item={item} 
                    onAdd={() => addToCart(item)}
                    onRemove={() => removeFromCart(item.id)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Payment & Action Section */}
        <div className="bg-white border-t border-slate-100 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] p-5 z-10 pb-8 md:pb-5">
          
          {/* Discount Section */}
          <div className="mb-4">
             <div className="flex items-center gap-2 mb-2">
                <Percent size={14} className="text-slate-400" />
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Diskon</span>
             </div>
             <div className="flex gap-2">
                {[0, 10, 20, 50].map(disc => (
                   <button
                    key={disc}
                    onClick={() => setDiscountPercent(disc)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition-all duration-200 tap-effect ${
                       discountPercent === disc 
                       ? 'bg-emerald-100 text-emerald-700 border-emerald-200 shadow-sm' 
                       : 'bg-white text-slate-500 border-slate-200 hover:border-emerald-200'
                    }`}
                   >
                      {disc === 0 ? '0%' : `${disc}%`}
                   </button>
                ))}
             </div>
          </div>

          <div className="space-y-2 mb-4">
            <div className="flex justify-between items-center text-slate-500 text-sm">
              <span>Subtotal</span>
              <span className="font-mono">{formatRupiah(subtotal)}</span>
            </div>
            {discountPercent > 0 && (
               <div className="flex justify-between items-center text-emerald-600 text-sm animate-fade-up">
                 <span>Diskon ({discountPercent}%)</span>
                 <span className="font-mono">-{formatRupiah(discountAmount)}</span>
               </div>
            )}
            <div className="flex justify-between items-end pt-2 border-t border-dashed border-slate-200">
              <span className="text-slate-800 font-bold text-lg">Total</span>
              <span className="text-3xl font-extrabold text-slate-800 tracking-tight transition-all duration-300">{formatRupiah(grandTotal)}</span>
            </div>
          </div>

          {/* Payment Method Switcher */}
          <div className="bg-slate-100 p-1 rounded-xl flex mb-4">
             <button
               onClick={() => setPaymentMethod('cash')}
               className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all duration-300 tap-effect ${paymentMethod === 'cash' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
             >
                <Banknote size={16} /> Tunai
             </button>
             <button
               onClick={() => setPaymentMethod('qris')}
               className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all duration-300 tap-effect ${paymentMethod === 'qris' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
             >
                <QrCode size={16} /> QRIS
             </button>
          </div>

          {/* Payment Input Area */}
          <div className="bg-slate-50 rounded-xl p-1.5 mb-5 border border-slate-200 min-h-[80px] flex flex-col justify-center overflow-hidden relative">
             {paymentMethod === 'cash' ? (
                <div className="relative animate-slide-in">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Calculator size={18} className="text-emerald-500" />
                  </div>
                  <input
                    type="text"
                    value={cashValue === 0 ? '' : cashValue.toLocaleString('id-ID')}
                    onChange={handleCashInput}
                    placeholder="Masukan Uang"
                    className="block w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-lg text-lg font-bold text-right text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all shadow-sm"
                  />
                  <div className={`flex justify-between items-center px-2 mt-2 transition-all duration-300 ${change < 0 ? 'opacity-50' : 'opacity-100'}`}>
                    <span className="text-xs font-bold text-slate-400 uppercase">Kembalian</span>
                    <span className={`text-sm font-bold ${change < 0 ? 'text-rose-500' : 'text-emerald-600'}`}>
                      {cashReceived ? formatRupiah(change > 0 ? change : 0) : '-'}
                    </span>
                  </div>
                </div>
             ) : (
                <div className="flex items-center justify-center gap-4 py-1 animate-slide-in">
                   <div className="bg-white p-2 rounded-lg border border-slate-200 shadow-sm">
                      <QrCode size={40} className="text-slate-800" />
                   </div>
                   <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-400 uppercase">Scan QRIS</span>
                      <span className="text-sm font-medium text-slate-600">Menunggu pembayaran...</span>
                   </div>
                </div>
             )}
          </div>

          <button
            onClick={handleInitiatePayment}
            disabled={cart.length === 0 || (paymentMethod === 'cash' && change < 0)}
            className={`w-full py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 font-bold text-white shadow-xl transition-all duration-200 transform tap-effect ${
              cart.length === 0 || (paymentMethod === 'cash' && change < 0)
                ? 'bg-slate-200 cursor-not-allowed shadow-none text-slate-400' 
                : 'bg-slate-900 hover:bg-slate-800 shadow-slate-300'
            }`}
          >
            <Printer size={18} />
            <span className="tracking-wide text-sm">
               {paymentMethod === 'qris' ? 'REVIEW & BAYAR' : 'REVIEW & BAYAR'}
            </span>
          </button>
        </div>
      </div>

      {/* Hidden Receipt Component - used for Reprint/Download/Hidden Printing */}
      <ReceiptPrint 
        cart={receiptData.cart}
        subtotal={receiptData.subtotal}
        discount={receiptData.discount}
        total={receiptData.total}
        cash={receiptData.cash}
        change={receiptData.change}
        date={receiptData.date}
        orderId={receiptData.orderId}
        paymentMethod={receiptData.paymentMethod}
        className="hidden" // Ensure this one is hidden from UI but available for DOM access
      />

      {/* Modals - Wrapped with simple animation classes in their files, but container transitions handled here or within modal logic */}
      {showAddMenuModal && (
        <AddMenuModal 
          onClose={() => setShowAddMenuModal(false)} 
          onAdd={handleAddNewItem} 
        />
      )}

      {showHistoryModal && (
        <HistoryModal 
          history={history} 
          onClose={() => setShowHistoryModal(false)}
          onReprint={handleReprint}
          onDownload={handleDownloadPdf}
        />
      )}

      {showSavedCartsModal && (
        <SavedCartsModal
          savedCarts={savedCarts}
          onClose={() => setShowSavedCartsModal(false)}
          onRestore={handleRestoreCart}
          onDelete={(id) => setSavedCarts(prev => prev.filter(c => c.id !== id))}
        />
      )}

      {/* Preview Modal */}
      {showPreviewModal && pendingOrder && (
        <ReceiptPreviewModal 
          orderData={pendingOrder}
          onClose={() => setShowPreviewModal(false)}
          onConfirm={handleConfirmPayment}
          isProcessing={isProcessingPayment}
        />
      )}
    </div>
  );
}

export default App;