'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Upload,
  RotateCcw,
  Eye,
  EyeOff,
  Sparkles,
  Volume2,
  VolumeX,
  Trophy,
  Image as ImageIcon,
  Check,
  Grid3X3,
  Timer,
  Footprints,
} from 'lucide-react';
import { Language } from '../types';

interface JigsawPuzzleGameProps {
  onBack: () => void;
  lang?: Language;
}

interface PuzzlePiece {
  id: number;
  row: number;
  col: number;
  dataUrl: string;
}

type Difficulty = 3 | 4 | 5;

const PRESET_PHOTOS = [
  {
    id: 'preset-1',
    title: 'Cálido Abrazo',
    url: '/romantic/1.jpg',
  },
  {
    id: 'preset-2',
    title: 'Paseo en Bicicleta',
    url: '/romantic/2.jpg',
  },
  {
    id: 'preset-3',
    title: 'Nuestra Cita',
    url: '/romantic/3.jpg',
  },
  {
    id: 'preset-4',
    title: 'Momentos Juntos',
    url: '/us/1.jpg',
  },
];

export default function JigsawPuzzleGame({ onBack }: JigsawPuzzleGameProps) {
  // Configuración de partida
  const [selectedImage, setSelectedImage] = useState<string>(PRESET_PHOTOS[0].url);
  const [difficulty, setDifficulty] = useState<Difficulty>(3);
  const [gameState, setGameState] = useState<'setup' | 'playing' | 'victory'>('setup');

  // Estado del rompecabezas
  const [pieces, setPieces] = useState<PuzzlePiece[]>([]);
  const [trayPieces, setTrayPieces] = useState<PuzzlePiece[]>([]);
  const [boardSlots, setBoardSlots] = useState<(PuzzlePiece | null)[]>([]);
  const [selectedPieceId, setSelectedPieceId] = useState<number | null>(null);
  const [draggedPieceId, setDraggedPieceId] = useState<number | null>(null);

  // Opciones y métricas
  const [showGhost, setShowGhost] = useState<boolean>(true);
  const [showFullPreview, setShowFullPreview] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [moves, setMoves] = useState<number>(0);
  const [seconds, setSeconds] = useState<number>(0);
  const [wrongSlotIndex, setWrongSlotIndex] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Inicializar Web Audio API de forma segura
  const getAudioContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  // Sonidos sintetizados
  const playSnapSound = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12); // A5

      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch {
      // Ignorar restricciones de audio del navegador
    }
  }, [soundEnabled, getAudioContext]);

  const playWrongSound = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(180, ctx.currentTime + 0.15);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.17);
    } catch {
      // Ignorar restricciones de audio
    }
  }, [soundEnabled, getAudioContext]);

  const playVictoryFanfare = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      // Arpegio armonioso mayor: C4, E4, G4, C5, E5, G5
      const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;

        const startTime = ctx.currentTime + i * 0.11;
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.16, startTime + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.7);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.75);
      });
    } catch {
      // Ignorar restricciones de audio
    }
  }, [soundEnabled, getAudioContext]);

  // Cronómetro durante la partida
  useEffect(() => {
    if (gameState === 'playing') {
      timerRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState]);

  // Formato mm:ss
  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Manejo de subida de imagen personalizada
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setSelectedImage(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Cortar la imagen en N x N piezas mediante Canvas 2D
  const sliceImageIntoPieces = (imgUrl: string, gridCount: number): Promise<PuzzlePiece[]> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const size = Math.min(img.naturalWidth, img.naturalHeight);
        const offsetX = (img.naturalWidth - size) / 2;
        const offsetY = (img.naturalHeight - size) / 2;

        const pieceWidth = size / gridCount;
        const pieceHeight = size / gridCount;

        const createdPieces: PuzzlePiece[] = [];
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('No se pudo inicializar el contexto de lienzo'));
          return;
        }

        const targetResolution = 300; // Resolución limpia por pieza
        canvas.width = targetResolution;
        canvas.height = targetResolution;

        for (let row = 0; row < gridCount; row++) {
          for (let col = 0; col < gridCount; col++) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(
              img,
              offsetX + col * pieceWidth,
              offsetY + row * pieceHeight,
              pieceWidth,
              pieceHeight,
              0,
              0,
              targetResolution,
              targetResolution
            );

            const id = row * gridCount + col;
            createdPieces.push({
              id,
              row,
              col,
              dataUrl: canvas.toDataURL('image/jpeg', 0.92),
            });
          }
        }

        resolve(createdPieces);
      };
      img.onerror = () => reject(new Error('Error al cargar la imagen seleccionada'));
      img.src = imgUrl;
    });
  };

  // Iniciar partida
  const handleStartGame = async () => {
    try {
      const sliced = await sliceImageIntoPieces(selectedImage, difficulty);
      const totalCount = difficulty * difficulty;

      setPieces(sliced);
      // Barajar las piezas para la bandeja
      const shuffled = [...sliced].sort(() => Math.random() - 0.5);
      setTrayPieces(shuffled);
      setBoardSlots(new Array(totalCount).fill(null));
      setMoves(0);
      setSeconds(0);
      setSelectedPieceId(null);
      setDraggedPieceId(null);
      setGameState('playing');
    } catch (err) {
      console.error('Error al inicializar rompecabezas:', err);
    }
  };

  // Colocar pieza en casilla (vía drag o vía tap)
  const placePieceInSlot = (piece: PuzzlePiece, slotIndex: number) => {
    setMoves((prev) => prev + 1);

    // ¿Es la casilla correcta para esta pieza?
    if (piece.id === slotIndex) {
      playSnapSound();

      // Colocar en el tablero
      setBoardSlots((prev) => {
        const next = [...prev];
        next[slotIndex] = piece;
        return next;
      });

      // Retirar de la bandeja
      setTrayPieces((prev) => prev.filter((p) => p.id !== piece.id));
      setSelectedPieceId(null);
      setDraggedPieceId(null);

      // Verificar si se completó el juego
      const remainingTray = trayPieces.filter((p) => p.id !== piece.id);
      if (remainingTray.length === 0) {
        setTimeout(() => {
          setGameState('victory');
          playVictoryFanfare();
        }, 350);
      }
    } else {
      // Casilla incorrecta
      playWrongSound();
      setWrongSlotIndex(slotIndex);
      setTimeout(() => setWrongSlotIndex(null), 400);
      setSelectedPieceId(null);
      setDraggedPieceId(null);
    }
  };

  // Drag & drop handlers
  const handleDragStart = (piece: PuzzlePiece) => {
    setDraggedPieceId(piece.id);
  };

  const handleDropOnSlot = (e: React.DragEvent, slotIndex: number) => {
    e.preventDefault();
    if (draggedPieceId === null) return;
    const piece = trayPieces.find((p) => p.id === draggedPieceId);
    if (piece) {
      placePieceInSlot(piece, slotIndex);
    }
  };

  // Tap-to-place handler
  const handleSlotClick = (slotIndex: number) => {
    if (boardSlots[slotIndex] !== null) return; // Ya ocupada

    if (selectedPieceId !== null) {
      const piece = trayPieces.find((p) => p.id === selectedPieceId);
      if (piece) {
        placePieceInSlot(piece, slotIndex);
      }
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-4">
      {/* Barra superior con navegación */}
      <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-stone-200/80 dark:border-white/10">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-stone-600 dark:text-stone-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors py-1.5 px-3 rounded-lg hover:bg-stone-100 dark:hover:bg-white/5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al catálogo</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setSoundEnabled((prev) => !prev)}
            aria-label={soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'}
            className="p-2 text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 rounded-lg hover:bg-stone-100 dark:hover:bg-white/5 transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* VISTA 1: CONFIGURACIÓN / ELECCIÓN DE FOTO Y DIFICULTAD                    */}
      {/* ========================================================================= */}
      {gameState === 'setup' && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 dark:bg-stone-900/80 backdrop-blur-md rounded-3xl border border-stone-200/80 dark:border-white/10 p-6 sm:p-10 shadow-sm"
        >
          <div className="max-w-2xl mx-auto text-center mb-8">
            <span className="text-xs uppercase tracking-widest text-rose-600 dark:text-rose-400 font-semibold mb-2 block">
              Nuevo rincón interactivo
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl text-stone-900 dark:text-stone-100 mb-3">
              Rompecabezas de Recuerdos
            </h1>
            <p className="text-sm text-stone-600 dark:text-stone-300">
              Armen juntos sus momentos más especiales. Sube cualquier fotografía propia desde tu
              dispositivo o elige una de nuestra colección para convertirla en un rompecabezas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start mb-8">
            {/* Columna Izquierda: Vista previa de la foto seleccionada */}
            <div className="flex flex-col items-center">
              <div className="relative w-full max-w-[340px] aspect-square rounded-2xl overflow-hidden border-2 border-stone-200 dark:border-white/10 shadow-md bg-stone-100 dark:bg-stone-800">
                <img
                  src={selectedImage}
                  alt="Foto para el rompecabezas"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-white text-[11px] px-2.5 py-1 rounded-full font-medium">
                  {difficulty}x{difficulty} ({difficulty * difficulty} piezas)
                </div>
              </div>

              {/* Botón para subir foto propia desde dispositivo */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 hover:border-rose-400 dark:hover:border-rose-500 rounded-xl text-xs font-semibold text-stone-800 dark:text-stone-200 hover:text-rose-600 dark:hover:text-rose-400 shadow-xs transition-all w-full max-w-[340px] justify-center"
              >
                <Upload className="w-4 h-4 text-rose-500" />
                <span>Subir foto desde este dispositivo</span>
              </button>
            </div>

            {/* Columna Derecha: Opciones y Presets */}
            <div className="space-y-6">
              {/* Selector de dificultad */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-2.5">
                  Nivel de reto
                </label>
                <div className="grid grid-cols-3 gap-2 p-1.5 bg-stone-100/90 dark:bg-stone-800/90 rounded-2xl border border-stone-200/80 dark:border-white/5">
                  <button
                    onClick={() => setDifficulty(3)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all flex flex-col items-center gap-0.5 ${
                      difficulty === 3
                        ? 'bg-white dark:bg-stone-700 text-rose-600 dark:text-rose-300 shadow-xs'
                        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
                    }`}
                  >
                    <span>3x3</span>
                    <span className="text-[10px] opacity-75 font-normal">9 piezas</span>
                  </button>
                  <button
                    onClick={() => setDifficulty(4)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all flex flex-col items-center gap-0.5 ${
                      difficulty === 4
                        ? 'bg-white dark:bg-stone-700 text-rose-600 dark:text-rose-300 shadow-xs'
                        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
                    }`}
                  >
                    <span>4x4</span>
                    <span className="text-[10px] opacity-75 font-normal">16 piezas</span>
                  </button>
                  <button
                    onClick={() => setDifficulty(5)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all flex flex-col items-center gap-0.5 ${
                      difficulty === 5
                        ? 'bg-white dark:bg-stone-700 text-rose-600 dark:text-rose-300 shadow-xs'
                        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
                    }`}
                  >
                    <span>5x5</span>
                    <span className="text-[10px] opacity-75 font-normal">25 piezas</span>
                  </button>
                </div>
              </div>

              {/* Galería de muestras precargadas */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-2.5">
                  O elige una foto de muestra
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {PRESET_PHOTOS.map((photo) => (
                    <button
                      key={photo.id}
                      onClick={() => setSelectedImage(photo.url)}
                      className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                        selectedImage === photo.url
                          ? 'border-rose-500 scale-[1.03] shadow-md ring-2 ring-rose-500/20'
                          : 'border-transparent hover:border-stone-300 dark:hover:border-stone-700 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={photo.url}
                        alt={photo.title}
                        className="w-full h-full object-cover"
                      />
                      {selectedImage === photo.url && (
                        <div className="absolute inset-0 bg-rose-500/20 flex items-center justify-center">
                          <Check className="w-5 h-5 text-white drop-shadow" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Botón de inicio */}
              <div className="pt-2">
                <button
                  onClick={handleStartGame}
                  className="w-full py-3.5 px-6 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-medium text-sm tracking-wide shadow-lg shadow-rose-600/20 hover:shadow-rose-600/30 transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Comenzar rompecabezas</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* ========================================================================= */}
      {/* VISTA 2: PARTIDA EN JUEGO (TABLERO + BANDEJA DE PIEZAS)                   */}
      {/* ========================================================================= */}
      {gameState === 'playing' && (
        <div className="space-y-6">
          {/* Barra de métricas y herramientas */}
          <div className="bg-white/80 dark:bg-stone-900/80 backdrop-blur-md rounded-2xl border border-stone-200/80 dark:border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-4">
            {/* Contadores tabulares */}
            <div className="flex items-center gap-6 text-xs sm:text-sm text-stone-700 dark:text-stone-300 font-medium">
              <div className="flex items-center gap-2">
                <Timer className="w-4 h-4 text-rose-500" />
                <span className="font-mono tabular-nums text-stone-900 dark:text-stone-100 font-semibold">
                  {formatTime(seconds)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Footprints className="w-4 h-4 text-amber-500" />
                <span>Movimientos:</span>
                <span className="font-mono tabular-nums text-stone-900 dark:text-stone-100 font-semibold">
                  {moves}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Grid3X3 className="w-4 h-4 text-emerald-500" />
                <span>Restantes:</span>
                <span className="font-mono tabular-nums text-stone-900 dark:text-stone-100 font-semibold">
                  {trayPieces.length} / {pieces.length}
                </span>
              </div>
            </div>

            {/* Botones de ayuda visual */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowGhost((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  showGhost
                    ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300'
                    : 'bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300'
                }`}
                title="Muestra u oculta la guía tenue de fondo"
              >
                {showGhost ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>Guía</span>
              </button>

              <button
                onClick={() => setShowFullPreview((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-rose-400 transition-colors"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Original</span>
              </button>

              <button
                onClick={() => setGameState('setup')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:text-rose-600 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reiniciar</span>
              </button>
            </div>
          </div>

          {/* Modal / Vista rápida de foto original */}
          <AnimatePresence>
            {showFullPreview && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="p-4 bg-stone-900/95 rounded-2xl flex flex-col items-center justify-center gap-3 border border-stone-800"
              >
                <div className="relative max-w-[260px] aspect-square rounded-xl overflow-hidden shadow-xl border border-white/20">
                  <img src={selectedImage} alt="Foto original" className="w-full h-full object-cover" />
                </div>
                <button
                  onClick={() => setShowFullPreview(false)}
                  className="text-xs text-stone-300 hover:text-white underline"
                >
                  Cerrar vista original
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tablero central */}
          <div className="flex flex-col items-center justify-center">
            <div
              className="relative p-2.5 sm:p-4 rounded-3xl bg-white/90 dark:bg-stone-900/90 backdrop-blur-md border border-stone-200/90 dark:border-white/10 shadow-lg"
              style={{
                width: 'min(92vw, 480px)',
                height: 'min(92vw, 480px)',
              }}
            >
              {/* Imagen fantasma de referencia opcional */}
              {showGhost && (
                <div className="absolute inset-2.5 sm:inset-4 rounded-2xl overflow-hidden pointer-events-none opacity-20 dark:opacity-15">
                  <img
                    src={selectedImage}
                    alt="Guía fantasma"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Rejilla de casillas */}
              <div
                className="relative w-full h-full grid gap-1.5 sm:gap-2 rounded-2xl overflow-hidden"
                style={{
                  gridTemplateColumns: `repeat(${difficulty}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${difficulty}, minmax(0, 1fr))`,
                }}
              >
                {boardSlots.map((pieceInSlot, idx) => {
                  const isWrong = wrongSlotIndex === idx;

                  return (
                    <div
                      key={idx}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleDropOnSlot(e, idx)}
                      onClick={() => handleSlotClick(idx)}
                      className={`relative w-full h-full rounded-xl transition-all flex items-center justify-center overflow-hidden cursor-pointer ${
                        pieceInSlot
                          ? 'border border-stone-200/50 dark:border-stone-800/50 shadow-xs'
                          : selectedPieceId !== null
                          ? 'border-2 border-dashed border-rose-400/80 bg-rose-50/20 dark:bg-rose-950/20 hover:bg-rose-100/30'
                          : 'border border-stone-300/60 dark:border-stone-800/80 bg-stone-100/40 dark:bg-stone-800/20'
                      } ${isWrong ? 'border-red-500 bg-red-100/30 dark:bg-red-950/30 animate-shake' : ''}`}
                    >
                      {pieceInSlot ? (
                        <motion.img
                          initial={{ scale: 0.85, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.15 }}
                          src={pieceInSlot.dataUrl}
                          alt={`Pieza ${pieceInSlot.id}`}
                          className="w-full h-full object-cover select-none pointer-events-none"
                        />
                      ) : (
                        <span className="text-[10px] text-stone-400 dark:text-stone-600 font-mono select-none">
                          {idx + 1}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Indicador de ayuda táctil */}
            <p className="mt-3 text-xs text-stone-500 dark:text-stone-400 text-center">
              Arrastra una pieza al tablero o tócala en la bandeja y luego toca la casilla vacía.
            </p>
          </div>

          {/* Bandeja de piezas restantes */}
          <div className="bg-white/80 dark:bg-stone-900/80 backdrop-blur-md rounded-3xl border border-stone-200/80 dark:border-white/10 p-4 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-3 px-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                Bandeja de piezas ({trayPieces.length})
              </span>
              {selectedPieceId !== null && (
                <span className="text-xs text-rose-600 dark:text-rose-400 font-medium animate-pulse">
                  Pieza seleccionada · Toca una casilla del tablero
                </span>
              )}
            </div>

            {trayPieces.length > 0 ? (
              <div className="flex items-center gap-3 overflow-x-auto pb-3 pt-1 px-1 scrollbar-thin scrollbar-thumb-stone-300 dark:scrollbar-thumb-stone-700">
                {trayPieces.map((piece) => {
                  const isSelected = selectedPieceId === piece.id;

                  return (
                    <motion.div
                      key={piece.id}
                      draggable
                      onDragStart={() => handleDragStart(piece)}
                      onClick={() =>
                        setSelectedPieceId((prev) => (prev === piece.id ? null : piece.id))
                      }
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      className={`relative flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden cursor-grab active:cursor-grabbing transition-all ${
                        isSelected
                          ? 'ring-4 ring-rose-500 shadow-lg scale-105'
                          : 'border-2 border-stone-200/80 dark:border-stone-700 hover:border-rose-400 shadow-xs'
                      }`}
                    >
                      <img
                        src={piece.dataUrl}
                        alt={`Pieza ${piece.id}`}
                        className="w-full h-full object-cover select-none pointer-events-none"
                      />
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center justify-center gap-2">
                <Check className="w-4 h-4" />
                <span>¡Todas las piezas han sido colocadas en el tablero!</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VISTA 3: CELEBRACIÓN DE VICTORIA LIMPIA Y ARMONIOSA                       */}
      {/* ========================================================================= */}
      {gameState === 'victory' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="max-w-2xl mx-auto bg-white/90 dark:bg-stone-900/90 backdrop-blur-md rounded-3xl border border-stone-200/80 dark:border-white/10 p-6 sm:p-10 shadow-lg text-center"
        >
          <div className="inline-flex p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 mb-4">
            <Trophy className="w-8 h-8" />
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl text-stone-900 dark:text-stone-100 mb-2 font-normal">
            ¡Momento Completado!
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-300 max-w-md mx-auto mb-6">
            Han reconstruido esta fotografía con paciencia y complicidad.
          </p>

          {/* Fotografía limpia y completa en marco editorial */}
          <div className="relative w-full max-w-[380px] mx-auto aspect-square rounded-2xl overflow-hidden border-2 border-rose-300/80 dark:border-rose-500/30 shadow-xl mb-6">
            <img
              src={selectedImage}
              alt="Fotografía armada completa"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Estadísticas limpias sin adornos innecesarios */}
          <div className="flex items-center justify-center gap-8 py-3 mb-8 border-y border-stone-200/60 dark:border-white/10 text-xs sm:text-sm text-stone-600 dark:text-stone-300">
            <div>
              <span className="block text-[11px] uppercase tracking-wider text-stone-400">
                Tiempo
              </span>
              <span className="font-mono tabular-nums text-base font-semibold text-stone-900 dark:text-stone-100">
                {formatTime(seconds)}
              </span>
            </div>
            <div className="w-px h-6 bg-stone-200 dark:bg-stone-800" />
            <div>
              <span className="block text-[11px] uppercase tracking-wider text-stone-400">
                Movimientos
              </span>
              <span className="font-mono tabular-nums text-base font-semibold text-stone-900 dark:text-stone-100">
                {moves}
              </span>
            </div>
            <div className="w-px h-6 bg-stone-200 dark:bg-stone-800" />
            <div>
              <span className="block text-[11px] uppercase tracking-wider text-stone-400">
                Dificultad
              </span>
              <span className="font-mono tabular-nums text-base font-semibold text-stone-900 dark:text-stone-100">
                {difficulty}x{difficulty}
              </span>
            </div>
          </div>

          {/* Acciones para continuar */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={handleStartGame}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs tracking-wide shadow-md shadow-rose-600/20 transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Jugar otra vez</span>
            </button>

            <button
              onClick={() => setGameState('setup')}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 hover:border-rose-400 text-stone-800 dark:text-stone-200 font-medium text-xs transition-all flex items-center justify-center gap-2"
            >
              <ImageIcon className="w-3.5 h-3.5 text-rose-500" />
              <span>Elegir otra foto</span>
            </button>

            <button
              onClick={onBack}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 font-medium text-xs transition-colors"
            >
              Volver al catálogo
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
