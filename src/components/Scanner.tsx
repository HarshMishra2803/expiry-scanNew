import React, { useRef, useCallback, useState } from 'react';
import Webcam from 'react-webcam';
import { Camera, X, RefreshCw, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ScannerProps {
  onCapture: (base64Image: string) => void;
  onClose: () => void;
}

const videoConstraints = {
  width: 1280,
  height: 720,
  facingMode: "environment"
};

export default function Scanner({ onCapture, onClose }: ScannerProps) {
  const webcamRef = useRef<Webcam>(null);
  const [isCapturing, setIsCapturing] = useState(false);

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setIsCapturing(true);
      onCapture(imageSrc);
    }
  }, [webcamRef, onCapture]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-bg flex flex-col items-center justify-center p-4 lg:p-12"
    >
      <div className="relative w-full max-w-2xl aspect-video rounded-none overflow-hidden bg-black shadow-2xl border border-subtle">
        <Webcam
          audio={false}
          ref={webcamRef}
          screenshotFormat="image/jpeg"
          videoConstraints={videoConstraints}
          className="h-full w-full object-cover grayscale opacity-80"
          mirrored={false}
          imageSmoothing={true}
          forceScreenshotSourceSize={false}
          disablePictureInPicture={true}
          onUserMedia={() => {}}
          onUserMediaError={() => {}}
          screenshotQuality={0.92}
        />
        
        {/* Scanning Animation UI */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Target Corners */}
          <div className="absolute inset-[10%] border border-white/5">
             <div className="absolute -top-1 -left-1 w-8 h-8 border-t-2 border-l-2 border-accent" />
             <div className="absolute -top-1 -right-1 w-8 h-8 border-t-2 border-r-2 border-accent" />
             <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-2 border-l-2 border-accent" />
             <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-2 border-r-2 border-accent" />
          </div>
          
          {/* Scanning Line with Glow */}
          <motion.div 
            animate={{ top: ['0%', '100%', '0%'] }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="absolute left-0 right-0 h-[3px] bg-accent z-10 shadow-[0_0_20px_var(--color-accent)] opacity-80"
          />

          {/* HUD Data Labels */}
          <div className="absolute top-8 left-8 flex flex-col gap-1">
             <div className="editorial-label text-white/40 tracking-[4px]">Detection.Core</div>
             <div className="font-mono text-[10px] text-accent">AZ-9022 // ACTIVE</div>
          </div>

          <div className="absolute top-8 right-8 text-right flex flex-col gap-1">
             <div className="editorial-label text-white/40 tracking-[4px]">Coordinate.sys</div>
             <div className="font-mono text-[10px] text-white/60">X: 192.44 // Y: 88.10</div>
          </div>
          
          <div className="absolute bottom-12 left-12 right-12 flex justify-between items-end bg-black/40 backdrop-blur-md p-6 border border-white/10 glass-pane">
            <div className="flex flex-col">
              <div className="editorial-label text-white/60 mb-1">OCR Status</div>
              <div className="font-serif italic text-white text-xl tracking-tight">Acquiring markers...</div>
            </div>
            <div className="flex flex-col items-end gap-2">
               <div className="w-10 h-10 border border-white/20 flex items-center justify-center">
                 <Zap className="w-5 h-5 text-accent animate-pulse" />
               </div>
               <div className="editorial-label text-success tracking-[1px] text-[8px]">Core: CV.Vision // 98.4%</div>
            </div>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="absolute top-8 right-8 p-3 bg-white hover:bg-bg text-ink shadow-lg transition-colors border border-subtle"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="mt-12 flex flex-col items-center gap-6">
        <button
          onClick={capture}
          disabled={isCapturing}
          className="group bg-ink text-white px-12 py-5 text-xs font-bold uppercase tracking-[2px] hover:bg-black transition-all disabled:opacity-50 flex items-center gap-4"
        >
          {isCapturing ? (
            <RefreshCw className="w-5 h-5 animate-spin" />
          ) : (
            <Camera className="w-5 h-5" />
          )}
          Capture & Authenticate
        </button>
        <p className="font-serif italic text-gray-400">Align package within detection frame</p>
      </div>
    </motion.div>
  );
}

