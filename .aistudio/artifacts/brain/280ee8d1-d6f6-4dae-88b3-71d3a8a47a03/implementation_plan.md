# Rompecabezas de Recuerdos (Jigsaw Puzzle)

Un nuevo rincón interactivo para *Our Digital Crafts* donde la pareja puede armar rompecabezas a partir de cualquier fotografía subida desde su dispositivo o de la galería, arrastrando las piezas desde una bandeja hacia el tablero con una celebración limpia y armoniosa al completar la imagen.

### User Review & Critical Decisions

> [!IMPORTANT]
> Decisiones confirmadas a partir de tus respuestas en la fase de aclaración:
> - **Mecánica de juego**: Piezas arrastrables desde una bandeja inferior/lateral hacia las casillas del tablero, con opción adicional de toque (tocar pieza en bandeja y luego casilla) para máxima comodidad táctil en dispositivos móviles.
> - **Selección de imágenes**: Soporte prioritario para subir cualquier fotografía propia desde el dispositivo (con recorte/centrado automático y vista previa), además de una pequeña selección de fotos románticas de muestra del proyecto para empezar de inmediato sin archivos previos.
> - **Celebración de victoria**: Celebración elegante y limpia sin sobrecarga visual, mostrando la fotografía reconstruida en alta definición, tiempo transcurrido, número de movimientos y un acorde armónico generado con la Web Audio API nativa (sin librerías externas).

- **Nivel de dificultad inicial recomendado**: Selector de 3 niveles: 3x3 (9 piezas, modo relajado), 4x4 (16 piezas, modo clásico) y 5x5 (25 piezas, modo reto).

---

### 1. Overview & Core Concept

- **Qué hace**: Permite a la pareja seleccionar o subir una foto especial (un viaje, una cita o un recuerdo favorito) y convertirla al instante en un rompecabezas interactivo. Las piezas se barajan y colocan en una bandeja flotante con scroll horizontal/vertical. El usuario arrastra o toca cada pieza para colocarla en la cuadrícula del tablero; si la posición es correcta, la pieza encaja con un sonido suave de ensamblaje. Al terminar, la foto se unifica suavemente y suena un acorde de celebración.
- **Audiencia objetivo**: Parejas que disfrutan de actividades tranquilas, colaborativas y estéticamente cuidadas desde su teléfono o computadora.
- **Valor clave**: Una experiencia táctil fluida, íntima y rejugable que transforma cualquier foto personal en una dinámica lúdica compartida.

---

### 2. User Experience & Visual Design

#### Flujo de usuario paso a paso:
1. **Acceso al juego**: Desde el Bento Grid principal de *Our Digital Crafts*, una nueva tarjeta destacada "Rompecabezas de Recuerdos" invita al usuario a ingresar con un solo toque.
2. **Selección / Subida de foto**:
   - Zona de subida estilo "Dropzone" artesanal para arrastrar o cargar fotos (PNG, JPG, WebP) desde la galería del móvil o disco.
   - Selector rápido con 4 imágenes románticas precargadas (`/public/romantic/*` y `/public/us/*`) para probar de inmediato.
   - Selector de dificultad (3x3 Fácil · 4x4 Clásico · 5x5 Reto).
3. **Tablero de juego y Bandeja de piezas**:
   - **Tablero central**: Cuadrícula con siluetas sutiles, botón para alternar "Guía fantasma" (marca de agua tenue de la imagen de fondo) y vista previa rápida ("Ver original").
   - **Bandeja de piezas**: Carrusel horizontal en móviles y panel ordenado en escritorio con las piezas desordenadas. Cada pieza muestra su fragmento exacto de imagen generado mediante Canvas 2D.
   - **Interacción dual**: Arrastrar y soltar (Drag & Drop nativo y touch events) o selección táctil ("Tap piece -> Tap slot") para que funcione al 100% en pantallas móviles sin fricción.
4. **Respuesta inmediata al encaje**:
   - Microanimación de fijación (`scale` y `opacity`) cuando la pieza encaja en su casilla correcta.
   - Si se coloca en un lugar erróneo o se suelta fuera, la pieza vuelve suavemente a la bandeja.
5. **Victoria y finalización**:
   - Transición suave donde desaparecen las líneas divisorias y la foto completa brilla en un marco editorial cálido.
   - Resumen limpio: tiempo empleado (`tabular-nums`), movimientos realizados y botones discretos para "Nuevo rompecabezas" o "Volver al catálogo".
   - Acorde armónico ascendente ejecutado en tiempo real con `AudioContext`.

