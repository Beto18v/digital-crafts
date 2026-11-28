import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  AnimatePresence,
  PanInfo,
} from 'framer-motion';
import {
  Home,
  LayoutGrid,
  Heart,
  ArrowUp,
  Sun,
  Moon,
  SlidersHorizontal,
  Gamepad2,
  Palette,
  Utensils,
  Sparkles,
  ChevronUp,
} from 'lucide-react';
import { Language } from '../types';
import { triggerHaptic } from '../utils/haptics';

/**
 * Textos centralizados de la barra de navegación flotante.
 */
const TEXTOS = {
  inicio: {
    tooltip: 'Inicio',
    ariaLabel: 'Ir al inicio de nuestro espacio',
  },
  rincones: {
    tooltip: 'Nuestros rincones',
    ariaLabel: 'Explorar nuestros rincones',
  },
  filtros: {
    tooltip: 'Filtrar rincones',
    ariaLabel: 'Ver categorías y filtros',
  },
  corazon: {
    tooltip: 'Un latido con amor',
    ariaLabel: 'Enviar un latido de amor',
  },
  temaClaro: {
    tooltip: 'Luz de velas (Modo claro)',
    ariaLabel: 'Cambiar a modo claro con luz de velas',
  },
  temaOscuro: {
    tooltip: 'Noche estrellada (Modo oscuro)',
    ariaLabel: 'Cambiar a modo noche estrellada',
  },
  volverArriba: {
    tooltip: 'Volver arriba',
    ariaLabel: 'Subir suavemente al inicio',
  },
  mostrarMenu: 'Desliza hacia arriba o toca para mostrar el menú',
};

interface FloatingDockProps {
  lang?: Language;
  onToggleLang?: () => void;
  onScrollToTop: () => void;
  onGoHome?: () => void;
  onScrollToBento: () => void;
  onLoveSparkle?: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  activeFilter?: string;
  onFilterChange?: (filter: string) => void;
  isOnlyFavorites?: boolean;
  favoritesCount?: number;
  totalProjectsCount?: number;
  /** True cuando el usuario está dentro de un juego o del lienzo de dibujo */
  isInActivity?: boolean;
  /** True cuando la vista activa tiene su propia barra fija inferior en móvil (ej. ColoringStudio) */
  hasBottomToolbar?: boolean;
}

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  tooltip: string;
  ariaLabel: string;
  isSpecialHeart?: boolean;
}

const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  onClick,
  tooltip,
  ariaLabel,
  isSpecialHeart = false,
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isPulsing, setIsPulsing] = useState(false);

  // Motion values for physical cursor attraction
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth tactile spring physics
  const springX = useSpring(mouseX, { stiffness: 220, damping: 15, mass: 0.12 });
  const springY = useSpring(mouseY, { stiffness: 220, damping: 15, mass: 0.12 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const pullX = (e.clientX - centerX) * 0.32;
    const pullY = (e.clientY - centerY) * 0.32;

    mouseX.set(pullX);
    mouseY.set(pullY);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setIsHovered(false);
  };

  const handleClick = () => {
    if (isSpecialHeart) {
      setIsPulsing(true);
      setTimeout(() => setIsPulsing(false), 900);
    }
    onClick();
  };

  return (
    <div className="relative flex items-center justify-center">
      {/* Tooltip Label */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.92 }}
            animate={{ opacity: 1, y: -42, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.92 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="hidden sm:block absolute bottom-full mb-1 z-30 pointer-events-none whitespace-nowrap px-3 py-1 rounded-full text-[11px] font-medium bg-stone-900/90 dark:bg-stone-100/95 text-stone-100 dark:text-stone-900 shadow-lg backdrop-blur-md border border-white/10 dark:border-stone-900/10"
          >
            {tooltip}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Magnetic Button */}
      <motion.button
        ref={ref}
        type="button"
        onClick={handleClick}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        whileTap={{ scale: 0.88 }}
        style={{ x: springX, y: springY }}
        aria-label={ariaLabel}
        className={`relative w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 cursor-pointer ${
          isSpecialHeart
            ? 'text-rose-600 dark:text-rose-400 bg-rose-50/70 dark:bg-rose-950/40 hover:bg-rose-100/80 dark:hover:bg-rose-900/50 active:bg-rose-200/80 shadow-xs'
            : 'text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white hover:bg-stone-100/70 dark:hover:bg-white/10 active:bg-stone-200/60'
        }`}
      >
        {/* Heart ripple animation when clicked */}
        {isSpecialHeart && isPulsing && (
          <motion.span
            initial={{ scale: 1, opacity: 0.8 }}
            animate={{ scale: 2.2, opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="absolute inset-0 rounded-full bg-rose-400/40 pointer-events-none -z-10"
          />
        )}

        <motion.div
          animate={
            isSpecialHeart && isPulsing
              ? { scale: [1, 1.35, 1.1, 1.25, 1] }
              : {}
          }
          transition={{ duration: 0.6 }}
        >
          {children}
        </motion.div>
      </motion.button>
    </div>
  );
};

/** Verifica si el objetivo táctil pertenece a un lienzo o elemento interactivo donde no debe interferir el gesto del dock */
function shouldIgnoreSwipeTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest('canvas, [data-no-dock-gesture]')) return true;

  let el: Element | null = target;
  while (el && el !== document.body) {
    const touchAction = window.getComputedStyle(el).touchAction;
    if (touchAction === 'none') return true;
    el = el.parentElement;
  }
  return false;
}

