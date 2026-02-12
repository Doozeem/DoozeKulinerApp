import { MenuItem } from './types';

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 1,
    name: 'Nasi Goreng',
    price: 15000,
    category: 'food',
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=500&q=80',
    stock: 50
  },
  {
    id: 2,
    name: 'Mie Rebus',
    price: 12000,
    category: 'food',
    image: 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=500&q=80',
    stock: 50
  },
  {
    id: 3,
    name: 'Ayam Geprek',
    price: 18000,
    category: 'food',
    image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=500&q=80',
    stock: 25
  },
  {
    id: 4,
    name: 'Es Teh Manis',
    price: 4000,
    category: 'drink',
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80',
    stock: 100
  },
  {
    id: 5,
    name: 'Kopi Hitam',
    price: 5000,
    category: 'drink',
    image: 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=500&q=80',
    stock: 40
  },
  {
    id: 6,
    name: 'Kerupuk',
    price: 2000,
    category: 'snack',
    image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=500&q=80',
    stock: 10
  }
];

export const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};