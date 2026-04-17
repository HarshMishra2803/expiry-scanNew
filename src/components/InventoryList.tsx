import React from 'react';
import { Product } from '../types';
import { Calendar, Trash2, AlertCircle, CheckCircle2, Clock, Package, Hash } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, differenceInDays, startOfDay } from 'date-fns';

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
              
              <div className="grid grid-cols-2 gap-8 mb-4">
                <div>
                  <span className="editorial-label text-[9px]">Expiry Date</span>
                  <div className="font-serif text-lg">
                    {format(new Date(product.expiryDate), 'MMM yyyy').toUpperCase()}
                  </div>
                  <div className={`text-[10px] font-mono mt-1 ${
                    product.status === 'expired' ? 'text-accent' : 
                    product.status === 'expiring-soon' ? 'text-warning' : 'text-success'
                  }`}>
                    {(() => {
                      const days = differenceInDays(startOfDay(new Date(product.expiryDate)), startOfDay(new Date()));
                      if (days < 0) return `EXPIRED ${Math.abs(days)} DAYS AGO`;
                      if (days === 0) return `EXPIRES TODAY`;
                      return `EXPIRES IN ${days} DAYS`;
                    })()}
                  </div>
                  
                  {/* Semantic Progress Bar */}
                  <div className="mt-4 h-0.5 w-full bg-subtle relative overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: (() => {
                        const totalLife = differenceInDays(new Date(product.expiryDate), new Date(product.scannedAt));
                        const remainingLife = differenceInDays(new Date(product.expiryDate), new Date());
                        if (totalLife <= 0) return '100%';
                        const percentage = Math.max(0, Math.min(100, (1 - remainingLife / totalLife) * 100));
                        return `${percentage}%`;
                      })() }}
                      className={`absolute top-0 left-0 h-full ${
                        product.status === 'expired' ? 'bg-accent' : 
                        product.status === 'expiring-soon' ? 'bg-warning' : 'bg-success'
                      }`}
                    />
                  </div>
                </div>
                <div>
                  <span className="editorial-label text-[9px]">Logged at</span>
                  <div className="font-mono text-[9px] text-gray-400">
                    {format(new Date(product.scannedAt), 'yyyy.MM.dd // HH:mm:ss')}
                  </div>
                </div>
              </div>

              {product.batchNumber && (
                <div className="inline-block border border-dashed border-subtle px-3 py-1">
                   <span className="editorial-label text-[8px] inline-block mr-2 opacity-50">Batch</span>
                   <span className="font-mono text-[10px] leading-none">{product.batchNumber}</span>
                </div>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

