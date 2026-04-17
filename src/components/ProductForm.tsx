import React, { useState } from 'react';
import { ScanResult, Product } from '../types';
import { Calendar, Package, Hash, Check, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { format, isBefore, isAfter, addMonths } from 'date-fns';

interface ProductFormProps {
  initialData: ScanResult;
  onConfirm: (product: Product) => void;
  onCancel: () => void;
}

export default function ProductForm({ initialData, onConfirm, onCancel }: ProductFormProps) {
  const [formData, setFormData] = useState<ScanResult>(initialData);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    let status: Product['status'] = 'valid';
    const expiry = new Date(formData.expiryDate);
    const now = new Date();
    const soon = addMonths(now, 3);

    if (isNaN(expiry.getTime())) {
    } else if (isBefore(expiry, now)) {
      status = 'expired';
    } else if (isBefore(expiry, soon)) {
      status = 'expiring-soon';
    }

    const newProduct: Product = {
      id: crypto.randomUUID(),
      ...formData,
      scannedAt: new Date().toISOString(),
      status
    };

    onConfirm(newProduct);
  };

  return (
    <motion.div 
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="bg-bg w-full max-w-lg border border-subtle shadow-[0_30px_60px_-12px_rgba(0,0,0,0.25)] relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-1 bg-accent" />
      
      <div className="p-10 lg:p-12">
        <div className="flex justify-between items-start mb-10">
           <div>
              <div className="editorial-label text-accent">Verification Registry</div>
              <h2 className="font-serif text-4xl lg:text-5xl leading-none uppercase tracking-tighter">OCR Log</h2>
           </div>
           <div className="text-right">
              <div className="editorial-label">Auth.ID</div>
              <div className="font-mono text-[10px] text-gray-400">#RX-{Math.random().toString(36).substring(7).toUpperCase()}</div>
           </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-8">
            <div className="group border-b border-subtle focus-within:border-accent transition-colors pb-2">
              <label className="editorial-label text-[9px] group-focus-within:text-accent">Product Designation</label>
              <input 
                type="text"
                required
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-transparent font-serif text-2xl outline-none py-2"
                placeholder="Product Name"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
              <div className="group border-b border-subtle focus-within:border-accent transition-colors pb-2">
                <label className="editorial-label text-[9px] group-focus-within:text-accent">Expiry Protocol</label>
                <input 
                  type="date"
                  required
                  value={formData.expiryDate}
                  onChange={e => setFormData({ ...formData, expiryDate: e.target.value })}
                  className="w-full bg-transparent font-serif text-xl outline-none py-2 cursor-pointer"
                />
              </div>
              <div className="group border-b border-subtle focus-within:border-accent transition-colors pb-2">
                <label className="editorial-label text-[9px] group-focus-within:text-accent">Manufacturing Code</label>
                <input 
                  type="date"
                  value={formData.manufactureDate || ''}
                  onChange={e => setFormData({ ...formData, manufactureDate: e.target.value })}
                  className="w-full bg-transparent font-serif text-xl outline-none py-2 cursor-pointer"
                />
              </div>
            </div>

            <div className="group border-b border-subtle focus-within:border-accent transition-colors pb-2">
              <label className="editorial-label text-[9px] group-focus-within:text-accent">Serial / Batch Designation</label>
              <input 
                type="text"
                value={formData.batchNumber || ''}
                onChange={e => setFormData({ ...formData, batchNumber: e.target.value })}
                className="w-full bg-transparent font-serif text-xl outline-none py-2"
                placeholder="Batch No."
              />
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row gap-4">
            <button
              type="submit"
              className="flex-1 bg-ink text-white px-8 py-5 text-xs font-bold uppercase tracking-[2px] hover:bg-black transition-all shadow-xl active:scale-[0.98]"
            >
              Authorize Registry
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="px-8 py-5 text-xs font-bold uppercase tracking-[2px] text-gray-400 hover:text-ink transition-colors border border-subtle"
            >
              Abort Session
            </button>
          </div>
        </form>
      </div>

      <div className="px-10 py-4 bg-subtle/30 border-t border-subtle flex justify-between items-center text-[8px] font-mono text-gray-400 uppercase tracking-widest">
         <span>Hardware Identification Active</span>
         <span>Node: Alpha-1 // Core: GenAI.Vision</span>
      </div>
    </motion.div>
  );
}


