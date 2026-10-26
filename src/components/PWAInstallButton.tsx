'use client';

import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { triggerHaptic } from '../utils/haptics';
import { Download, Smartphone, X, Share } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Si ya corre en modo app nativa instalada, no mostramos el botón
  if (isInstalled) {
    return null;
  }

  // Flujo para Chromium, Android y Escritorio
  if (isInstallable) {
    return (
      <button
        onClick={() => {
          triggerHaptic('selection');
          install();
        }}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900/40 hover:bg-rose-100/80 dark:hover:bg-rose-900/60 shadow-2xs transition-all active:scale-95 cursor-pointer min-h-[36px]"
      >
        <Smartphone className="w-3.5 h-3.5 text-rose-500" />
        <span>Instalar App</span>
      </button>
    );
  }

  // Flujo guiado para iOS Safari
  if (isIOS) {
    return (
      <>
        <button
          onClick={() => {
            triggerHaptic('light');
            setShowIOSGuide(true);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-stone-700 dark:text-stone-300 bg-white/80 dark:bg-stone-800/80 border border-stone-200/80 dark:border-white/10 hover:bg-stone-100 dark:hover:bg-stone-700 shadow-2xs transition-all active:scale-95 cursor-pointer min-h-[36px]"
        >
          <Download className="w-3.5 h-3.5 text-rose-500" />
          <span>Instalar en iPhone</span>
        </button>

        <AnimatePresence>
          {showIOSGuide && (
            <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-2xs">
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 50 }}
                className="w-full max-w-sm rounded-t-3xl sm:rounded-3xl bg-[#faf7f2] dark:bg-[#1a171c] p-6 shadow-2xl border-t sm:border border-stone-200 dark:border-white/10 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))]"
              >
                <div className="w-12 h-1.5 bg-stone-300 dark:bg-stone-700 rounded-full mx-auto mb-4 sm:hidden" />

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-5 h-5 text-rose-500" />
                    <h3 className="text-base font-serif font-medium text-stone-900 dark:text-white">
                      Instalar en tu iPhone o iPad
                    </h3>
                  </div>
                  <button
                    onClick={() => setShowIOSGuide(false)}
                    className="p-1 rounded-lg text-stone-400 hover:text-stone-900 dark:hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <ol className="space-y-3 text-xs text-stone-600 dark:text-stone-300">
                  <li className="flex items-start gap-2.5">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold text-[10px]">
                      1
                    </span>
                    <span>
                      Toca el botón <strong>Compartir</strong> (
                      <Share className="inline w-3.5 h-3.5 text-rose-500 mx-0.5" />) en la barra
                      inferior de Safari.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold text-[10px]">
                      2
                    </span>
                    <span>
                      Desplázate hacia abajo y selecciona <strong>Agregar a pantalla de inicio</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold text-[10px]">
                      3
                    </span>
                    <span>
                      Toca <strong>Agregar</strong> en la esquina superior derecha para disfrutarla a
                      pantalla completa.
                    </span>
                  </li>
                </ol>

                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="mt-6 w-full rounded-xl bg-stone-900 dark:bg-stone-100 py-2.5 text-xs font-semibold text-white dark:text-stone-900 hover:bg-stone-800 dark:hover:bg-white transition-colors min-h-[44px]"
                >
                  Entendido
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </>
    );
  }

  return null;
};

export default PWAInstallButton;
