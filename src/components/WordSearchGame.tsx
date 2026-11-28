'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Lightbulb,
  RotateCcw,
  Volume2,
  VolumeX,
  Check,
  Sparkles,
  BookOpen,
  X,
  ChevronRight,
  Timer,
  Grid2X2,
  Trophy,
  Info,
} from 'lucide-react';
import { Language } from '../types';
import {
  WORD_SEARCH_TOPICS,
  WORD_HIGHLIGHT_PALETTE,
  WordSearchTopic,
  WordEntry,
  GridCoordinate,
  GeneratedGrid,
  generateWordSearchGrid,
} from '../data/wordSearchData';
import { triggerHaptic } from '../utils/haptics';

interface WordSearchGameProps {
  onBack: () => void;
  lang?: Language;
}

interface FoundWordRecord {
  wordId: string;
  start: GridCoordinate;
  end: GridCoordinate;
  cells: GridCoordinate[];
  colorIndex: number;
}

interface WordToastData {
  entry: WordEntry;
  colorIndex: number;
  timestamp: number;
}

interface BurstEffect {
  id: number;
  xPercent: number;
  yPercent: number;
  color: string;
}

const COMPLETED_TOPICS_KEY = 'digital-crafts-wordsearch-completed-v1';

// Las 8 direcciones cardinales y diagonales para el snap del arrastre táctil
const COMPASS_DIRECTIONS: Array<[number, number]> = [
  [0, 1],   // 0°   Derecha
  [1, 1],   // 45°  Abajo-Derecha
  [1, 0],   // 90°  Abajo
  [1, -1],  // 135° Abajo-Izquierda
  [0, -1],  // 180° Izquierda
  [-1, -1], // -135° Arriba-Izquierda
  [-1, 0],  // -90° Arriba
  [-1, 1],  // -45° Arriba-Derecha
];