#### Identidad visual y tema:
- **Estética**: Acabado artesanal, editorial y sereno, alineado con el diseño existente de la aplicación.
- **Paleta de colores**:
  - *Lienzo neutro (60%)*: Fondo cálido `#faf7f2` en modo claro y `#121013` en modo noche estrellada.
  - *Superficies estructuradas (30%)*: Contenedores en blanco translúcido `bg-white/80 dark:bg-stone-900/80` con bordes ultrafinos `border-stone-200/80 dark:border-white/10`.
  - *Acentos (10%)*: Rosa/terracota sutil (`rose-500`, `rose-600`) para estados activos, casillas seleccionadas y botones primarios.
- **Tipografía**:
  - Títulos y encabezados en *Cormorant Garamond* (serifa editorial elegante).
  - Controles, botones y texto de apoyo en *Plus Jakarta Sans*.
  - Cronómetro y contadores en tipografía tabular monospaciada (`font-mono tabular-nums`).

---

### 3. Key Product Decisions & Trade-Offs

- **Decisión 1: Slicing en cliente con HTML5 Canvas**:
  - *Enfoque*: El corte de la imagen en fragmentos $N \times N$ se realiza en el navegador mediante un elemento `<canvas>` en memoria.
  - *Por qué*: Cero latencia, privacidad absoluta de las fotos personales (no se envían a ningún servidor externo) y soporte instantáneo para cualquier archivo subido por el usuario.
- **Decisión 2: Mecánica híbrida Arrastre + Toque (Drag & Tap-to-Place)**:
  - *Enfoque*: Soporta tanto el arrastre físico (`onDragStart`, touch move) como la selección por toque secuencial.
  - *Por qué*: El arrastre con el pulgar en móviles a veces puede interferir con el scroll de la página; permitir tocar la pieza y luego la casilla garantiza accesibilidad universal.
- **Decisión 3: Audio sintetizado con Web Audio API**:
  - *Enfoque*: Generador de tonos suaves con osciladores senoidales (`sine`) y envolventes ADSR naturales.
  - *Por qué*: Evita dependencias de archivos de audio pesados en `/public`, garantiza reproducción instantánea y volumen controlado.

---

### 4. Technical Architecture & Data Strategy

```
┌─────────────────────────────────────────────────────────────┐
│                    App.tsx (Main View Router)               │
│         viewMode: 'hub' | 'jigsaw-puzzle' | ...             │
└──────────────────────────────┬──────────────────────────────┘
                               │
                ┌──────────────┴──────────────┐
                ▼                             ▼
   ┌─────────────────────────┐   ┌───────────────────────────┐
   │ BentoGrid & projects.ts │   │   JigsawPuzzleGame.tsx    │
   │ (Card de acceso nueva)  │   │     (Lazy Loaded)         │
   └─────────────────────────┘   └─────────────┬─────────────┘
                                               │
     ┌─────────────────────────────────────────┼────────────────────────────────────────┐
     ▼                                         ▼                                        ▼
┌─────────────────────────┐       ┌─────────────────────────┐              ┌─────────────────────────┐
│  ImageSourceSelector    │       │     PuzzleBoard         │              │     PieceTrayDock       │
│  - File Upload (Input)  │       │  - Canvas Grid N x N    │              │  - Horizontal Scroller  │
│  - Preset Photos Carousel│      │  - Ghost Image Toggle   │              │  - Remaining Pieces     │
│  - Difficulty (3x3-5x5) │       │  - Slot drop handlers   │              │  - Touch / Drag item    │
└─────────────────────────┘       └────────────┬────────────┘              └─────────────────────────┘
                                               │
                                               ▼
                                  ┌─────────────────────────┐
                                  │   VictoryCelebration    │
                                  │  - Clean Full Photo View│
                                  │  - Time & Moves Counter │
                                  │  - Web Audio Chime      │
                                  └─────────────────────────┘
```

#### Modelo de datos y estado (`PuzzlePiece` & `BoardSlot`):
```typescript
interface PuzzlePiece {
  id: number;           // Índice original (0 a N*N - 1)
  correctRow: number;   // Fila correcta (0 a N - 1)
  correctCol: number;   // Columna correcta (0 a N - 1)
  dataUrl: string;      // Imagen recortada generada por canvas
}

interface BoardSlot {
  slotIndex: number;
  row: number;
  col: number;
  currentPieceId: number | null; // ID de la pieza colocada o null si está vacía
}

type PuzzleDifficulty = 3 | 4 | 5; // 3x3 (9 piezas), 4x4 (16 piezas), 5x5 (25 piezas)
```

#### Integración en el proyecto:
1. `src/data/projects.ts`: Se añade el nuevo proyecto `'jigsaw-puzzle'` en la categoría "Juegos & Risas" con etiqueta `Live` y destaque.
2. `src/components/JigsawPuzzleGame.tsx`: Nuevo componente autocontenido con imports de `lucide-react`, `framer-motion` y soporte de tema oscuro/claro.
3. `src/App.tsx`: Import dinámico con `React.lazy()` y manejo de transición en `viewMode === 'jigsaw-puzzle'`.
