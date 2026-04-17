import React from 'react';
import { Product } from '../types';
import { Calendar, Trash2, AlertCircle, CheckCircle2, Clock, Package, Hash } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';

interface InventoryListProps {
  products: Product[];
  onDelete: (id: string) => void;
}

export default function InventoryList({ products, onDelete }: InventoryListProps) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 bg-subtle rounded-none flex items-center justify-center mb-6">
          <Package className="w-8 h-8 text-ink opacity-20" />
        </div>
        <h3 className="font-serif text-2xl uppercase mb-2">Registry Empty</h3>
        <p className="font-serif text-gray-500 italic max-w-[200px]">
          Live identification active. Scan package to begin logging.
        </p>
      </div>
    );
  }

  const getStatusDisplay = (status: Product['status']) => {
    switch (status) {
      case 'expired':
        return {
          classes: 'text-accent border-accent/20',
          label: 'Flagged: Expired'
        };
      case 'expiring-soon':
        return {
          classes: 'text-warning border-warning/20',
          label: 'Alert: Expiring'
        };
      default:
        return {
          classes: 'text-success border-success/20',
          label: 'Status: Valid'
        };
    }
  };

  return (
    <div className="space-y-12">
      <AnimatePresence mode='popLayout'>
        {products.map((product) => {
          const status = getStatusDisplay(product.status);
          return (
            <motion.div
              key={product.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="group relative border-b border-subtle pb-8"
            >
              <div className="flex justify-between items-start mb-4">
                <span className={`editorial-label text-[10px] tracking-[1px] ${status.classes}`}>
                  {status.label}
                </span>
                <button 
                  onClick={() => onDelete(product.id)}
                  className="p-1 text-gray-300 hover:text-accent transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <h4 className="font-serif text-2xl lg:text-3xl leading-none mb-6 group-hover:text-accent transition-colors">
                {product.name}
              </h4>
              
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <span className="editorial-label text-[9px]">Expiry Date</span>
                  <div className="font-serif text-lg">
                    {format(new Date(product.expiryDate), 'MMM yyyy').toUpperCase()}
                  </div>
                </div>
                {product.batchNumber && (
                   <div>
                    <span className="editorial-label text-[9px]">Batch No.</span>
                    <div className="font-serif text-lg truncate">
                      {product.batchNumber}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

