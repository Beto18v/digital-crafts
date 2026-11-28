'use client';

import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { coloringPages, ColoringPage } from '../data/pages';
import { ColoringCanvas, ColoringCanvasHandle } from './ColoringCanvas';
import { ColorPalette } from './ColorPalette';
import { Toolbar } from './Toolbar';
import { GallerySelector } from './GallerySelector';
import { Language } from '../types';
import { triggerHaptic } from '../utils/haptics';
import {
  ArrowLeft,
  Palette,
  Undo2,
  RotateCcw,
  Download,
  Images,
  X,
  Check,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

/**
 * Textos centralizados del estudio de pintura y lienzo interactivo.
 */
const TEXTOS = {
  espacioSubtitulo: 'Lienzo para Colorear Juntos',
  botonVolver: 'Volver al catálogo',
  paletaTitulo: 'Paleta de Acuarelas & Tonos',
  galeriaTitulo: 'Nuestras Láminas para Colorear',
  cerrar: 'Cerrar',
};

interface ColoringStudioProps {
  lang?: Language;
  onBackToHub?: () => void;
}

export const ColoringStudio: React.FC<ColoringStudioProps> = ({
  onBackToHub,
}) => {
  const [currentPage, setCurrentPage] = useState<ColoringPage>(coloringPages[0]);
  const [currentColor, setCurrentColor] = useState<string>('#c97a7e');
  const [canUndo, setCanUndo] = useState<boolean>(false);

  // Estados para Bottom Sheets móviles accesibles con el pulgar
  const [showColorSheet, setShowColorSheet] = useState<boolean>(false);
  const [showGallerySheet, setShowGallerySheet] = useState<boolean>(false);

  const canvasRef = useRef<ColoringCanvasHandle>(null);

  const handleUndo = () => {
    triggerHaptic('selection');
    canvasRef.current?.undo();
  };

  const handleClear = () => {
    triggerHaptic('medium');
    canvasRef.current?.clear();
  };

  const handleSave = () => {
    triggerHaptic('success');
    canvasRef.current?.saveImage();
  };

  const handleSelectColor = (color: string) => {
    triggerHaptic('light');
    setCurrentColor(color);
  };

  const handleSelectPage = (page: ColoringPage) => {
    triggerHaptic('selection');
    setCurrentPage(page);
    setShowGallerySheet(false);
  };

  const currentIndex = Math.max(
    0,
    coloringPages.findIndex((page) => page.id === currentPage.id)
  );
  const totalPages = coloringPages.length;

  const handlePrevPage = () => {
    triggerHaptic('selection');
    const prevIndex = (currentIndex - 1 + totalPages) % totalPages;
    setCurrentPage(coloringPages[prevIndex]);
  };

  const handleNextPage = () => {
    triggerHaptic('selection');
    const nextIndex = (currentIndex + 1) % totalPages;
    setCurrentPage(coloringPages[nextIndex]);
  };

  return (
    <section className="relative w-full max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-8 flex flex-col gap-5 pb-28 sm:pb-12">
      {/* Barra de cabecera compacta del estudio */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-200/80 dark:border-white/10">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-stone-400 dark:text-stone-500 mb-0.5 truncate">
            <Palette className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            <span className="truncate">{TEXTOS.espacioSubtitulo}</span>
            <span>·</span>
            <span className="text-rose-500 font-semibold">{currentPage.category}</span>
          </div>
          <h2 className="font-serif text-xl sm:text-3xl font-normal text-stone-900 dark:text-stone-100 truncate">
            {currentPage.title.es || currentPage.title.en}
          </h2>
        </div>

        {onBackToHub && (
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onBackToHub();
            }}
            className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white bg-white/80 dark:bg-stone-800/80 border border-stone-200/80 dark:border-white/10 transition-colors shadow-2xs cursor-pointer min-h-[44px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">{TEXTOS.botonVolver}</span>
          </button>
        )}
      </div>

      {/* Espacio principal del lienzo */}
      <div className="flex flex-col gap-4">
        {/* Barra superior de herramientas (Visible en Desktop/Tablet) */}
        <div className="hidden sm:block">
          <Toolbar
            canUndo={canUndo}
            onUndo={handleUndo}
            onReset={handleClear}
            onClear={handleClear}
            onSave={handleSave}
          />
        </div>

        {/* Lienzo Canvas HTML5 optimizado con Pointer Events */}
        <div className="w-full flex justify-center">
          <ColoringCanvas
            ref={canvasRef}
            currentPage={currentPage}
            currentColor={currentColor}
            onCanUndoChange={setCanUndo}
          />
        </div>

        {/* Navegación rápida entre láminas debajo del lienzo (flechas atrás/adelante + x/x) */}
        <div className="flex items-center justify-center">
          <div className="inline-flex items-center gap-2 sm:gap-3 px-2 py-1.5 rounded-full bg-white/90 dark:bg-stone-900/90 backdrop-blur-md border border-stone-200/90 dark:border-white/10 shadow-xs">
            <button
              type="button"
              onClick={handlePrevPage}
              aria-label="Imagen anterior"
              className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 active:scale-90 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('selection');
                setShowGallerySheet(true);
                setShowColorSheet(false);
              }}
              aria-label={`Imagen ${currentIndex + 1} de ${totalPages}`}
              className="min-h-[44px] px-3 flex items-center gap-1.5 font-mono text-sm font-semibold text-stone-800 dark:text-stone-100 tabular-nums cursor-pointer sm:cursor-default"
            >
              <span>{currentIndex + 1}</span>
              <span className="text-stone-400 dark:text-stone-500">/</span>
              <span className="text-stone-500 dark:text-stone-400">{totalPages}</span>
            </button>

            <button
              type="button"
              onClick={handleNextPage}
              aria-label="Siguiente imagen"
              className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 active:scale-90 transition-all cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Paleta de colores inline (Visible en Desktop) */}
        <div className="hidden sm:block">
          <ColorPalette
            currentColor={currentColor}
            onSelectColor={handleSelectColor}
          />
        </div>
      </div>

      {/* Selector de láminas en carrusel (Visible en Desktop) */}
      <div className="hidden sm:block">
        <GallerySelector
          pages={coloringPages}
          currentPage={currentPage}
          onSelectPage={handleSelectPage}
        />
      </div>

      {/* ========================================================================= */}
      {/* BARRA INFERIOR DE ACCIONES MÓVIL (BOTTOM ACTION BAR CON SAFE-AREA-INSETS)  */}
      {/* ========================================================================= */}
      <div className="fixed bottom-0 left-0 right-0 z-40 sm:hidden bg-white/95 dark:bg-stone-900/95 backdrop-blur-2xl border-t border-stone-200/90 dark:border-white/10 shadow-[0_-8px_30px_rgba(0,0,0,0.12)] px-3 pt-2 pb-[max(1rem,env(safe-area-inset-bottom,0px))]">
        <div className="flex items-center justify-around gap-1 max-w-md mx-auto">
          {/* 1. Deshacer */}
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            aria-label="Deshacer trazo"
            className={`min-w-[44px] min-h-[44px] p-2.5 rounded-2xl flex flex-col items-center justify-center transition-all ${
              canUndo
                ? 'text-stone-700 dark:text-stone-200 active:scale-90 bg-stone-100 dark:bg-stone-800'
                : 'text-stone-300 dark:text-stone-600 opacity-50'
            }`}
          >
            <Undo2 className="w-5 h-5" />
            <span className="text-[10px] font-medium mt-0.5">Deshacer</span>
          </button>

          {/* 2. Limpiar / Reiniciar */}
          <button
            type="button"
            onClick={handleClear}
            aria-label="Limpiar lienzo"
            className="min-w-[44px] min-h-[44px] p-2.5 rounded-2xl flex flex-col items-center justify-center text-stone-700 dark:text-stone-200 bg-stone-100 dark:bg-stone-800 active:scale-90 transition-all"
          >
            <RotateCcw className="w-5 h-5" />
            <span className="text-[10px] font-medium mt-0.5">Limpiar</span>
          </button>

          {/* 3. Selector de color (Botón central destacado con el tono activo) */}
          <button
            type="button"
            onClick={() => {
              triggerHaptic('selection');
              setShowColorSheet((prev) => !prev);
              setShowGallerySheet(false);
            }}
            aria-label="Abrir paleta de colores"
            className="relative min-w-[50px] min-h-[50px] p-1.5 rounded-full flex flex-col items-center justify-center active:scale-90 transition-all ring-2 ring-stone-900/10 dark:ring-white/20 shadow-sm"
          >
            <span
              className="w-8 h-8 rounded-full border-2 border-white dark:border-stone-800 shadow-inner"
              style={{ backgroundColor: currentColor }}
            />
            <span className="text-[9px] font-medium text-stone-600 dark:text-stone-300 mt-0.5">
              Color
            </span>
          </button>

          {/* 4. Selector de Láminas */}
          <button
            type="button"
            onClick={() => {
              triggerHaptic('selection');
              setShowGallerySheet((prev) => !prev);
              setShowColorSheet(false);
            }}
            aria-label="Elegir otra lámina"
            className="min-w-[44px] min-h-[44px] p-2.5 rounded-2xl flex flex-col items-center justify-center text-stone-700 dark:text-stone-200 bg-stone-100 dark:bg-stone-800 active:scale-90 transition-all"
          >
            <Images className="w-5 h-5 text-rose-500" />
            <span className="text-[10px] font-medium mt-0.5">Láminas</span>
          </button>

          {/* 5. Guardar Recuerdo */}
          <button
            type="button"
            onClick={handleSave}
            aria-label="Guardar imagen"
            className="min-w-[44px] min-h-[44px] p-2.5 rounded-2xl flex flex-col items-center justify-center text-white bg-stone-900 dark:bg-rose-900 active:scale-90 transition-all shadow-xs"
          >
            <Download className="w-5 h-5" />
            <span className="text-[10px] font-medium mt-0.5">Guardar</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* BOTTOM SHEET 1: PALETA DE COLORES MÓVIL                                   */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {showColorSheet && (
          <div data-no-dock-gesture className="fixed inset-0 z-50 sm:hidden">
            {/* Backdrop oscuro */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowColorSheet(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-2xs"
            />

            {/* Hoja deslizante inferior */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="absolute bottom-0 left-0 right-0 bg-[#faf7f2] dark:bg-[#1a171c] rounded-t-3xl border-t border-stone-200 dark:border-white/10 shadow-2xl p-4 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] max-h-[70vh] flex flex-col"
            >
              {/* Barra de arrastre táctil */}
              <div className="w-12 h-1.5 bg-stone-300 dark:bg-stone-700 rounded-full mx-auto mb-3" />

              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                  <Palette className="w-4 h-4 text-rose-500" />
                  <span className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                    {TEXTOS.paletaTitulo}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowColorSheet(false)}
                  className="p-1 text-stone-400 hover:text-stone-900 dark:hover:text-white rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="overflow-y-auto">
                <ColorPalette
                  currentColor={currentColor}
                  onSelectColor={(col) => {
                    handleSelectColor(col);
                  }}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================================= */}
      {/* BOTTOM SHEET 2: GALERÍA DE LÁMINAS MÓVIL                                  */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {showGallerySheet && (
          <div data-no-dock-gesture className="fixed inset-0 z-50 sm:hidden">
            {/* Backdrop oscuro */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowGallerySheet(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-2xs"
            />

            {/* Hoja deslizante inferior */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="absolute bottom-0 left-0 right-0 bg-[#faf7f2] dark:bg-[#1a171c] rounded-t-3xl border-t border-stone-200 dark:border-white/10 shadow-2xl p-4 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] max-h-[75vh] flex flex-col"
            >
              {/* Barra de arrastre táctil */}
              <div className="w-12 h-1.5 bg-stone-300 dark:bg-stone-700 rounded-full mx-auto mb-3" />

              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                  <Images className="w-4 h-4 text-rose-500" />
                  <span className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                    {TEXTOS.galeriaTitulo}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGallerySheet(false)}
                  className="p-1 text-stone-400 hover:text-stone-900 dark:hover:text-white rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Lista vertical de láminas con tarjetas táctiles */}
              <div className="grid grid-cols-2 gap-3 overflow-y-auto pr-1">
                {coloringPages.map((page) => {
                  const isCurrent = page.id === currentPage.id;
                  return (
                    <button
                      key={page.id}
                      type="button"
                      onClick={() => handleSelectPage(page)}
                      className={`relative flex flex-col rounded-2xl overflow-hidden border-2 text-left transition-all p-2 bg-white dark:bg-stone-900 min-h-[44px] ${
                        isCurrent
                          ? 'border-rose-500 ring-2 ring-rose-500/20 shadow-md'
                          : 'border-stone-200 dark:border-white/10'
                      }`}
                    >
                      <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-800 mb-2">
                        <img
                          src={page.imagePath}
                          alt={page.title.es || page.title.en}
                          className="w-full h-full object-cover"
                        />
                        {isCurrent && (
                          <div className="absolute top-2 right-2 bg-rose-500 text-white rounded-full p-1 shadow">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>
                      <span className="text-xs font-semibold text-stone-900 dark:text-stone-100 line-clamp-1">
                        {page.title.es || page.title.en}
                      </span>
                      <span className="text-[10px] text-stone-500 dark:text-stone-400">
                        {page.category}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default ColoringStudio;
