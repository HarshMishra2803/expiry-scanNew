/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Camera, Plus, History, Settings, Search, LayoutGrid, List, Upload, FileUp, 
  Activity, BarChart3, Database, ShieldCheck, Zap, AlertCircle, Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, differenceInDays, startOfDay } from 'date-fns';
import Scanner from './components/Scanner';
import InventoryList from './components/InventoryList';
import ProductForm from './components/ProductForm';
import { Product, ScanResult } from './types';
import { analyzeProductImage } from './services/geminiService';

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [analyzingImage, setAnalyzingImage] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [scanVerdict, setScanVerdict] = useState<{ name: string; status: Product['status']; expiryDate: string } | null>(null);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('expiritrack_inventory');
    if (saved) {
      try {
        setProducts(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load inventory", e);
      }
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('expiritrack_inventory', JSON.stringify(products));
  }, [products]);

  const handleCapture = async (base64Image: string) => {
    setIsScanning(false);
    setAnalyzingImage(base64Image);
    setError(null);
    setScanVerdict(null); // Clear previous verdict
    
    try {
      const result = await analyzeProductImage(base64Image);
      setScanResult(result);
    } catch (err: any) {
      setError(err.message || 'Analysis failed. Please try again.');
    } finally {
      setAnalyzingImage(null);
    }
  };

  const handleConfirm = (product: Product) => {
    setProducts(prev => [product, ...prev]);
    setScanResult(null);
    setScanVerdict({ name: product.name, status: product.status, expiryDate: product.expiryDate });
  };

  const verdictIcon = scanVerdict ? (
    scanVerdict.status === 'expired' ? <AlertCircle className="w-12 h-12" /> : 
    scanVerdict.status === 'expiring-soon' ? <Clock className="w-12 h-12" /> : <ShieldCheck className="w-12 h-12" />
  ) : null;

  const handleDelete = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const expiringCount = products.filter(p => p.status === 'expiring-soon').length;
  const expiredCount = products.filter(p => p.status === 'expired').length;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleCapture(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-bg text-ink lg:grid lg:grid-cols-[80px_1fr_400px] lg:grid-rows-[1fr_200px] overflow-x-hidden">
      {/* Editorial Sidebar */}
      <aside className="hidden lg:flex flex-col items-center py-10 gap-10 border-r border-subtle bg-white z-20">
        <div className="font-serif font-black text-2xl -rotate-90 origin-center whitespace-nowrap mb-16 tracking-tighter">P.SIGHT</div>
        
        <nav className="flex flex-col gap-8">
          <button className="p-3 bg-ink text-white rounded shadow-xl transition-all"><LayoutGrid className="w-5 h-5" /></button>
          <button className="p-3 text-gray-300 hover:text-ink transition-all"><Activity className="w-5 h-5" /></button>
          <button className="p-3 text-gray-300 hover:text-ink transition-all"><Database className="w-5 h-5" /></button>
          <button className="p-3 text-gray-300 hover:text-ink transition-all"><BarChart3 className="w-5 h-5" /></button>
        </nav>

        <div className="mt-auto flex flex-col gap-6">
          <div className="flex flex-col gap-2 px-2">
            <div className="editorial-label text-[7px] text-gray-400">Node Data</div>
            <div className="w-full h-1 bg-subtle" />
            <div className="w-full h-1 bg-ink" />
            <div className="w-2/3 h-1 bg-subtle" />
          </div>
          <button className="p-3 text-gray-300 hover:text-ink transition-all"><Settings className="w-5 h-5" /></button>
          <div className="w-8 h-8 rounded-full bg-subtle border border-gray-100" />
        </div>
      </aside>

      {/* Hero / Main Area */}
      <main className="p-6 lg:p-16 flex flex-col gap-10 lg:grid-column-2 min-h-screen lg:min-h-0 overflow-y-auto bg-bg relative">
        <header className="flex justify-between items-start lg:mb-4">
          <div className="flex items-center gap-3">
             <div className="editorial-label text-accent mb-0">Computer Vision Detection Mode</div>
             <div className="h-px w-12 bg-subtle" />
             <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-success rounded-full animate-pulse" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-success">Live Node: Alpha-1</span>
             </div>
          </div>
          <button className="lg:hidden p-2 text-ink">
            <Settings className="w-5 h-5" />
          </button>
        </header>

        <section className="flex flex-col gap-8 mb-4 max-w-4xl">
          <div className="flex flex-col gap-1">
            <h1 className="editorial-title uppercase">Computer</h1>
            <h1 className="editorial-title uppercase">Vision</h1>
            <h1 className="editorial-title uppercase text-accent">Analysis.</h1>
          </div>
          
          <p className="font-serif text-2xl lg:text-3xl text-gray-600 leading-tight">
            Sophisticated pharmaceutical marker identification and OCR verification. Empowering automated Med-Inventory with zero-latency detection.
          </p>
          
          <div className="mt-8 flex flex-col sm:flex-row gap-6">
            <button 
              onClick={() => setIsScanning(true)}
              className="bg-ink text-white px-10 py-5 text-xs font-bold uppercase tracking-[3px] hover:scale-[1.02] transition-all flex items-center justify-center gap-4 shadow-[0_20px_40px_rgba(0,0,0,0.15)] group"
            >
              <Camera className="w-5 h-5 group-hover:rotate-12 transition-transform" />
              Initialize Scan
            </button>
            <label className="bg-white text-ink border border-ink/10 px-10 py-5 text-xs font-bold uppercase tracking-[3px] hover:bg-gray-50 transition-all flex items-center justify-center gap-4 shadow-sm cursor-pointer whitespace-nowrap">
              <Upload className="w-5 h-5" />
              Upload Source
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleFileUpload}
              />
            </label>
          </div>
        </section>

        {/* Feature Grid / Activity Overlay */}
        <section className="hidden xl:grid grid-cols-2 gap-8 mt-12 mb-16 opacity-80 hover:opacity-100 transition-opacity">
           <div className="p-8 border border-subtle border-dashed rounded-none flex items-start gap-4">
              <ShieldCheck className="w-6 h-6 text-accent mt-1" />
              <div>
                 <div className="editorial-label">Verification Core</div>
                 <p className="font-serif text-sm leading-relaxed text-gray-500">Cross-referencing scanned data against global pharmaceutical databases for Batch and Expiry consistency.</p>
              </div>
           </div>
           <div className="p-8 border border-subtle border-dashed rounded-none flex items-start gap-4">
              <Zap className="w-6 h-6 text-warning mt-1" />
              <div>
                 <div className="editorial-label">Low Latency Analysis</div>
                 <p className="font-serif text-sm leading-relaxed text-gray-500">Optimized image processing pipeline using Computer Vision core for sub-second recognition of clinical text.</p>
              </div>
           </div>
        </section>

        {/* Stats Section in Grid column 2 (bottom on mobile) */}
        <footer className="mt-auto hidden lg:block border-t border-subtle pt-8">
          <div className="flex gap-12">
            <div className="flex flex-col">
              <span className="editorial-label">Total Inventory</span>
              <span className="font-serif text-3xl font-light">{products.length}</span>
            </div>
            <div className="flex flex-col border-l border-subtle pl-8">
              <span className="editorial-label">Flagged Items</span>
              <span className="font-serif text-3xl font-light text-warning">{expiringCount}</span>
            </div>
            <div className="flex flex-col border-l border-subtle pl-8">
              <span className="editorial-label">Expired Found</span>
              <span className="font-serif text-3xl font-light text-accent">{expiredCount}</span>
            </div>
          </div>
        </footer>
      </main>

      {/* Data Pane / Inventory Side panel */}
      <aside className="relative border-t lg:border-t-0 lg:border-l border-subtle bg-white p-6 lg:p-12 overflow-y-auto lg:h-screen sticky top-0 group/panel">
        <div className="absolute top-0 right-0 p-12 pointer-events-none opacity-5">
           <div className="font-mono text-[40px] font-black leading-none break-all max-w-[100px]">0101010110010101010</div>
        </div>

        <div className="flex justify-between items-center mb-10">
          <div className="editorial-label mb-0">Live Registry Logs</div>
          <div className="flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
             <span className="text-[9px] font-bold uppercase text-gray-400 tracking-widest">Active Sync</span>
          </div>
        </div>
        
        <InventoryList products={products} onDelete={handleDelete} />
      </aside>

      {/* Mobile Stats (Only visible on mobile) */}
      <div className="lg:hidden bg-white border-t border-subtle p-6 grid grid-cols-3 gap-4 sticky bottom-0 z-30">
        <div className="flex flex-col items-center">
          <span className="editorial-label text-[8px]">Scan Count</span>
          <span className="font-serif text-xl">{products.length}</span>
        </div>
        <div className="flex flex-col items-center border-x border-subtle">
           <span className="editorial-label text-[8px]">Flagged</span>
           <span className="font-serif text-xl text-warning">{expiringCount}</span>
        </div>
        <div className="flex flex-col items-center">
           <span className="editorial-label text-[8px]">Expired</span>
           <span className="font-serif text-xl text-accent">{expiredCount}</span>
        </div>
      </div>

      {/* Overlay Modals */}
      <AnimatePresence>
        {isScanning && (
          <Scanner onCapture={handleCapture} onClose={() => setIsScanning(false)} />
        )}

        {analyzingImage && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center p-8 text-center"
          >
            <div className="relative w-48 h-48 mb-8 border border-subtle">
              <motion.div 
                animate={{ top: ['0%', '100%', '0%'] }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                className="absolute left-0 right-0 h-0.5 bg-accent z-10 shadow-[0_0_10px_var(--color-accent)]"
              />
              <img src={analyzingImage} className="w-full h-full object-cover grayscale opacity-30" />
            </div>
            <div className="editorial-label text-accent mb-2">Computer Vision Processing</div>
            <h3 className="font-serif text-2xl uppercase tracking-tighter">Analyzing Meds...</h3>
          </motion.div>
        )}

        {scanResult && (
          <div className="fixed inset-0 z-[70] bg-ink/30 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
            <ProductForm 
              initialData={scanResult} 
              onConfirm={handleConfirm} 
              onCancel={() => setScanResult(null)} 
            />
          </div>
        )}

        {scanVerdict && (
          <div className="fixed inset-0 z-[100] bg-ink/60 backdrop-blur-xl flex items-center justify-center p-6">
            <motion.div 
              initial={{ scale: 0.5, opacity: 0, rotateY: 90 }}
              animate={{ scale: 1, opacity: 1, rotateY: 0 }}
              exit={{ scale: 1.2, opacity: 0 }}
              transition={{ type: 'spring', damping: 15 }}
              className={`bg-bg w-full max-w-md border-4 shadow-[0_60px_120px_-20px_rgba(0,0,0,0.6)] overflow-hidden relative ${
                scanVerdict.status === 'expired' ? 'border-accent' : 
                scanVerdict.status === 'expiring-soon' ? 'border-warning' : 'border-success'
              }`}
            >
              <motion.div 
                animate={{ top: ['-10%', '110%'] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className={`absolute left-0 right-0 h-10 opacity-10 blur-xl ${
                  scanVerdict.status === 'expired' ? 'bg-accent' : 
                  scanVerdict.status === 'expiring-soon' ? 'bg-warning' : 'bg-success'
                }`}
              />
              
              <div className="p-12 text-center flex flex-col items-center relative z-10">
                <motion.div 
                  initial={{ rotate: -180, scale: 0 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring' }}
                  className={`w-24 h-24 mb-8 flex items-center justify-center border-2 rounded-full ${
                    scanVerdict.status === 'expired' ? 'border-accent text-accent bg-accent/5' : 
                    scanVerdict.status === 'expiring-soon' ? 'border-warning text-warning bg-warning/5' : 'border-success text-success bg-success/5'
                  }`}
                >
                  {verdictIcon}
                </motion.div>

                <div className="editorial-label mb-2 tracking-[6px] opacity-60">Final Registry Verdict</div>
                <h3 className="font-serif text-5xl mb-4 uppercase tracking-tighter leading-none italic">{scanVerdict.name}</h3>
                
                <div className={`inline-block px-4 py-1 mb-4 text-[10px] font-bold uppercase tracking-[2px] border ${
                  scanVerdict.status === 'expired' ? 'border-accent text-accent bg-accent/10' : 
                  scanVerdict.status === 'expiring-soon' ? 'border-warning text-warning bg-warning/10' : 'border-success text-success bg-success/10'
                }`}>
                  {scanVerdict.status === 'expired' ? 'Critical Hazard: Expired' : 
                   scanVerdict.status === 'expiring-soon' ? 'Warning: Shelf-Life Minimal' : 'Validated: Safe for Distribution'}
                </div>

                <div className={`editorial-label text-[10px] mb-8 opacity-70 ${
                   scanVerdict.status === 'expired' ? 'text-accent' : 
                   scanVerdict.status === 'expiring-soon' ? 'text-warning' : 'text-success'
                }`}>
                  {(() => {
                    const days = differenceInDays(startOfDay(new Date(scanVerdict.expiryDate)), startOfDay(new Date()));
                    if (days < 0) return `DECOMMISSION LOG // EXPIRED ${Math.abs(days)} DAYS AGO`;
                    if (days === 0) return `IMMEDIATE ACTION // EXPIRES TODAY`;
                    return `VERIFIED // EXPIRES IN ${days} DAYS`;
                  })()}
                </div>

                <button 
                  onClick={() => setScanVerdict(null)}
                  className="group relative w-full overflow-hidden"
                >
                  <div className="absolute inset-0 bg-accent translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                  <div className="relative z-10 bg-ink text-white py-5 text-sm font-bold uppercase tracking-[4px] hover:text-white transition-colors border border-ink">
                    Acknowledged
                  </div>
                </button>
              </div>
              
              <div className="px-10 py-4 bg-subtle/50 border-t border-subtle flex justify-between items-center">
                <span className="text-[7px] font-mono text-gray-400 uppercase tracking-[2px]">Log Ref: {Math.random().toString(36).substring(7).toUpperCase()}</span>
                <div className="flex gap-1">
                   <div className="w-1 h-1 bg-ink opacity-20" />
                   <div className="w-1 h-1 bg-ink opacity-20" />
                   <div className="w-1 h-1 bg-ink" />
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {error && (
          <div className="fixed top-8 left-6 right-6 z-[80] max-w-sm mx-auto">
            <motion.div 
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -50, opacity: 0 }}
              className="bg-accent text-white p-6 rounded-none shadow-2xl flex items-center justify-between"
            >
              <div>
                 <div className="editorial-label text-white/60 mb-1">System Alert</div>
                 <p className="font-serif text-lg leading-tight">{error}</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}