export const FloatingDock: React.FC<FloatingDockProps> = ({
  onScrollToTop,
  onGoHome,
  onScrollToBento,
  onLoveSparkle,
  isDarkMode,
  onToggleTheme,
  activeFilter = 'all',
  onFilterChange,
  isOnlyFavorites = false,
  favoritesCount = 0,
  totalProjectsCount = 10,
  isInActivity = false,
  hasBottomToolbar = false,
}) => {
  const [showFilters, setShowFilters] = useState(false);
  // Dentro de juegos o lienzo empieza escondido para nunca tapar botones ni controles
  const [isVisible, setIsVisible] = useState(!isInActivity);
  const [isDockHovered, setIsDockHovered] = useState(false);

  const dockNavRef = useRef<HTMLElement>(null);
  const lastScrollYRef = useRef<number>(0);
  const hideTimerRef = useRef<number | null>(null);

  const revealDock = useCallback((withHaptic = false) => {
    setIsVisible((prev) => {
      if (!prev && withHaptic) {
        triggerHaptic('light');
      }
      return true;
    });
  }, []);

  const hideDock = useCallback(() => {
    setIsVisible(false);
    setShowFilters(false);
  }, []);

  // Reiniciar visibilidad al cambiar entre catálogo principal y juegos/dibujo
  useEffect(() => {
    if (isInActivity) {
      setIsVisible(false);
      setShowFilters(false);
    } else {
      setIsVisible(true);
    }
    lastScrollYRef.current = window.scrollY;
  }, [isInActivity]);

  // Auto-ocultar suavemente después de unos segundos cuando se abrió dentro de un juego
  useEffect(() => {
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }

    if (isInActivity && isVisible && !showFilters && !isDockHovered) {
      hideTimerRef.current = window.setTimeout(() => {
        setIsVisible(false);
      }, 5500);
    }

    return () => {
      if (hideTimerRef.current) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, [isInActivity, isVisible, showFilters, isDockHovered]);

  // Ocultar al tocar fuera del menú cuando estamos dentro de un juego/lienzo
  useEffect(() => {
    if (!isInActivity || !isVisible) return;

    const handleOutsidePointerDown = (e: PointerEvent) => {
      if (dockNavRef.current && !dockNavRef.current.contains(e.target as Node)) {
        hideDock();
      }
    };

    // Delay mínimo para no cerrarlo en el mismo gesto que lo abrió
    const timer = window.setTimeout(() => {
      document.addEventListener('pointerdown', handleOutsidePointerDown, { passive: true });
    }, 180);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('pointerdown', handleOutsidePointerDown);
    };
  }, [isInActivity, isVisible, hideDock]);

  // Escuchar scroll: ocultar al bajar y mostrar al subir en el catálogo
  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollYRef.current;

      if (!isInActivity) {
        if (currentY < 50) {
          setIsVisible(true);
        } else if (delta > 12) {
          setIsVisible(false);
          setShowFilters(false);
        } else if (delta < -14) {
          setIsVisible(true);
        }
      } else if (delta > 16) {
        // Dentro de un juego: al bajar se oculta, solo reaparece deslizando hacia arriba desde el borde inferior
        setIsVisible(false);
        setShowFilters(false);
      }

      lastScrollYRef.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isInActivity]);

  // Gesto táctil nativo: deslizar el dedo hacia arriba desde el borde inferior para mostrar el menú
  useEffect(() => {
    let startX = 0;
    let startY = 0;
    let tracking = false;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const touch = e.touches[0];
      // Zona sensible en el borde inferior (no bloquea taps sobre botones)
      const edgeZone = hasBottomToolbar ? 84 : 72;
      if (touch.clientY < window.innerHeight - edgeZone) {
        tracking = false;
        return;
      }
      if (shouldIgnoreSwipeTarget(e.target)) {
        tracking = false;
        return;
      }
      startX = touch.clientX;
      startY = touch.clientY;
      tracking = true;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!tracking || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const dy = startY - touch.clientY; // positivo = deslizar hacia arriba
      const dx = Math.abs(touch.clientX - startX);

      if (dy >= 30 && dy > dx * 1.35) {
        tracking = false;
        revealDock(true);
      } else if (dy <= -28 && Math.abs(dy) > dx * 1.35) {
        tracking = false;
        hideDock();
      }
    };

    const handleTouchEnd = () => {
      tracking = false;
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [hasBottomToolbar, revealDock, hideDock]);

  const filterOptions = [
    { id: 'all', label: 'Todos', icon: Sparkles, count: totalProjectsCount },
    { id: 'games', label: 'Juegos', icon: Gamepad2, count: 10 },
    { id: 'art', label: 'Arte', icon: Palette, count: 1 },
    { id: 'cooking', label: 'Veladas', icon: Utensils, count: 1 },
    { id: 'favorites', label: 'Favoritos', icon: Heart, count: favoritesCount },
  ];

  const hasCustomFilter = activeFilter !== 'all' || isOnlyFavorites;

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 24 || info.velocity.y > 180) {
      triggerHaptic('light');
      hideDock();
    }
  };

  // En móvil dentro de ColoringStudio, cuando el dock se revela queda justo encima de la barra de herramientas
  const dockPositionClass = hasBottomToolbar
    ? 'bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] sm:bottom-6'
    : 'bottom-4 sm:bottom-6 mb-[env(safe-area-inset-bottom,0px)]';

  return (
    <>
      {/* Indicador sutil inferior cuando el menú está escondido */}
      <AnimatePresence>
        {!isVisible && (
          <motion.div
            key="dock-hidden-cue"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
            className={`fixed bottom-0 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center pb-[max(4px,env(safe-area-inset-bottom,0px))] ${
              hasBottomToolbar ? 'pointer-events-none sm:pointer-events-auto' : 'pointer-events-auto'
            }`}
          >
            {/* En móvil sobre ColoringStudio: solo una línea guía sutil no bloqueante para indicar el gesto deslizar hacia arriba */}
            {hasBottomToolbar && (
              <div
                aria-hidden="true"
                className="sm:hidden w-10 h-1 rounded-full bg-stone-500/45 dark:bg-stone-400/45 mb-0.5"
              />
            )}

            {/* Tirador interactivo (siempre disponible en escritorio, y en móvil cuando no hay barra fija inferior) */}
            <button
              type="button"
              onClick={() => revealDock(true)}
              aria-label={TEXTOS.mostrarMenu}
              className={`${
                hasBottomToolbar ? 'hidden sm:flex' : 'flex'
              } items-center gap-1.5 px-4 py-1.5 mb-1.5 rounded-full bg-white/80 dark:bg-stone-900/80 backdrop-blur-xl border border-stone-200/80 dark:border-white/15 shadow-md text-[11px] font-medium text-stone-600 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white hover:bg-white dark:hover:bg-stone-800 transition-all cursor-pointer active:scale-95`}
            >
              <ChevronUp className="w-3.5 h-3.5 text-rose-500" />
              <span className="hidden sm:inline">Menú</span>
              <span className="sm:hidden w-8 h-1 rounded-full bg-stone-400/70 dark:bg-stone-500/70" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dock principal flotante (desliza desde abajo al aparecer y se oculta al arrastrar hacia abajo) */}
      <AnimatePresence>
        {isVisible && (
          <nav
            ref={dockNavRef}
            role="navigation"
            aria-label="Barra de navegación de nuestro espacio"
            onMouseEnter={() => setIsDockHovered(true)}
            onMouseLeave={() => setIsDockHovered(false)}
            className={`fixed left-1/2 -translate-x-1/2 z-50 pointer-events-auto ${dockPositionClass}`}
          >
            {/* Submenú de filtros flotante conectado al dock */}
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 flex items-center gap-1 sm:gap-1.5 p-1.5 rounded-2xl bg-white/95 dark:bg-stone-900/95 backdrop-blur-2xl border border-stone-200/90 dark:border-white/15 shadow-[0_16px_40px_rgba(0,0,0,0.18)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.7)] z-50 whitespace-nowrap"
                >
                  {filterOptions.map((opt) => {
                    const Icon = opt.icon;
                    const isActive =
                      opt.id === 'favorites'
                        ? isOnlyFavorites
                        : activeFilter === opt.id && !isOnlyFavorites;

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          if (onFilterChange) {
                            onFilterChange(opt.id);
                          }
                          onScrollToBento();
                          setShowFilters(false);
                        }}
                        className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer ${
                          isActive
                            ? 'bg-rose-500 text-white font-semibold shadow-xs'
                            : 'text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-white/10'
                        }`}
                      >
                        <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-rose-500/80'}`} />
                        <span className="text-[11px] sm:text-xs">{opt.label}</span>
                        {opt.count !== undefined && (
                          <span
                            className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                              isActive
                                ? 'bg-rose-600 text-white font-bold'
                                : 'bg-stone-200/70 dark:bg-stone-800 text-stone-500 dark:text-stone-400'
                            }`}
                          >
                            {opt.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div
              key="floating-dock-pill"
              initial={{ y: 80, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 88, opacity: 0, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 90 }}
              dragElastic={{ top: 0.05, bottom: 0.45 }}
              onDragEnd={handleDragEnd}
              className="flex flex-col items-center rounded-full bg-white/80 dark:bg-stone-900/85 backdrop-blur-2xl border border-white/60 dark:border-white/15 shadow-[0_12px_45px_rgba(40,25,25,0.14)] dark:shadow-[0_16px_50px_rgba(0,0,0,0.65)] ring-1 ring-stone-900/5 dark:ring-white/10 transition-colors duration-300 touch-pan-x"
            >
              <div className="flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2.5">
                {/* 1. Inicio */}
                <MagneticButton
                  onClick={() => {
                    if (isInActivity && onGoHome) {
                      onGoHome();
                    } else {
                      onScrollToTop();
                    }
                  }}
                  tooltip={TEXTOS.inicio.tooltip}
                  ariaLabel={TEXTOS.inicio.ariaLabel}
                >
                  <Home className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.8]" />
                </MagneticButton>

                {/* 2. Nuestros Rincones */}
                <MagneticButton
                  onClick={onScrollToBento}
                  tooltip={TEXTOS.rincones.tooltip}
                  ariaLabel={TEXTOS.rincones.ariaLabel}
                >
                  <LayoutGrid className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.8]" />
                </MagneticButton>

                {/* 3. Filtros interactivos en el menú inferior */}
                <MagneticButton
                  onClick={() => setShowFilters((prev) => !prev)}
                  tooltip={hasCustomFilter ? 'Filtro activo (clic para cambiar)' : TEXTOS.filtros.tooltip}
                  ariaLabel={TEXTOS.filtros.ariaLabel}
                >
                  <div className="relative">
                    <SlidersHorizontal className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.8]" />
                    {hasCustomFilter && (
                      <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-stone-900 animate-pulse" />
                    )}
                  </div>
                </MagneticButton>

                {/* Separador romántico */}
                <div className="h-5 w-px bg-stone-300/60 dark:bg-stone-700/60 mx-0.5" aria-hidden="true" />

                {/* 4. Botón de latido con corazón */}
                <MagneticButton
                  onClick={() => {
                    if (onLoveSparkle) onLoveSparkle();
                  }}
                  tooltip={TEXTOS.corazon.tooltip}
                  ariaLabel={TEXTOS.corazon.ariaLabel}
                  isSpecialHeart={true}
                >
                  <Heart className="w-4 h-4 sm:w-5 sm:h-5 fill-rose-500 text-rose-500 stroke-[1.8]" />
                </MagneticButton>

                {/* Separador romántico */}
                <div className="h-5 w-px bg-stone-300/60 dark:bg-stone-700/60 mx-0.5" aria-hidden="true" />

                {/* 5. Luz de velas / Noche estrellada */}
                <MagneticButton
                  onClick={onToggleTheme}
                  tooltip={isDarkMode ? TEXTOS.temaClaro.tooltip : TEXTOS.temaOscuro.tooltip}
                  ariaLabel={isDarkMode ? TEXTOS.temaClaro.ariaLabel : TEXTOS.temaOscuro.ariaLabel}
                >
                  <motion.div
                    key={isDarkMode ? 'dark' : 'light'}
                    initial={{ rotate: -40, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    transition={{ duration: 0.25 }}
                  >
                    {isDarkMode ? (
                      <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 stroke-[1.8]" />
                    ) : (
                      <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-stone-700 stroke-[1.8]" />
                    )}
                  </motion.div>
                </MagneticButton>

                {/* 6. Subir suavemente */}
                <MagneticButton
                  onClick={onScrollToTop}
                  tooltip={TEXTOS.volverArriba.tooltip}
                  ariaLabel={TEXTOS.volverArriba.ariaLabel}
                >
                  <ArrowUp className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.8]" />
                </MagneticButton>
              </div>
            </motion.div>
          </nav>
        )}
      </AnimatePresence>
    </>
  );
};
