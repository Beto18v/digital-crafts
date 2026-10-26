'use client';

import React from 'react';
import { Undo2, RotateCcw, Download, PaintBucket } from 'lucide-react';

/**
 * Textos centralizados de la barra de herramientas del lienzo.
 */
const TEXTOS = {
  herramientaActiva: 'Bote de pintura activo',
  deshacer: {
    boton: 'Deshacer',
    tooltip: 'Deshacer último trazo (Ctrl+Z)',
  },
  limpiar: {
    boton: 'Limpiar lienzo',
    tooltip: 'Limpiar lienzo en blanco',
  },
  guardar: {
    boton: 'Guardar recuerdo',
    tooltip: 'Descargar nuestra ilustración en PNG',
  },
};

interface ToolbarProps {
  canUndo: boolean;
  onUndo: () => void;
  onReset?: () => void;
  onClear?: () => void;
  onSave: () => void;
  lang?: 'es' | 'en';
}

import { triggerHaptic } from '../utils/haptics';

export const Toolbar: React.FC<ToolbarProps> = ({
  canUndo,
  onUndo,
  onReset,
  onClear,
  onSave,
}) => {
  const handleClearAction = onClear || onReset;

  return (
    <div className="flex items-center justify-between gap-3 p-2 sm:p-3 rounded-2xl bg-white/80 dark:bg-stone-900/80 backdrop-blur-xl border border-stone-200/80 dark:border-white/10 shadow-xs">
      {/* Indicador de herramienta activa */}
      <div className="flex items-center gap-2 pl-2 text-xs text-stone-500 dark:text-stone-400 font-medium hidden sm:flex">
        <PaintBucket className="w-4 h-4 text-rose-500" />
        <span>{TEXTOS.herramientaActiva}</span>
      </div>

      {/* Botones de acción del lienzo con área táctil accesible de mínimo 44x44px */}
      <div className="flex items-center gap-2.5 ml-auto w-full sm:w-auto justify-end">
        {/* Deshacer */}
        <button
          type="button"
          onClick={() => {
            if (canUndo) {
              triggerHaptic('selection');
              onUndo();
            }
          }}
          disabled={!canUndo}
          title={TEXTOS.deshacer.tooltip}
          aria-label={TEXTOS.deshacer.tooltip}
          className={`min-w-[44px] min-h-[44px] flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
            canUndo
              ? 'text-stone-700 dark:text-stone-300 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 cursor-pointer active:scale-95'
              : 'text-stone-300 dark:text-stone-600 bg-stone-50 dark:bg-stone-900/40 cursor-not-allowed opacity-60'
          }`}
        >
          <Undo2 className="w-4 h-4" />
          <span className="hidden xs:inline">{TEXTOS.deshacer.boton}</span>
        </button>

        {/* Limpiar lienzo */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic('medium');
            if (handleClearAction) handleClearAction();
          }}
          title={TEXTOS.limpiar.tooltip}
          aria-label={TEXTOS.limpiar.tooltip}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium text-stone-600 dark:text-stone-300 hover:text-rose-600 dark:hover:text-rose-400 bg-stone-100 dark:bg-stone-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer active:scale-95"
        >
          <RotateCcw className="w-4 h-4" />
          <span className="hidden xs:inline">{TEXTOS.limpiar.boton}</span>
        </button>

        {/* Guardar Recuerdo */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic('success');
            onSave();
          }}
          title={TEXTOS.guardar.tooltip}
          aria-label={TEXTOS.guardar.tooltip}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-stone-900 dark:bg-rose-900/90 hover:bg-rose-950 dark:hover:bg-rose-800 transition-all shadow-xs active:scale-95 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>{TEXTOS.guardar.boton}</span>
        </button>
      </div>
    </div>
  );
};