export default function WordSearchGame({ onBack }: WordSearchGameProps) {
  const [view, setView] = useState<'topics' | 'playing' | 'victory'>('topics');
  const [activeTopic, setActiveTopic] = useState<WordSearchTopic>(WORD_SEARCH_TOPICS[0]);
  const [board, setBoard] = useState<GeneratedGrid | null>(null);

  // Palabras descubiertas en la partida actual
  const [foundWords, setFoundWords] = useState<FoundWordRecord[]>([]);
  // Celdas actualmente seleccionadas durante el arrastre táctil
  const [selectedCells, setSelectedCells] = useState<GridCoordinate[]>([]);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Toaster instantáneo con significado y dato curioso
  const [activeToast, setActiveToast] = useState<WordToastData | null>(null);
  // Efecto visual de destello sobre el tablero al completar palabra
  const [bursts, setBursts] = useState<BurstEffect[]>([]);
  // Pista visual (pulso en la primera letra de una palabra pendiente)
  const [hintCell, setHintCell] = useState<GridCoordinate | null>(null);
  const [hintsUsed, setHintsUsed] = useState<number>(0);

  // Sonido, cronómetro y progreso persistente
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [seconds, setSeconds] = useState<number>(0);
  const [completedTopicIds, setCompletedTopicIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(COMPLETED_TOPICS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Referencias para arrastre fluido sin retrasos
  const gridRef = useRef<HTMLDivElement | null>(null);
  const dragStartCellRef = useRef<GridCoordinate | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const lastSelectionKeyRef = useRef<string>('');
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Detectar modo oscuro para ajustar opacidad de trazos SVG
  const [isDark, setIsDark] = useState<boolean>(false);
  useEffect(() => {
    const checkDark = () =>
      setIsDark(document.documentElement.classList.contains('dark'));
    checkDark();
    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  // Audio sintetizado con Web Audio API
  const getAudioContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    if (!audioCtxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const playWordFoundChime = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const t = ctx.currentTime + i * 0.06;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    } catch {
      // Ignorar restricciones de audio
    }
  }, [soundEnabled, getAudioContext]);

  const playVictoryFanfare = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const notes = [392.0, 523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const t = ctx.currentTime + i * 0.095;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.7);
      });
    } catch {
      // Ignorar restricciones de audio
    }
  }, [soundEnabled, getAudioContext]);

  // Cronómetro activo solo mientras se juega
  useEffect(() => {
    if (view === 'playing') {
      timerRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [view]);

  // Limpiar temporizadores al desmontar
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    };
  }, []);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Mostrar el toaster con significado y dato curioso
  const showWordToast = useCallback((entry: WordEntry, colorIndex: number) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setActiveToast({
      entry,
      colorIndex,
      timestamp: Date.now(),
    });
    toastTimerRef.current = setTimeout(() => {
      setActiveToast(null);
    }, 8500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setActiveToast(null);
  }, []);

  // Iniciar una sopa de letras para un tema específico
  const startTopic = useCallback(
    (topic: WordSearchTopic) => {
      triggerHaptic('selection');
      const generated = generateWordSearchGrid(topic.words, 10);
      setActiveTopic(topic);
      setBoard(generated);
      setFoundWords([]);
      setSelectedCells([]);
      setIsDragging(false);
      isDraggingRef.current = false;
      dragStartCellRef.current = null;
      setHintCell(null);
      setHintsUsed(0);
      setSeconds(0);
      dismissToast();
      setView('playing');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [dismissToast]
  );

  // Mapa rápido de palabras ya encontradas por wordId
  const foundMap = useMemo(() => {
    const map = new Map<string, FoundWordRecord>();
    foundWords.forEach((fw) => map.set(fw.wordId, fw));
    return map;
  }, [foundWords]);

  // Set rápido de celdas actualmente arrastradas
  const selectedKeySet = useMemo(() => {
    const set = new Set<string>();
    selectedCells.forEach((c) => set.add(`${c.row}-${c.col}`));
    return set;
  }, [selectedCells]);

  // Set rápido de celdas pertenecientes a palabras ya encontradas
  const foundCellSet = useMemo(() => {
    const set = new Set<string>();
    foundWords.forEach((fw) => {
      fw.cells.forEach((c) => set.add(`${c.row}-${c.col}`));
    });
    return set;
  }, [foundWords]);

  // Letras actualmente trazadas (para barra de previsualización)
  const tracedLetters = useMemo(() => {
    if (!board || selectedCells.length === 0) return '';
    return selectedCells.map((c) => board.grid[c.row][c.col]).join('');
  }, [board, selectedCells]);

  // Verificar si una ruta de celdas coincide con alguna palabra pendiente
  const tryMatchPath = useCallback(
    (cells: GridCoordinate[]): boolean => {
      if (!board || cells.length < 3) return false;

      const forwardText = cells.map((c) => board.grid[c.row][c.col]).join('');
      const reverseText = forwardText.split('').reverse().join('');

      const matchedEntry = activeTopic.words.find((w) => {
        if (foundMap.has(w.id)) return false;
        return w.gridWord === forwardText || w.gridWord === reverseText;
      });

      if (!matchedEntry) return false;

      // ¡Palabra encontrada!
      const colorIndex = foundWords.length % WORD_HIGHLIGHT_PALETTE.length;
      const highlight = WORD_HIGHLIGHT_PALETTE[colorIndex];
      const newRecord: FoundWordRecord = {
        wordId: matchedEntry.id,
        start: cells[0],
        end: cells[cells.length - 1],
        cells: [...cells],
        colorIndex,
      };

      const nextFound = [...foundWords, newRecord];
      setFoundWords(nextFound);
      setHintCell(null);

      // Finalizar el trazo actual de inmediato para evitar sobresaltos
      isDraggingRef.current = false;
      dragStartCellRef.current = null;
      setIsDragging(false);
      setSelectedCells([]);
      lastSelectionKeyRef.current = '';

      // Animación de destello en el punto medio de la palabra
      const midRow = (cells[0].row + cells[cells.length - 1].row) / 2;
      const midCol = (cells[0].col + cells[cells.length - 1].col) / 2;
      const burstId = Date.now() + Math.random();
      setBursts((prev) => [
        ...prev,
        {
          id: burstId,
          xPercent: ((midCol + 0.5) / board.size) * 100,
          yPercent: ((midRow + 0.5) / board.size) * 100,
          color: highlight.hex,
        },
      ]);
      setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== burstId));
      }, 900);

      // Feedback táctil, sonido y toaster instantáneo con significado + dato curioso
      triggerHaptic('success');
      showWordToast(matchedEntry, colorIndex);

      if (nextFound.length === activeTopic.words.length) {
        // ¡Tema completado!
        playVictoryFanfare();
        setCompletedTopicIds((prev) => {
          if (prev.includes(activeTopic.id)) return prev;
          const updated = [...prev, activeTopic.id];
          try {
            localStorage.setItem(COMPLETED_TOPICS_KEY, JSON.stringify(updated));
          } catch {
            // Ignorar errores de cuota
          }
          return updated;
        });
        // Pequeña pausa para disfrutar la animación final y leer el último toaster antes de pasar al resumen
        setTimeout(() => {
          setView('victory');
        }, 1600);
      } else {
        playWordFoundChime();
      }

      return true;
    },
    [
      board,
      activeTopic,
      foundMap,
      foundWords,
      showWordToast,
      playWordFoundChime,
      playVictoryFanfare,
    ]
  );

  // Calcular celda bajo coordenadas de puntero
  const getCellFromPoint = useCallback(
    (clientX: number, clientY: number): GridCoordinate | null => {
      const el = gridRef.current;
      if (!el || !board) return null;
      const rect = el.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      if (x < 0 || y < 0 || x >= rect.width || y >= rect.height) return null;

      const col = Math.min(
        board.size - 1,
        Math.max(0, Math.floor((x / rect.width) * board.size))
      );
      const row = Math.min(
        board.size - 1,
        Math.max(0, Math.floor((y / rect.height) * board.size))
      );
      return { row, col };
    },
    [board]
  );

  // Calcular línea continua con snap inteligente a 8 direcciones desde la celda inicial
  const computeSnappedPath = useCallback(
    (start: GridCoordinate, clientX: number, clientY: number): GridCoordinate[] => {
      const el = gridRef.current;
      if (!el || !board) return [start];

      const rect = el.getBoundingClientRect();
      const cellW = rect.width / board.size;
      const cellH = rect.height / board.size;

      const startCenterX = (start.col + 0.5) * cellW;
      const startCenterY = (start.row + 0.5) * cellH;
      const currentX = clientX - rect.left;
      const currentY = clientY - rect.top;

      const vx = currentX - startCenterX;
      const vy = currentY - startCenterY;
      const dist = Math.hypot(vx, vy);

      // Si el dedo sigue sobre la primera letra
      if (dist < cellW * 0.38) {
        return [start];
      }

      // Snap angular al múltiplo más cercano de 45° (8 direcciones exactas)
      const angle = Math.atan2(vy, vx);
      const sector = ((Math.round(angle / (Math.PI / 4)) % 8) + 8) % 8;
      const [dr, dc] = COMPASS_DIRECTIONS[sector];

      // Proyección escalar sobre el vector de paso de esa dirección
      const stepDx = dc * cellW;
      const stepDy = dr * cellH;
      const stepLen = Math.hypot(stepDx, stepDy);
      const projection = (vx * stepDx + vy * stepDy) / stepLen;
      let steps = Math.max(0, Math.round(projection / stepLen));

      // Delimitar pasos dentro de los bordes del tablero
      if (dr > 0) steps = Math.min(steps, board.size - 1 - start.row);
      if (dr < 0) steps = Math.min(steps, start.row);
      if (dc > 0) steps = Math.min(steps, board.size - 1 - start.col);
      if (dc < 0) steps = Math.min(steps, start.col);

      const path: GridCoordinate[] = [];
      for (let k = 0; k <= steps; k++) {
        path.push({
          row: start.row + dr * k,
          col: start.col + dc * k,
        });
      }
      return path;
    },
    [board]
  );

  // POINTER EVENTS UNIFICADOS (Táctil Móvil + Escritorio)
  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (view !== 'playing' || !board) return;
      const cell = getCellFromPoint(e.clientX, e.clientY);
      if (!cell) return;

      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignorar si no soporta captura
      }

      isDraggingRef.current = true;
      dragStartCellRef.current = cell;
      setIsDragging(true);
      setSelectedCells([cell]);
      lastSelectionKeyRef.current = `${cell.row}-${cell.col}`;
      triggerHaptic('light');
    },
    [view, board, getCellFromPoint]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isDraggingRef.current || !dragStartCellRef.current) return;

      const path = computeSnappedPath(
        dragStartCellRef.current,
        e.clientX,
        e.clientY
      );
      const key = `${path.length}:${path[path.length - 1].row}-${path[path.length - 1].col}`;

      if (key !== lastSelectionKeyRef.current) {
        lastSelectionKeyRef.current = key;
        setSelectedCells(path);
        // Comprobamos de inmediato si ya cubrió toda la palabra
        const matched = tryMatchPath(path);
        if (!matched) {
          triggerHaptic('light');
        }
      }
    },
    [computeSnappedPath, tryMatchPath]
  );

  const finishDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignorar
      }

      if (!isDraggingRef.current) return;

      // Última verificación al soltar el dedo
      if (selectedCells.length >= 3) {
        tryMatchPath(selectedCells);
      }

      isDraggingRef.current = false;
      dragStartCellRef.current = null;
      lastSelectionKeyRef.current = '';
      setIsDragging(false);
      setSelectedCells([]);
    },
    [selectedCells, tryMatchPath]
  );

  // Pedir una pista: resalta suavemente la primera letra de una palabra pendiente
  const handleHint = useCallback(() => {
    if (!board) return;
    const remainingPlacement = board.placements.find(
      (p) => !foundMap.has(p.wordId)
    );
    if (!remainingPlacement) return;

    triggerHaptic('selection');
    setHintsUsed((prev) => prev + 1);
    setHintCell(remainingPlacement.start);

    if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    hintTimerRef.current = setTimeout(() => {
      setHintCell(null);
    }, 3200);
  }, [board, foundMap]);

  // Siguiente tema en la colección
  const handleNextTopic = useCallback(() => {
    const idx = WORD_SEARCH_TOPICS.findIndex((t) => t.id === activeTopic.id);
    const nextTopic = WORD_SEARCH_TOPICS[(idx + 1) % WORD_SEARCH_TOPICS.length];
    startTopic(nextTopic);
  }, [activeTopic.id, startTopic]);

  // Utilidad para convertir celda (row, col) a coordenadas SVG viewBox 0..100
  const cellToSvg = (coord: GridCoordinate, size: number) => ({
    x: ((coord.col + 0.5) / size) * 100,
    y: ((coord.row + 0.5) / size) * 100,
  });

  const activeTopicIndex = WORD_SEARCH_TOPICS.findIndex(
    (t) => t.id === activeTopic.id
  );

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-3 sm:py-6 pb-28 sm:pb-16">
      {/* ===================================================================== */}
      {/* TOASTER INSTANTÁNEO DE SIGNIFICADO Y DATO CURIOSO                     */}
      {/* ===================================================================== */}
      <AnimatePresence mode="wait">
        {activeToast && (
          <motion.div
            key={activeToast.timestamp}
            initial={{ opacity: 0, y: -32, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -24, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            role="status"
            aria-live="polite"
            className="fixed top-[max(0.75rem,env(safe-area-inset-top,0px))] left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-md pointer-events-auto"
          >
            <div className="relative overflow-hidden rounded-2xl bg-white/95 dark:bg-[#1d1920]/95 backdrop-blur-xl border border-stone-200/90 dark:border-white/15 shadow-[0_18px_45px_rgba(30,15,20,0.18)] dark:shadow-[0_20px_55px_rgba(0,0,0,0.65)] p-4">
              {/* Cabecera del toaster */}
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-3 h-3 rounded-full shrink-0 ${
                      WORD_HIGHLIGHT_PALETTE[activeToast.colorIndex].dot
                    }`}
                  />
                  <div className="min-w-0">
                    <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400 block leading-none mb-1">
                      Palabra descubierta
                    </span>
                    <h4 className="font-serif text-xl sm:text-2xl font-semibold text-stone-900 dark:text-stone-100 leading-tight truncate">
                      {activeToast.entry.display}
                    </h4>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={dismissToast}
                  aria-label="Cerrar notificación"
                  className="min-w-[40px] min-h-[40px] -mt-1.5 -mr-1.5 rounded-xl flex items-center justify-center text-stone-400 hover:text-stone-800 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Significado */}
              <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-200 leading-relaxed mb-2.5">
                <span className="font-semibold text-stone-900 dark:text-white">
                  Significado:{' '}
                </span>
                {activeToast.entry.meaning}
              </p>

              {/* Dato curioso */}
              <div className="rounded-xl bg-stone-50 dark:bg-white/5 border border-stone-200/70 dark:border-white/10 px-3 py-2 text-xs text-stone-600 dark:text-stone-300 leading-relaxed flex items-start gap-2">
                <Sparkles
                  className="w-3.5 h-3.5 shrink-0 mt-0.5"
                  style={{
                    color: WORD_HIGHLIGHT_PALETTE[activeToast.colorIndex].hex,
                  }}
                />
                <span>
                  <strong className="text-stone-800 dark:text-stone-100">
                    Dato curioso:{' '}
                  </strong>
                  {activeToast.entry.curiosity}
                </span>
              </div>

              {/* Barra de progreso de autocierre */}
              <motion.div
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: 8.5, ease: 'linear' }}
                style={{
                  transformOrigin: 'left',
                  backgroundColor:
                    WORD_HIGHLIGHT_PALETTE[activeToast.colorIndex].hex,
                }}
                className="absolute bottom-0 left-0 right-0 h-1 opacity-75"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================================================================== */}
      {/* BARRA SUPERIOR DE NAVEGACIÓN                                          */}
      {/* ===================================================================== */}
      <div className="flex items-center justify-between gap-2 mb-5 pb-3 border-b border-stone-200/80 dark:border-white/10">
        <button
          type="button"
          onClick={() => {
            triggerHaptic('light');
            if (view === 'topics') {
              onBack();
            } else {
              dismissToast();
              setView('topics');
            }
          }}
          className="min-h-[44px] inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-stone-600 dark:text-stone-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors px-3 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-white/5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">
            {view === 'topics' ? 'Volver al catálogo' : 'Todos los temas'}
          </span>
        </button>

        <div className="flex items-center gap-1.5">
          {view === 'topics' && (
            <span className="text-xs text-stone-500 dark:text-stone-400 font-mono tabular-nums mr-1">
              {completedTopicIds.length}/{WORD_SEARCH_TOPICS.length} completadas
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              setSoundEnabled((prev) => !prev);
            }}
            aria-label={soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 rounded-xl hover:bg-stone-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* VISTA 1: SELECTOR DE 12 SOPAS DE LETRAS TEMÁTICAS                     */}
      {/* ===================================================================== */}
      {view === 'topics' && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          <div className="max-w-2xl mx-auto text-center px-2">
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400 mb-1.5">
              12 Sopas de Letras en Español · 96 Palabras con Significado y Curiosidades
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-stone-900 dark:text-stone-100 font-normal mb-2 [text-wrap:balance]">
              Sopa de Letras Curiosa
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
              Elige un tema fascinante, toca la primera letra y desliza tu dedo para
              descubrir cada palabra oculta junto a su significado y un dato curioso al
              instante.
            </p>
          </div>

          {/* Cuadrícula responsiva de los 12 temas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
            {WORD_SEARCH_TOPICS.map((topic, index) => {
              const isCompleted = completedTopicIds.includes(topic.id);
              const numberLabel = String(index + 1).padStart(2, '0');

              return (
                <motion.button
                  key={topic.id}
                  type="button"
                  onClick={() => startTopic(topic)}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="group text-left rounded-2xl bg-white/85 dark:bg-stone-900/85 backdrop-blur-md border border-stone-200/80 dark:border-white/10 hover:border-rose-300 dark:hover:border-rose-500/40 p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-3 cursor-pointer min-h-[138px]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs text-stone-500 dark:text-stone-400 font-medium">
                        <span className="font-mono tabular-nums text-stone-400 dark:text-stone-500 mr-1.5">
                          {numberLabel}.
                        </span>
                        {topic.categoryLabel}
                      </span>

                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                          <Check className="w-3.5 h-3.5" />
                          <span>Completada</span>
                        </span>
                      ) : (
                        <span className="text-[11px] font-mono tabular-nums text-stone-400 dark:text-stone-500">
                          {topic.words.length} palabras
                        </span>
                      )}
                    </div>

                    <h2 className="font-serif text-xl sm:text-2xl font-medium text-stone-900 dark:text-stone-100 group-hover:text-rose-700 dark:group-hover:text-rose-300 transition-colors leading-snug mb-1">
                      {topic.title}
                    </h2>
                    <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed line-clamp-2">
                      {topic.subtitle}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-stone-100 dark:border-white/10 flex items-center justify-between text-xs">
                    <span className="text-stone-400 dark:text-stone-500 truncate max-w-[70%]">
                      {topic.words
                        .slice(0, 3)
                        .map((w) => w.display)
                        .join(' · ')}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-stone-800 dark:text-stone-200 group-hover:text-rose-600 dark:group-hover:text-rose-400 shrink-0">
                      <span>Jugar</span>
                      <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* ===================================================================== */}
      {/* VISTA 2: TABLERO INTERACTIVO TÁCTIL + LISTA DE PALABRAS               */}
      {/* ===================================================================== */}
      {view === 'playing' && board && (
        <div className="space-y-4 sm:space-y-5">
          {/* Cabecera compacta de la sopa activa */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                <span>
                  Tema {activeTopicIndex + 1} de {WORD_SEARCH_TOPICS.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeTopic.categoryLabel}</span>
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-normal text-stone-900 dark:text-stone-100 leading-tight">
                {activeTopic.title}
              </h1>
            </div>

            {/* Contadores y controles rápidos con hitbox >= 44px */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="inline-flex items-center gap-3 px-3 py-2 rounded-xl bg-white/80 dark:bg-stone-900/80 border border-stone-200/80 dark:border-white/10 text-xs font-mono tabular-nums text-stone-700 dark:text-stone-200 min-h-[44px]">
                <span className="inline-flex items-center gap-1.5">
                  <Timer className="w-3.5 h-3.5 text-rose-500" />
                  {formatTime(seconds)}
                </span>
                <span className="text-stone-300 dark:text-stone-700">|</span>
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Grid2X2 className="w-3.5 h-3.5 text-emerald-500" />
                  {foundWords.length}/{activeTopic.words.length}
                </span>
              </div>

              <button
                type="button"
                onClick={handleHint}
                aria-label="Ver pista de una palabra"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 border border-amber-200/80 dark:border-amber-800/50 hover:bg-amber-100 dark:hover:bg-amber-900/60 active:scale-95 transition-all cursor-pointer"
              >
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span>Pista</span>
              </button>

              <button
                type="button"
                onClick={() => startTopic(activeTopic)}
                aria-label="Mezclar un tablero nuevo"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-white/80 dark:bg-stone-900/80 text-stone-700 dark:text-stone-300 border border-stone-200/80 dark:border-white/10 hover:border-rose-300 dark:hover:border-rose-500/40 active:scale-95 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="hidden sm:inline">Mezclar</span>
              </button>
            </div>
          </div>

          {/* Layout adaptable: 1 columna en móvil (tablero arriba, lista abajo) / 2 columnas en escritorio */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            {/* COLUMNA IZQUIERDA: PREVIEW EN VIVO + TABLERO 10x10 */}
            <div className="lg:col-span-7 flex flex-col items-center">
              {/* Indicador en vivo de las letras que se están trazando */}
              <div className="w-full max-w-[500px] h-9 mb-2 flex items-center justify-center">
                <AnimatePresence mode="wait">
                  {isDragging && tracedLetters ? (
                    <motion.div
                      key="tracing"
                      initial={{ opacity: 0, y: 4, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.12 }}
                      className="px-4 py-1 rounded-full bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs sm:text-sm font-mono font-bold tracking-[0.22em] shadow-sm"
                    >
                      {tracedLetters}
                    </motion.div>
                  ) : (
                    <motion.p
                      key="instruction"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-xs text-stone-500 dark:text-stone-400 text-center"
                    >
                      Toca la primera letra y desliza el dedo en línea recta o diagonal
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Contenedor cuadrado del tablero con touch-action: none */}
              <div className="w-full max-w-[500px] p-2 sm:p-3.5 rounded-3xl bg-white/95 dark:bg-stone-900/95 border border-stone-200/90 dark:border-white/10 shadow-[0_12px_38px_rgba(35,20,25,0.07)] dark:shadow-[0_16px_44px_rgba(0,0,0,0.45)]">
                <div
                  ref={gridRef}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={finishDrag}
                  onPointerCancel={finishDrag}
                  style={{ touchAction: 'none' }}
                  className="relative w-full aspect-square select-none touch-none cursor-pointer rounded-2xl overflow-hidden bg-[#fcfaf7] dark:bg-[#161318]"
                  role="application"
                  aria-label={`Tablero de sopa de letras de ${activeTopic.title}`}
                >
                  {/* CAPA SVG: Cápsulas redondeadas de palabras encontradas + selección activa */}
                  <svg
                    viewBox="0 0 100 100"
                    className="absolute inset-0 w-full h-full pointer-events-none z-10"
                    preserveAspectRatio="none"
                  >
                    {/* Palabras ya descubiertas */}
                    {foundWords.map((fw) => {
                      const p1 = cellToSvg(fw.start, board.size);
                      const p2 = cellToSvg(fw.end, board.size);
                      const palette = WORD_HIGHLIGHT_PALETTE[fw.colorIndex];
                      return (
                        <motion.line
                          key={fw.wordId}
                          x1={p1.x}
                          y1={p1.y}
                          x2={p2.x}
                          y2={p2.y}
                          stroke={isDark ? palette.strokeDark : palette.stroke}
                          strokeWidth={(100 / board.size) * 0.78}
                          strokeLinecap="round"
                          initial={{ pathLength: 0.2, opacity: 0.2 }}
                          animate={{ pathLength: 1, opacity: 1 }}
                          transition={{
                            type: 'spring',
                            stiffness: 320,
                            damping: 22,
                          }}
                        />
                      );
                    })}

                    {/* Trazo activo siguiendo el dedo */}
                    {selectedCells.length > 0 && (() => {
                      const p1 = cellToSvg(selectedCells[0], board.size);
                      const p2 = cellToSvg(
                        selectedCells[selectedCells.length - 1],
                        board.size
                      );
                      return (
                        <line
                          x1={p1.x}
                          y1={p1.y}
                          x2={p2.x}
                          y2={p2.y}
                          stroke={
                            isDark
                              ? 'rgba(251, 113, 133, 0.48)'
                              : 'rgba(244, 63, 94, 0.36)'
                          }
                          strokeWidth={(100 / board.size) * 0.82}
                          strokeLinecap="round"
                        />
                      );
                    })()}
                  </svg>

                  {/* CAPA DE DESTELLOS (ANIMACIÓN DE CELEBRACIÓN AL DESCUBRIR PALABRA) */}
                  <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
                    <AnimatePresence>
                      {bursts.map((burst) => (
                        <div
                          key={burst.id}
                          style={{
                            left: `${burst.xPercent}%`,
                            top: `${burst.yPercent}%`,
                          }}
                          className="absolute -translate-x-1/2 -translate-y-1/2"
                        >
                          {/* Anillo expansivo */}
                          <motion.div
                            initial={{ scale: 0.2, opacity: 0.9 }}
                            animate={{ scale: 2.6, opacity: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.65, ease: 'easeOut' }}
                            style={{ borderColor: burst.color }}
                            className="w-12 h-12 rounded-full border-2"
                          />
                          {/* 8 partículas radiales */}
                          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                            const rad = (deg * Math.PI) / 180;
                            return (
                              <motion.span
                                key={deg}
                                initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                                animate={{
                                  x: Math.cos(rad) * 44,
                                  y: Math.sin(rad) * 44,
                                  scale: 0,
                                  opacity: 0,
                                }}
                                transition={{ duration: 0.7, ease: 'easeOut' }}
                                style={{ backgroundColor: burst.color }}
                                className="absolute top-1/2 left-1/2 w-2 h-2 -ml-1 -mt-1 rounded-full"
                              />
                            );
                          })}
                        </div>
                      ))}
                    </AnimatePresence>
                  </div>

                  {/* CUADRÍCULA DE LETRAS 10x10 */}
                  <div
                    className="relative z-20 w-full h-full grid"
                    style={{
                      gridTemplateColumns: `repeat(${board.size}, minmax(0, 1fr))`,
                      gridTemplateRows: `repeat(${board.size}, minmax(0, 1fr))`,
                    }}
                  >
                    {board.grid.map((rowArr, r) =>
                      rowArr.map((letter, c) => {
                        const cellKey = `${r}-${c}`;
                        const isSelected = selectedKeySet.has(cellKey);
                        const isFound = foundCellSet.has(cellKey);
                        const isHint =
                          hintCell?.row === r && hintCell?.col === c;

                        return (
                          <div
                            key={cellKey}
                            className="relative flex items-center justify-center select-none pointer-events-none"
                          >
                            {isHint && (
                              <motion.span
                                initial={{ scale: 0.7, opacity: 0.9 }}
                                animate={{
                                  scale: [0.85, 1.2, 0.85],
                                  opacity: [0.9, 0.4, 0.9],
                                }}
                                transition={{
                                  duration: 0.9,
                                  repeat: Infinity,
                                  ease: 'easeInOut',
                                }}
                                className="absolute inset-1 rounded-full bg-amber-400/40 ring-2 ring-amber-500"
                              />
                            )}
                            <span
                              className={`relative text-[15px] sm:text-lg font-bold tracking-tight transition-transform duration-100 ${
                                isSelected
                                  ? 'scale-115 text-rose-950 dark:text-white'
                                  : isFound
                                  ? 'text-stone-900 dark:text-stone-50'
                                  : 'text-stone-700 dark:text-stone-300'
                              }`}
                            >
                              {letter}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* COLUMNA DERECHA: LISTA DE PALABRAS (CON TACHADO ANIMADO + TOCAR PARA VER DATO) */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="rounded-3xl bg-white/85 dark:bg-stone-900/85 backdrop-blur-md border border-stone-200/80 dark:border-white/10 p-4 sm:p-5 shadow-xs">
                <div className="flex items-center justify-between gap-2 mb-3.5 pb-2.5 border-b border-stone-100 dark:border-white/10">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-rose-500" />
                    <h2 className="font-serif text-lg sm:text-xl font-medium text-stone-900 dark:text-stone-100">
                      Palabras por descubrir
                    </h2>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-stone-500 dark:text-stone-400">
                    {foundWords.length} / {activeTopic.words.length}
                  </span>
                </div>

                {/* Lista responsiva de 2 columnas en móvil y desktop */}
                <ul className="grid grid-cols-2 gap-2">
                  {activeTopic.words.map((word) => {
                    const found = foundMap.get(word.id);
                    const palette = found
                      ? WORD_HIGHLIGHT_PALETTE[found.colorIndex]
                      : null;

                    return (
                      <li key={word.id}>
                        <button
                          type="button"
                          onClick={() => {
                            if (found) {
                              triggerHaptic('light');
                              showWordToast(word, found.colorIndex);
                            }
                          }}
                          disabled={!found}
                          className={`relative w-full min-h-[44px] px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                            found && palette
                              ? `${palette.pill} cursor-pointer active:scale-[0.98]`
                              : 'bg-stone-50/80 dark:bg-stone-800/50 border-stone-200/70 dark:border-white/5 text-stone-800 dark:text-stone-200 cursor-default'
                          }`}
                        >
                          <div className="relative flex items-center gap-2 min-w-0">
                            {found && palette ? (
                              <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{
                                  type: 'spring',
                                  stiffness: 420,
                                  damping: 20,
                                }}
                                className={`w-4 h-4 rounded-full ${palette.dot} text-white flex items-center justify-center shrink-0`}
                              >
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </motion.span>
                            ) : (
                              <span className="w-2 h-2 rounded-full bg-stone-300 dark:bg-stone-600 shrink-0 ml-1" />
                            )}

                            <span className="relative text-xs sm:text-sm font-semibold truncate">
                              <span
                                className={
                                  found ? 'opacity-70 line-through decoration-2' : ''
                                }
                              >
                                {word.display}
                              </span>
                            </span>
                          </div>

                          {found && (
                            <Info className="w-3.5 h-3.5 opacity-65 shrink-0" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <p className="mt-3 text-[11px] text-stone-500 dark:text-stone-400">
                  {foundWords.length > 0
                    ? 'Toca cualquier palabra tachada para volver a leer su significado y dato curioso.'
                    : 'Cada vez que completes una palabra aparecerá al instante su significado y un dato curioso.'}
                </p>
              </div>

              {/* Acceso rápido para cambiar a otro tema */}
              <div className="rounded-2xl bg-stone-100/70 dark:bg-stone-900/60 border border-stone-200/70 dark:border-white/10 p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-stone-800 dark:text-stone-200 truncate">
                    ¿Quieres probar otra temática?
                  </p>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                    Tienes {WORD_SEARCH_TOPICS.length} sopas de letras diferentes
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    dismissToast();
                    setView('topics');
                  }}
                  className="min-h-[44px] shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-100 border border-stone-200/90 dark:border-white/10 hover:border-rose-300 transition-colors cursor-pointer"
                >
                  Cambiar tema
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* VISTA 3: CELEBRACIÓN FINAL Y CUADERNO DE DESCUBRIMIENTOS              */}
      {/* ===================================================================== */}
      {view === 'victory' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="max-w-3xl mx-auto bg-white/90 dark:bg-stone-900/90 backdrop-blur-md rounded-3xl border border-stone-200/80 dark:border-white/10 p-5 sm:p-8 shadow-lg"
        >
          <div className="text-center mb-6">
            <div className="inline-flex p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 mb-3">
              <Trophy className="w-7 h-7" />
            </div>
            <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 mb-1">
              Sopa de letras completada · {activeTopic.categoryLabel}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-stone-900 dark:text-stone-100 font-normal mb-2">
              {activeTopic.title}
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300">
              ¡Encontraste las {activeTopic.words.length} palabras ocultas! Aquí tienes
              tu cuaderno de significados y curiosidades.
            </p>
          </div>

          {/* Métricas limpias */}
          <div className="flex items-center justify-center gap-6 sm:gap-10 py-3.5 mb-6 border-y border-stone-200/70 dark:border-white/10 text-center">
            <div>
              <span className="block text-[11px] text-stone-500 dark:text-stone-400">
                Tiempo
              </span>
              <span className="font-mono tabular-nums text-lg font-semibold text-stone-900 dark:text-stone-100">
                {formatTime(seconds)}
              </span>
            </div>
            <div className="w-px h-7 bg-stone-200 dark:bg-stone-800" />
            <div>
              <span className="block text-[11px] text-stone-500 dark:text-stone-400">
                Palabras
              </span>
              <span className="font-mono tabular-nums text-lg font-semibold text-stone-900 dark:text-stone-100">
                {activeTopic.words.length}/{activeTopic.words.length}
              </span>
            </div>
            <div className="w-px h-7 bg-stone-200 dark:bg-stone-800" />
            <div>
              <span className="block text-[11px] text-stone-500 dark:text-stone-400">
                Pistas
              </span>
              <span className="font-mono tabular-nums text-lg font-semibold text-stone-900 dark:text-stone-100">
                {hintsUsed}
              </span>
            </div>
          </div>

          {/* Cuaderno de descubrimientos */}
          <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1 mb-7">
            {activeTopic.words.map((word, i) => {
              const palette =
                WORD_HIGHLIGHT_PALETTE[i % WORD_HIGHLIGHT_PALETTE.length];
              return (
                <div
                  key={word.id}
                  className="rounded-2xl bg-[#faf7f2] dark:bg-stone-800/60 border border-stone-200/70 dark:border-white/10 p-3.5 text-left"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`w-2.5 h-2.5 rounded-full ${palette.dot}`} />
                    <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
                      {word.display}
                    </h3>
                  </div>
                  <p className="text-xs text-stone-700 dark:text-stone-200 leading-relaxed mb-1">
                    {word.meaning}
                  </p>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed">
                    <strong className="text-stone-700 dark:text-stone-300">
                      Dato curioso:{' '}
                    </strong>
                    {word.curiosity}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Botones finales con tamaño táctil cómodo */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleNextTopic}
              className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Siguiente tema</span>
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => startTopic(activeTopic)}
              className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 hover:border-rose-400 text-stone-800 dark:text-stone-100 text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Jugar otra vez</span>
            </button>

            <button
              type="button"
              onClick={() => setView('topics')}
              className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-medium text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              Ver los 12 temas
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
