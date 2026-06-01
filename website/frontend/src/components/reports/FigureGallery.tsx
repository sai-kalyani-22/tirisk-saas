"use client";
import { useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

interface Figure { src: string; alt: string; }
interface Props { figures: Figure[]; currentIndex: number; onClose: () => void; onPrev: () => void; onNext: () => void; }

export default function FigureGallery({ figures, currentIndex, onClose, onPrev, onNext }: Props) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); if (e.key === "ArrowLeft") onPrev(); if (e.key === "ArrowRight") onNext(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose, onPrev, onNext]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)" }}
      onClick={onClose}>
      <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
        transition={{ type: "spring", stiffness: 300, damping: 28 }}
        className="card rounded-2xl overflow-hidden w-full max-w-4xl"
        onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: "1px solid var(--divider)" }}>
          <p className="text-sm text-fore2">{currentIndex + 1} / {figures.length} — {figures[currentIndex].alt}</p>
          <button onClick={onClose} className="p-1.5 rounded-lg text-fore2 hover:text-fore hover:elevated transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <div className="relative w-full h-96 md:h-[32rem] elevated">
          <AnimatePresence mode="wait">
            <motion.div key={figures[currentIndex].src} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }} className="absolute inset-0">
              <Image src={figures[currentIndex].src} alt={figures[currentIndex].alt} fill className="object-contain p-4" unoptimized />
            </motion.div>
          </AnimatePresence>
        </div>
        {figures.length > 1 && (
          <div className="flex items-center justify-center gap-4 px-6 py-4" style={{ borderTop: "1px solid var(--divider)" }}>
            <button onClick={onPrev} disabled={currentIndex === 0} className="p-2 rounded-lg card text-fore2 hover:text-fore disabled:opacity-30 transition-colors"><ChevronLeft className="w-5 h-5" /></button>
            <div className="flex gap-1.5">{figures.map((_, i) => <div key={i} className={`w-1.5 h-1.5 rounded-full transition-colors ${i === currentIndex ? "bg-accent-violet" : "bg-gray-300 dark:bg-gray-600"}`} />)}</div>
            <button onClick={onNext} disabled={currentIndex === figures.length - 1} className="p-2 rounded-lg card text-fore2 hover:text-fore disabled:opacity-30 transition-colors"><ChevronRight className="w-5 h-5" /></button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
