export interface WordEntry {
  id: string;
  display: string;
  gridWord: string;
  meaning: string;
  curiosity: string;
}

export interface WordSearchTopic {
  id: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  accentColor: string; // Tailwind semantic accent key
  badgeBg: string;
  badgeText: string;
  words: WordEntry[];
}

export interface GridCoordinate {
  row: number;
  col: number;
}

export interface PlacedWord {
  wordId: string;
  gridWord: string;
  start: GridCoordinate;
  end: GridCoordinate;
  cells: GridCoordinate[];
}

export interface GeneratedGrid {
  size: number;
  grid: string[][];
  placements: PlacedWord[];
}

/**
 * 12 Sopas de Letras temáticas en español con 8 palabras cada una (96 palabras).
 * Cada palabra incluye su definición clara y un dato curioso para el toaster interactivo.
 */
export const WORD_SEARCH_TOPICS: WordSearchTopic[] = [
  {
    id: 'cosmos',
    title: 'Cosmos y Estrellas',
    subtitle: 'Fenómenos asombrosos del universo profundo',
    categoryLabel: 'Astronomía',
    accentColor: 'indigo',
    badgeBg: 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200/70 dark:border-indigo-800/50',
    badgeText: 'text-indigo-700 dark:text-indigo-300',
    words: [
      {
        id: 'nebulosa',
        display: 'Nebulosa',
        gridWord: 'NEBULOSA',
        meaning: 'Nube gigante de gas y polvo interestelar donde nacen o mueren las estrellas.',
        curiosity: 'La Nebulosa de Orión es visible a simple vista y forma miles de estrellas nuevas cada millón de años.',
      },
      {
        id: 'eclipse',
        display: 'Eclipse',
        gridWord: 'ECLIPSE',
        meaning: 'Ocultación transitoria de un astro cuando otro cuerpo celeste se interpone en su luz.',
        curiosity: 'La Luna es 400 veces más pequeña que el Sol, pero está 400 veces más cerca; por eso lo cubre exacto.',
      },
      {
        id: 'pulsar',
        display: 'Púlsar',
        gridWord: 'PULSAR',
        meaning: 'Estrella de neutrones que gira muy rápido y emite haces periódicos de radiación.',
        curiosity: 'Algunos púlsares giran sobre sí mismos más de 700 veces por segundo, con precisión de reloj atómico.',
      },
      {
        id: 'cometa',
        display: 'Cometa',
        gridWord: 'COMETA',
        meaning: 'Cuerpo celeste de hielo, roca y polvo que desarrolla una cola luminosa al acercarse al Sol.',
        curiosity: 'La cola de un cometa siempre apunta en dirección contraria al Sol debido al viento solar.',
      },
      {
        id: 'galaxia',
        display: 'Galaxia',
        gridWord: 'GALAXIA',
        meaning: 'Inmenso sistema de estrellas, planetas, gas y materia oscura unidos por la gravedad.',
        curiosity: 'Nuestra Vía Láctea y la galaxia de Andrómeda se acercan y se fusionarán en unos 4.500 millones de años.',
      },
      {
        id: 'cuasar',
        display: 'Cuásar',
        gridWord: 'CUASAR',
        meaning: 'Núcleo galáctico extremadamente luminoso alimentado por un agujero negro supermasivo.',
        curiosity: 'Un solo cuásar puede brillar miles de veces más que toda nuestra galaxia entera.',
      },
      {
        id: 'orbita',
        display: 'Órbita',
        gridWord: 'ORBITA',
        meaning: 'Trayectoria curva que describe un astro o satélite alrededor de otro por efecto de la gravedad.',
        curiosity: 'La Tierra viaja en su órbita alrededor del Sol a casi 107.000 kilómetros por hora sin que lo notemos.',
      },
      {
        id: 'aurora',
        display: 'Aurora',
        gridWord: 'AURORA',
        meaning: 'Resplandor luminoso en el cielo polar causado por partículas solares al chocar con la atmósfera.',
        curiosity: 'El color verde típico de las auroras se produce cuando las partículas solares chocan con oxígeno.',
      },
    ],
  },
  {
    id: 'palabras-bellas',
    title: 'Palabras Inolvidables',
    subtitle: 'Vocablos raros, poéticos y hermosos del español',
    categoryLabel: 'Léxico',
    accentColor: 'rose',
    badgeBg: 'bg-rose-50 dark:bg-rose-950/50 border-rose-200/70 dark:border-rose-800/50',
    badgeText: 'text-rose-700 dark:text-rose-300',
    words: [
      {
        id: 'petricor',
        display: 'Petricor',
        gridWord: 'PETRICOR',
        meaning: 'El aroma inconfundible y cálido que desprende la lluvia al caer sobre tierra seca.',
        curiosity: 'El término fue acuñado en 1964 por dos científicos australianos combinando "piedra" e "icor" (sangre de los dioses).',
      },
      {
        id: 'efimero',
        display: 'Efímero',
        gridWord: 'EFIMERO',
        meaning: 'Aquello que es pasajero, breve y dura muy poco tiempo, como una flor de un día.',
        curiosity: 'Proviene del griego "ephemeros", que literalmente significa "que dura un solo día".',
      },
      {
        id: 'inefable',
        display: 'Inefable',
        gridWord: 'INEFABLE',
        meaning: 'Algo tan extraordinario, intenso o sublime que resulta imposible explicarlo con palabras.',
        curiosity: 'Es una de las palabras favoritas en encuestas literarias para describir paisajes y momentos de amor.',
      },
      {
        id: 'melifluo',
        display: 'Melifluo',
        gridWord: 'MELIFLUO',
        meaning: 'Sonido, voz o estilo sumamente suave, dulce y delicado al oído.',
        curiosity: 'Viene del latín "mel" (miel) y "fluere" (fluir): literalmente significa "que fluye como la miel".',
      },
      {
        id: 'ataraxia',
        display: 'Ataraxia',
        gridWord: 'ATARAXIA',
        meaning: 'Estado de calma profunda, serenidad mental y ausencia total de inquietud.',
        curiosity: 'Para los filósofos estoicos y epicúreos de la Antigua Grecia, alcanzar la ataraxia era la cima de la felicidad.',
      },
      {
        id: 'arrebol',
        display: 'Arrebol',
        gridWord: 'ARREBOL',
        meaning: 'Color rojizo y dorado que adquieren las nubes iluminadas por el Sol al amanecer o atardecer.',
        curiosity: 'Su tono intenso ocurre porque la luz solar atraviesa más atmósfera y dispersa los tonos azules.',
      },
      {
        id: 'etereo',
        display: 'Etéreo',
        gridWord: 'ETEREO',
        meaning: 'Extremadamente delicado, ligero, sutil y casi intangible, como si perteneciera al cielo.',
        curiosity: 'Antiguamente se creía que el "éter" era un quinto elemento invisible que llenaba todo el universo.',
      },
      {
        id: 'serendipia',
        display: 'Serendipia',
        gridWord: 'SERENDIPIA',
        meaning: 'Hallazgo valioso e inesperado que se produce por accidente cuando se buscaba otra cosa.',
        curiosity: 'La penicilina, los rayos X y el microondas fueron descubiertos gracias a grandes serendipias científicas.',
      },
    ],
  },
  {
    id: 'mitologia',
    title: 'Mitología y Leyendas',
    subtitle: 'Dioses, oráculos y criaturas inmortales',
    categoryLabel: 'Historia',
    accentColor: 'amber',
    badgeBg: 'bg-amber-50 dark:bg-amber-950/50 border-amber-200/70 dark:border-amber-800/50',
    badgeText: 'text-amber-700 dark:text-amber-300',
    words: [
      {
        id: 'atenea',
        display: 'Atenea',
        gridWord: 'ATENEA',
        meaning: 'Diosa griega de la sabiduría, la estrategia justa, las artes y los oficios.',
        curiosity: 'Según el mito, ganó el patronazgo de Atenas al regalar a la ciudad el primer árbol de olivo.',
      },
      {
        id: 'pegaso',
        display: 'Pegaso',
        gridWord: 'PEGASO',
        meaning: 'Caballo alado de la mitología griega símbolo de inspiración y libertad.',
        curiosity: 'La leyenda dice que donde Pegaso golpeaba la tierra con su casco brotaba una fuente de inspiración poética.',
      },
      {
        id: 'fenix',
        display: 'Fénix',
        gridWord: 'FENIX',
        meaning: 'Ave mitológica de plumaje brillante que renace de sus propias cenizas tras consumirse en fuego.',
        curiosity: 'Simboliza la resiliencia en culturas tan distintas como la egipcia (el ave Bennu), la griega y la china.',
      },
      {
        id: 'olimpo',
        display: 'Olimpo',
        gridWord: 'OLIMPO',
        meaning: 'Montaña más alta de Grecia, considerada en la antigüedad el hogar de los doce dioses principales.',
        curiosity: 'El monte Olimpo real mide 2.917 metros y suele tener su cumbre envuelta en nubes, lo que alimentó el mito.',
      },
      {
        id: 'oraculo',
        display: 'Oráculo',
        gridWord: 'ORACULO',
        meaning: 'Respuesta profética atribuida a una divinidad o lugar sagrado donde se consultaba el destino.',
        curiosity: 'En el Oráculo de Delfos estaba grabada la célebre frase "Conócete a ti mismo".',
      },
      {
        id: 'sirena',
        display: 'Sirena',
        gridWord: 'SIRENA',
        meaning: 'Ser fantástico famoso por su canto hipnótico capaz de hechizar a los navegantes.',
        curiosity: 'En la mitología griega original, las sirenas tenían cuerpo de ave y rostro de mujer, no cola de pez.',
      },
      {
        id: 'quimera',
        display: 'Quimera',
        gridWord: 'QUIMERA',
        meaning: 'Criatura fabulosa compuesta de partes de distintos animales; hoy también significa un sueño casi imposible.',
        curiosity: 'En biología moderna se llama "quimera" a un organismo real que posee dos conjuntos genéticos distintos.',
      },
      {
        id: 'valquiria',
        display: 'Valquiria',
        gridWord: 'VALQUIRIA',
        meaning: 'Guerrera alada de la mitología nórdica encargada de elegir a los héroes más valientes.',
        curiosity: 'En nórdico antiguo su nombre "valkyrja" significa literalmente "la que elige a los caídos".',
      },
    ],
  },
  {
    id: 'oceano',
    title: 'Océano Profundo',
    subtitle: 'Secretos y criaturas bajo la superficie del mar',
    categoryLabel: 'Naturaleza',
    accentColor: 'sky',
    badgeBg: 'bg-sky-50 dark:bg-sky-950/50 border-sky-200/70 dark:border-sky-800/50',
    badgeText: 'text-sky-700 dark:text-sky-300',
    words: [
      {
        id: 'abisal',
        display: 'Abisal',
        gridWord: 'ABISAL',
        meaning: 'Zona oceánica de más de 4.000 metros de profundidad donde reina la oscuridad absoluta.',
        curiosity: 'Más del 75% de las criaturas de la zona abisal producen su propia luz mediante bioluminiscencia.',
      },
      {
        id: 'coral',
        display: 'Coral',
        gridWord: 'CORAL',
        meaning: 'Animal marino diminuto que forma arrecifes espectaculares junto a millones de pólipos.',
        curiosity: 'Aunque cubren menos del 1% del fondo marino, los arrecifes de coral albergan al 25% de la vida oceánica.',
      },
      {
        id: 'narval',
        display: 'Narval',
        gridWord: 'NARVAL',
        meaning: 'Cetáceo del Ártico célebre por su largo colmillo en espiral que parece un cuerno.',
        curiosity: 'Su "cuerno" es en realidad un diente con millones de terminaciones nerviosas que detecta la salinidad del agua.',
      },
      {
        id: 'medusa',
        display: 'Medusa',
        gridWord: 'MEDUSA',
        meaning: 'Invertebrado marino gelatinoso y translúcido que flota impulsado por las corrientes.',
        curiosity: 'La medusa Turritopsis dohrnii es biológicamente inmortal: puede revertir sus células a una etapa juvenil.',
      },
      {
        id: 'marea',
        display: 'Marea',
        gridWord: 'MAREA',
        meaning: 'Ascenso y descenso periódico del nivel del mar provocado por la atracción de la Luna y el Sol.',
        curiosity: 'En la bahía de Fundy (Canadá), la diferencia entre marea alta y baja supera los 16 metros.',
      },
      {
        id: 'plancton',
        display: 'Plancton',
        gridWord: 'PLANCTON',
        meaning: 'Conjunto de organismos microscópicos que flotan en el agua y son la base de la vida marina.',
        curiosity: 'El fitoplancton del océano produce más de la mitad del oxígeno que respiramos en la Tierra.',
      },
      {
        id: 'calamar',
        display: 'Calamar',
        gridWord: 'CALAMAR',
        meaning: 'Molusco marino veloz con ocho brazos, dos tentáculos y gran capacidad de camuflaje.',
        curiosity: 'El calamar gigante posee los ojos más grandes del reino animal: pueden medir como un balón de fútbol.',
      },
      {
        id: 'delfin',
        display: 'Delfín',
        gridWord: 'DELFIN',
        meaning: 'Mamífero marino altamente sociable e inteligente que se orienta mediante ecolocalización.',
        curiosity: 'Los delfines tienen silbidos únicos que funcionan como nombres propios para llamarse entre sí.',
      },
    ],
  },
  {
    id: 'gastronomia',
    title: 'Sabores del Mundo',
    subtitle: 'Especias, aromas e ingredientes con historia',
    categoryLabel: 'Gastronomía',
    accentColor: 'orange',
    badgeBg: 'bg-orange-50 dark:bg-orange-950/50 border-orange-200/70 dark:border-orange-800/50',
    badgeText: 'text-orange-700 dark:text-orange-300',
    words: [
      {
        id: 'azafran',
        display: 'Azafrán',
        gridWord: 'AZAFRAN',
        meaning: 'Especia aromática de color rojo intenso obtenida de los estigmas secos de la flor del croco.',
        curiosity: 'Se necesitan alrededor de 150.000 flores recogidas a mano para producir un solo kilo de azafrán.',
      },
      {
        id: 'cacao',
        display: 'Cacao',
        gridWord: 'CACAO',
        meaning: 'Semilla tropical originaria de Mesoamérica con la que se elabora el chocolate.',
        curiosity: 'Los antiguos mayas y aztecas usaban granos de cacao como moneda oficial para comerciar.',
      },
      {
        id: 'vainilla',
        display: 'Vainilla',
        gridWord: 'VAINILLA',
        meaning: 'Aroma dulce extraído de la vaina fermentada de una especie de orquídea trepadora.',
        curiosity: 'La flor de la vainilla solo permanece abierta un único día al año; si no se poliniza, se marchita.',
      },
      {
        id: 'canela',
        display: 'Canela',
        gridWord: 'CANELA',
        meaning: 'Especia cálida y fragante que se obtiene de la corteza interior enrollada del árbol canelo.',
        curiosity: 'En la antigüedad era tan valiosa que el emperador romano Nerón quemó un año entero de cosecha en un funeral.',
      },
      {
        id: 'trufa',
        display: 'Trufa',
        gridWord: 'TRUFA',
        meaning: 'Hongo subterráneo de aroma intenso muy apreciado en la alta cocina.',
        curiosity: 'Crecen bajo tierra en simbiosis con raíces de robles y se buscan con perros entrenados por su olfato.',
      },
      {
        id: 'matcha',
        display: 'Matcha',
        gridWord: 'MATCHA',
        meaning: 'Té verde japonés molido en polvo finísimo que se bate con agua caliente.',
        curiosity: 'Las plantas de matcha se cubren de la luz solar semanas antes de la cosecha para intensificar su clorofila.',
      },
      {
        id: 'pistacho',
        display: 'Pistacho',
        gridWord: 'PISTACHO',
        meaning: 'Fruto seco de tono verde vibrante originario de Asia Central y Oriente Medio.',
        curiosity: 'En Irán se conoce como "la nuez sonriente" porque su cáscara se abre de forma natural al madurar.',
      },
      {
        id: 'cardamomo',
        display: 'Cardamomo',
        gridWord: 'CARDAMOMO',
        meaning: 'Vaina aromática con notas cítricas y mentoladas esencial en el té chai y la repostería nórdica.',
        curiosity: 'Es la tercera especia más cara del mundo después del azafrán y la vainilla natural.',
      },
    ],
  },
  {
    id: 'inventos',
    title: 'Inventos Geniales',
    subtitle: 'Ideas brillantes que transformaron la humanidad',
    categoryLabel: 'Ciencia',
    accentColor: 'teal',
    badgeBg: 'bg-teal-50 dark:bg-teal-950/50 border-teal-200/70 dark:border-teal-800/50',
    badgeText: 'text-teal-700 dark:text-teal-300',
    words: [
      {
        id: 'brujula',
        display: 'Brújula',
        gridWord: 'BRUJULA',
        meaning: 'Instrumento de orientación con aguja imantada que señala siempre el norte magnético.',
        curiosity: 'Fue inventada en China hace más de 2.000 años, inicialmente para armonizar espacios y no para navegar.',
      },
      {
        id: 'imprenta',
        display: 'Imprenta',
        gridWord: 'IMPRENTA',
        meaning: 'Máquina que permitió reproducir libros y textos en serie mediante tipos móviles.',
        curiosity: 'Antes de Gutenberg, copiar a mano un solo libro podía tomarle a un escriba más de un año entero.',
      },
      {
        id: 'telescopio',
        display: 'Telescopio',
        gridWord: 'TELESCOPIO',
        meaning: 'Instrumento óptico que recoge luz para observar objetos lejanos del universo.',
        curiosity: 'Cuando Galileo apuntó su telescopio a Júpiter en 1610, descubrió lunas girando alrededor de otro planeta.',
      },
      {
        id: 'vacuna',
        display: 'Vacuna',
        gridWord: 'VACUNA',
        meaning: 'Preparado médico que entrena al sistema inmunológico para defenderse de enfermedades.',
        curiosity: 'La palabra viene de "vaca", pues Edward Jenner desarrolló en 1796 la primera usando la viruela bovina.',
      },
      {
        id: 'bateria',
        display: 'Batería',
        gridWord: 'BATERIA',
        meaning: 'Dispositivo capaz de almacenar energía química y liberarla como corriente eléctrica.',
        curiosity: 'Alessandro Volta creó la primera pila en 1800 apilando discos de zinc, cobre y tela humedecida en sal.',
      },
      {
        id: 'radar',
        display: 'Radar',
        gridWord: 'RADAR',
        meaning: 'Sistema que utiliza ondas de radio para detectar la distancia, dirección y velocidad de objetos.',
        curiosity: 'Un ingeniero que probaba un tubo de radar notó que una barra de chocolate en su bolsillo se derritió: así nació el microondas.',
      },
      {
        id: 'papel',
        display: 'Papel',
        gridWord: 'PAPEL',
        meaning: 'Lámina delgada elaborada con fibras vegetales prensadas para escribir, dibujar o imprimir.',
        curiosity: 'Cai Lun perfeccionó su fabricación en China en el año 105 d. C. usando corteza de morera, cáñamo y redes viejas.',
      },
      {
        id: 'polvora',
        display: 'Pólvora',
        gridWord: 'POLVORA',
        meaning: 'Mezcla deflagrante de salitre, carbón y azufre usada en pirotecnia y propulsión.',
        curiosity: 'Fue descubierta por accidente en el siglo IX por alquimistas chinos que buscaban el elixir de la inmortalidad.',
      },
    ],
  },
  {
    id: 'botanica',
    title: 'Botánica Secreta',
    subtitle: 'Flores, árboles milenarios y maravillas verdes',
    categoryLabel: 'Flora',
    accentColor: 'emerald',
    badgeBg: 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200/70 dark:border-emerald-800/50',
    badgeText: 'text-emerald-700 dark:text-emerald-300',
    words: [
      {
        id: 'orquidea',
        display: 'Orquídea',
        gridWord: 'ORQUIDEA',
        meaning: 'Planta con flores de simetría exquisita que forma una de las familias más diversas del planeta.',
        curiosity: 'Existen más de 25.000 especies silvestres de orquídeas, y algunas imitan la forma de abejas para polinizarse.',
      },
      {
        id: 'secuoya',
        display: 'Secuoya',
        gridWord: 'SECUOYA',
        meaning: 'Árbol conífero gigantesco capaz de superar los 100 metros de altura y vivir milenios.',
        curiosity: 'Su corteza gruesa y esponjosa es resistente al fuego; de hecho, el calor de incendios leves ayuda a abrir sus semillas.',
      },
      {
        id: 'baobab',
        display: 'Baobab',
        gridWord: 'BAOBAB',
        meaning: 'Árbol icónico africano de tronco descomunal conocido como el "árbol de la vida".',
        curiosity: 'Un solo baobab maduro puede almacenar hasta 120.000 litros de agua en su tronco para sobrevivir sequías.',
      },
      {
        id: 'lavanda',
        display: 'Lavanda',
        gridWord: 'LAVANDA',
        meaning: 'Planta aromática de espigas violáceas famosa por su perfume relajante y medicinal.',
        curiosity: 'Su nombre proviene del latín "lavare" (lavar), porque los romanos la usaban para perfumar sus baños termales.',
      },
      {
        id: 'girasol',
        display: 'Girasol',
        gridWord: 'GIRASOL',
        meaning: 'Flor radiante cuya cabeza es en realidad una agrupación de cientos de florecillas diminutas.',
        curiosity: 'Las semillas del girasol se ordenan en espirales matemáticas que siguen la famosa sucesión de Fibonacci.',
      },
      {
        id: 'bambu',
        display: 'Bambú',
        gridWord: 'BAMBU',
        meaning: 'Planta gramínea de tallos huecos, ligeros y asombrosamente resistentes.',
        curiosity: 'Ciertas especies de bambú son las plantas de crecimiento más rápido del mundo: hasta 90 cm en un solo día.',
      },
      {
        id: 'musgo',
        display: 'Musgo',
        gridWord: 'MUSGO',
        meaning: 'Planta pequeña y aterciopelada sin raíces verdaderas que tapiza suelos y troncos húmedos.',
        curiosity: 'El musgo fue una de las primeras plantas en colonizar la tierra firme hace más de 450 millones de años.',
      },
      {
        id: 'cactus',
        display: 'Cactus',
        gridWord: 'CACTUS',
        meaning: 'Planta suculenta adaptada a desiertos que almacena agua y posee espinas en lugar de hojas.',
        curiosity: 'Las espinas no solo lo protegen de depredadores: también le dan sombra y atrapan gotitas de rocío matutino.',
      },
    ],
  },
  {
    id: 'arte-musica',
    title: 'Arte y Música',
    subtitle: 'Técnicas, armonías y belleza a través del tiempo',
    categoryLabel: 'Cultura',
    accentColor: 'purple',
    badgeBg: 'bg-purple-50 dark:bg-purple-950/50 border-purple-200/70 dark:border-purple-800/50',
    badgeText: 'text-purple-700 dark:text-purple-300',
    words: [
      {
        id: 'acuarela',
        display: 'Acuarela',
        gridWord: 'ACUARELA',
        meaning: 'Técnica pictórica de pigmentos diluidos en agua que logra transparencias luminosas.',
        curiosity: 'En la acuarela tradicional casi nunca se usa pintura blanca: la luz se consigue dejando el papel intacto.',
      },
      {
        id: 'sinfonia',
        display: 'Sinfonía',
        gridWord: 'SINFONIA',
        meaning: 'Composición musical extensa escrita para orquesta completa, generalmente en varios movimientos.',
        curiosity: 'Beethoven compuso su célebre Novena Sinfonía cuando ya estaba completamente sordo.',
      },
      {
        id: 'mosaico',
        display: 'Mosaico',
        gridWord: 'MOSAICO',
        meaning: 'Obra artística formada al ensamblar pequeñas piezas de piedra, vidrio o cerámica llamadas teselas.',
        curiosity: 'En Pompeya se conservan mosaicos romanos de hace 2.000 años con colores tan vivos como el primer día.',
      },
      {
        id: 'sonata',
        display: 'Sonata',
        gridWord: 'SONATA',
        meaning: 'Pieza musical clásica compuesta para uno o dos instrumentos, pensada para "sonar" sin voz.',
        curiosity: 'El término proviene del italiano "suonare" (sonar), para distinguirla de la "cantata" (cantada).',
      },
      {
        id: 'barroco',
        display: 'Barroco',
        gridWord: 'BARROCO',
        meaning: 'Estilo artístico de los siglos XVII y XVIII caracterizado por el dramatismo, el detalle y el movimiento.',
        curiosity: 'La palabra viene del portugués "barroco", que designaba a una perla de forma irregular y fascinante.',
      },
      {
        id: 'fresco',
        display: 'Fresco',
        gridWord: 'FRESCO',
        meaning: 'Técnica de pintura mural donde el pigmento se aplica sobre yeso aún húmedo para fijarse para siempre.',
        curiosity: 'Miguel Ángel pintó el techo de la Capilla Sixtina al fresco trabajando sobre andamios durante cuatro años.',
      },
      {
        id: 'violin',
        display: 'Violín',
        gridWord: 'VIOLIN',
        meaning: 'Instrumento de cuatro cuerdas frotadas con arco, famoso por su expresividad cercana a la voz humana.',
        curiosity: 'Un violín está compuesto por más de 70 piezas de madera distintas ensambladas con precisión milimétrica.',
      },
      {
        id: 'lienzo',
        display: 'Lienzo',
        gridWord: 'LIENZO',
        meaning: 'Tela de lino o algodón tensada sobre un bastidor que sirve de soporte a la pintura.',
        curiosity: 'Los pintores venecianos del Renacimiento popularizaron el lienzo porque la humedad dañaba los murales.',
      },
    ],
  },
  {
    id: 'fauna',
    title: 'Animales Asombrosos',
    subtitle: 'Superpoderes reales del reino animal',
    categoryLabel: 'Fauna',
    accentColor: 'pink',
    badgeBg: 'bg-pink-50 dark:bg-pink-950/50 border-pink-200/70 dark:border-pink-800/50',
    badgeText: 'text-pink-700 dark:text-pink-300',
    words: [
      {
        id: 'ajolote',
        display: 'Ajolote',
        gridWord: 'AJOLOTE',
        meaning: 'Anfibio endémico de México que conserva sus branquias plumosas y aspecto juvenil toda la vida.',
        curiosity: 'El ajolote puede regenerar patas completas, la cola e incluso partes de su corazón y cerebro sin cicatrices.',
      },
      {
        id: 'colibri',
        display: 'Colibrí',
        gridWord: 'COLIBRI',
        meaning: 'Ave diminuta de plumaje iridiscente capaz de suspenderse en el aire y volar hacia atrás.',
        curiosity: 'Es la única ave que puede volar en reversa, y sus alas llegan a batirse hasta 80 veces por segundo.',
      },
      {
        id: 'pulpo',
        display: 'Pulpo',
        gridWord: 'PULPO',
        meaning: 'Cefalópodo marino extraordinariamente ingenioso capaz de cambiar de color y textura al instante.',
        curiosity: 'Un pulpo tiene tres corazones, sangre azul rica en cobre y nueve cerebros (uno central y uno en cada tentáculo).',
      },
      {
        id: 'camaleon',
        display: 'Camaleón',
        gridWord: 'CAMALEON',
        meaning: 'Reptil arborícola con ojos independientes y lengua balística para atrapar insectos.',
        curiosity: 'Cambia de color principalmente para regular su temperatura y comunicar su estado de ánimo, no solo para esconderse.',
      },
      {
        id: 'pangolin',
        display: 'Pangolín',
        gridWord: 'PANGOLIN',
        meaning: 'Único mamífero del mundo cubierto completamente por escamas protectoras de queratina.',
        curiosity: 'Cuando se siente en peligro se enrolla como una esfera blindada que ni siquiera los leones logran abrir.',
      },
      {
        id: 'suricata',
        display: 'Suricata',
        gridWord: 'SURICATA',
        meaning: 'Pequeño mamífero social del sur de África que vive en colonias muy organizadas.',
        curiosity: 'Las manchas oscuras alrededor de sus ojos actúan como gafas de sol naturales contra el brillo del desierto.',
      },
      {
        id: 'luciernaga',
        display: 'Luciérnaga',
        gridWord: 'LUCIERNAGA',
        meaning: 'Insecto nocturno capaz de emitir destellos luminosos para comunicarse y cortejar.',
        curiosity: 'Su luz es casi 100% eficiente porque no genera calor, a diferencia de una bombilla tradicional.',
      },
      {
        id: 'buho',
        display: 'Búho',
        gridWord: 'BUHO',
        meaning: 'Ave rapaz nocturna con visión aguda, oído direccional y vuelo casi completamente silencioso.',
        curiosity: 'Los bordes dentados de sus plumas rompen la turbulencia del aire, permitiéndole volar sin hacer ruido.',
      },
    ],
  },
  {
    id: 'historia',
    title: 'Maravillas Antiguas',
    subtitle: 'Civilizaciones, enigmas y legados eternos',
    categoryLabel: 'Civilizaciones',
    accentColor: 'yellow',
    badgeBg: 'bg-yellow-50 dark:bg-yellow-950/50 border-yellow-200/70 dark:border-yellow-800/50',
    badgeText: 'text-yellow-700 dark:text-yellow-300',
    words: [
      {
        id: 'petra',
        display: 'Petra',
        gridWord: 'PETRA',
        meaning: 'Ciudad antigua excavada directamente en acantilados de piedra rosada en Jordania.',
        curiosity: 'Los nabateos construyeron en Petra un ingenioso sistema de canales ocultos para almacenar agua en pleno desierto.',
      },
      {
        id: 'piramide',
        display: 'Pirámide',
        gridWord: 'PIRAMIDE',
        meaning: 'Monumento monumental de base cuadrada y caras triangulares construido en el Antiguo Egipto.',
        curiosity: 'La Gran Pirámide de Guiza estuvo cubierta originalmente de piedra caliza blanca pulida que brillaba al sol.',
      },
      {
        id: 'coliseo',
        display: 'Coliseo',
        gridWord: 'COLISEO',
        meaning: 'Anfiteatro romano gigantesco inaugurado en el año 80 d. C. en el corazón de Roma.',
        curiosity: 'Contaba con 80 puertas numeradas que permitían evacuar a 50.000 espectadores en menos de 15 minutos.',
      },
      {
        id: 'papiro',
        display: 'Papiro',
        gridWord: 'PAPIRO',
        meaning: 'Soporte de escritura antiguo fabricado prensando tiras cruzadas de una planta del río Nilo.',
        curiosity: 'La palabra española "papel" y la inglesa "paper" derivan directamente del término "papiro".',
      },
      {
        id: 'esfinge',
        display: 'Esfinge',
        gridWord: 'ESFINGE',
        meaning: 'Escultura monumental con cuerpo de león y cabeza humana que custodiaba templos y tumbas.',
        curiosity: 'La Gran Esfinge de Guiza fue tallada de una sola pieza en un afloramiento natural de roca caliza.',
      },
      {
        id: 'acropolis',
        display: 'Acrópolis',
        gridWord: 'ACROPOLIS',
        meaning: 'Ciudadela alta y fortificada de las ciudades griegas donde se alzaban los templos sagrados.',
        curiosity: 'Las columnas del Partenón no son rectas: tienen una curva imperceptible para corregir ilusiones ópticas.',
      },
      {
        id: 'vikingo',
        display: 'Vikingo',
        gridWord: 'VIKINGO',
        meaning: 'Navegante, explorador y comerciante escandinavo de los siglos VIII al XI.',
        curiosity: 'Al contrario del mito popular, los cascos vikingos históricos no tenían cuernos; eran lisos y funcionales.',
      },
      {
        id: 'mayas',
        display: 'Mayas',
        gridWord: 'MAYAS',
        meaning: 'Civilización mesoamericana célebre por su astronomía, arquitectura y escritura jeroglífica.',
        curiosity: 'Los mayas fueron una de las primeras culturas de la humanidad en usar el concepto matemático del cero.',
      },
    ],
  },
  {
    id: 'fenomenos',
    title: 'Fenómenos Naturales',
    subtitle: 'Espectáculos grandiosos de nuestro planeta',
    categoryLabel: 'Tierra',
    accentColor: 'cyan',
    badgeBg: 'bg-cyan-50 dark:bg-cyan-950/50 border-cyan-200/70 dark:border-cyan-800/50',
    badgeText: 'text-cyan-700 dark:text-cyan-300',
    words: [
      {
        id: 'geiser',
        display: 'Géiser',
        gridWord: 'GEISER',
        meaning: 'Fuente termal que expulsa periódicamente una columna espectacular de agua caliente y vapor.',
        curiosity: 'Su nombre proviene de "Geysir", un famoso géiser de Islandia cuya raíz significa "brotar con fuerza".',
      },
      {
        id: 'volcan',
        display: 'Volcán',
        gridWord: 'VOLCAN',
        meaning: 'Abertura en la corteza terrestre por donde emerge magma, gases y ceniza desde el interior.',
        curiosity: 'Más del 80% de la superficie de la Tierra —tanto continentes como fondos marinos— es de origen volcánico.',
      },
      {
        id: 'relampago',
        display: 'Relámpago',
        gridWord: 'RELAMPAGO',
        meaning: 'Resplandor instantáneo causado por una descarga eléctrica natural en una tormenta.',
        curiosity: 'Un rayo calienta el aire a su alrededor a casi 30.000 °C, cinco veces más caliente que la superficie del Sol.',
      },
      {
        id: 'monzon',
        display: 'Monzón',
        gridWord: 'MONZON',
        meaning: 'Viento estacional que cambia de dirección entre invierno y verano trayendo lluvias intensas.',
        curiosity: 'El monzón de verano en el sur de Asia sustenta la agricultura de más de mil millones de personas.',
      },
      {
        id: 'arcoiris',
        display: 'Arcoíris',
        gridWord: 'ARCOIRIS',
        meaning: 'Arco multicolor que aparece en el cielo cuando la luz solar se refracta en gotas de lluvia.',
        curiosity: 'Desde un avión se puede ver que un arcoíris es en realidad un círculo completo, no solo un arco.',
      },
      {
        id: 'glaciar',
        display: 'Glaciar',
        gridWord: 'GLACIAR',
        meaning: 'Masa inmensa de hielo compacto que se forma en siglos y se desliza lentamente por la gravedad.',
        curiosity: 'El hielo glaciar se ve azul intenso porque su gran densidad absorbe todos los colores excepto el azul.',
      },
      {
        id: 'espejismo',
        display: 'Espejismo',
        gridWord: 'ESPEJISMO',
        meaning: 'Ilusión óptica real producida cuando la luz se curva al atravesar capas de aire a distinta temperatura.',
        curiosity: 'El "agua" que vemos en carreteras calientes es en realidad un reflejo curvado del cielo azul.',
      },
      {
        id: 'tsunami',
        display: 'Tsunami',
        gridWord: 'TSUNAMI',
        meaning: 'Serie de olas oceánicas de enorme longitud generadas normalmente por terremotos submarinos.',
        curiosity: 'En mar abierto un tsunami viaja tan rápido como un avión comercial (800 km/h) y apenas mide medio metro.',
      },
    ],
  },
  {
    id: 'mente',
    title: 'Mente y Emociones',
    subtitle: 'Secretos de nuestra psicología y sensibilidad',
    categoryLabel: 'Psicología',
    accentColor: 'violet',
    badgeBg: 'bg-violet-50 dark:bg-violet-950/50 border-violet-200/70 dark:border-violet-800/50',
    badgeText: 'text-violet-700 dark:text-violet-300',
    words: [
      {
        id: 'empatia',
        display: 'Empatía',
        gridWord: 'EMPATIA',
        meaning: 'Capacidad de comprender y resonar con las emociones, ideas y vivencias de otra persona.',
        curiosity: 'Las "neuronas espejo" en nuestro cerebro se activan tanto al sentir algo como al ver a alguien sentirlo.',
      },
      {
        id: 'nostalgia',
        display: 'Nostalgia',
        gridWord: 'NOSTALGIA',
        meaning: 'Sentimiento agridulce y afectuoso al recordar momentos valiosos del pasado.',
        curiosity: 'Estudios psicológicos muestran que la nostalgia moderada aumenta el optimismo y fortalece los vínculos afectivos.',
      },
      {
        id: 'intuicion',
        display: 'Intuición',
        gridWord: 'INTUICION',
        meaning: 'Comprensión rápida y certera de una situación sin necesidad de razonamiento consciente paso a paso.',
        curiosity: 'No es magia: el cerebro reconoce patrones aprendidos durante años en milisegundos antes de verbalizarlos.',
      },
      {
        id: 'sinapsis',
        display: 'Sinapsis',
        gridWord: 'SINAPSIS',
        meaning: 'Conexión diminuta a través de la cual las neuronas se comunican mediante impulsos y mensajeros químicos.',
        curiosity: 'Cada vez que aprendes una palabra o habilidad nueva, tu cerebro crea o refuerza conexiones sinápticas físicas.',
      },
      {
        id: 'dopamina',
        display: 'Dopamina',
        gridWord: 'DOPAMINA',
        meaning: 'Neurotransmisor clave en la motivación, la curiosidad, el aprendizaje y la sensación de logro.',
        curiosity: 'El cerebro libera una chispa de dopamina justo al resolver un pequeño reto, como encontrar una palabra oculta.',
      },
      {
        id: 'memoria',
        display: 'Memoria',
        gridWord: 'MEMORIA',
        meaning: 'Facultad mental que codifica, guarda y recupera experiencias, saberes y afectos.',
        curiosity: 'El sentido del olfato está conectado directamente al centro emocional y evoca recuerdos más vívidos que la vista.',
      },
      {
        id: 'asombro',
        display: 'Asombro',
        gridWord: 'ASOMBRO',
        meaning: 'Emoción profunda frente a lo vasto, inesperado o maravilloso que expande nuestra perspectiva.',
        curiosity: 'Sentir asombro con frecuencia reduce el estrés y hace que percibamos el tiempo como más abundante.',
      },
      {
        id: 'euforia',
        display: 'Euforia',
        gridWord: 'EUFORIA',
        meaning: 'Sensación intensa de alegría, entusiasmo vital y bienestar desbordante.',
        curiosity: 'En griego antiguo "euphoria" significaba originalmente "tener la fuerza para sobrellevar bien las cosas".',
      },
    ],
  },
];

// Colores editoriales y armónicos para resaltar cada palabra encontrada en el tablero
export const WORD_HIGHLIGHT_PALETTE = [
  {
    name: 'rose',
    stroke: 'rgba(244, 63, 94, 0.34)',
    strokeDark: 'rgba(251, 113, 133, 0.42)',
    dot: 'bg-rose-500',
    pill: 'bg-rose-50/90 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800/60 text-rose-800 dark:text-rose-200',
    hex: '#f43f5e',
  },
  {
    name: 'amber',
    stroke: 'rgba(245, 158, 11, 0.34)',
    strokeDark: 'rgba(251, 191, 36, 0.40)',
    dot: 'bg-amber-500',
    pill: 'bg-amber-50/90 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-200',
    hex: '#f59e0b',
  },
  {
    name: 'emerald',
    stroke: 'rgba(16, 185, 129, 0.32)',
    strokeDark: 'rgba(52, 211, 153, 0.40)',
    dot: 'bg-emerald-500',
    pill: 'bg-emerald-50/90 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-200',
    hex: '#10b981',
  },
  {
    name: 'sky',
    stroke: 'rgba(14, 165, 233, 0.32)',
    strokeDark: 'rgba(56, 189, 248, 0.40)',
    dot: 'bg-sky-500',
    pill: 'bg-sky-50/90 dark:bg-sky-950/50 border-sky-200 dark:border-sky-800/60 text-sky-800 dark:text-sky-200',
    hex: '#0ea5e9',
  },
  {
    name: 'violet',
    stroke: 'rgba(139, 92, 246, 0.32)',
    strokeDark: 'rgba(167, 139, 250, 0.42)',
    dot: 'bg-violet-500',
    pill: 'bg-violet-50/90 dark:bg-violet-950/50 border-violet-200 dark:border-violet-800/60 text-violet-800 dark:text-violet-200',
    hex: '#8b5cf6',
  },
  {
    name: 'teal',
    stroke: 'rgba(20, 184, 166, 0.32)',
    strokeDark: 'rgba(45, 212, 191, 0.40)',
    dot: 'bg-teal-500',
    pill: 'bg-teal-50/90 dark:bg-teal-950/50 border-teal-200 dark:border-teal-800/60 text-teal-800 dark:text-teal-200',
    hex: '#14b8a6',
  },
  {
    name: 'orange',
    stroke: 'rgba(249, 115, 22, 0.32)',
    strokeDark: 'rgba(251, 146, 60, 0.40)',
    dot: 'bg-orange-500',
    pill: 'bg-orange-50/90 dark:bg-orange-950/50 border-orange-200 dark:border-orange-800/60 text-orange-800 dark:text-orange-200',
    hex: '#f97316',
  },
  {
    name: 'pink',
    stroke: 'rgba(236, 72, 153, 0.32)',
    strokeDark: 'rgba(244, 114, 182, 0.42)',
    dot: 'bg-pink-500',
    pill: 'bg-pink-50/90 dark:bg-pink-950/50 border-pink-200 dark:border-pink-800/60 text-pink-800 dark:text-pink-200',
    hex: '#ec4899',
  },
];

// Direcciones permitidas (priorizamos las más cómodas y legibles, incluyendo diagonales y algunas inversas)
const DIRECTIONS: Array<[number, number]> = [
  [0, 1],   // Horizontal derecha
  [1, 0],   // Vertical abajo
  [1, 1],   // Diagonal abajo-derecha
  [-1, 1],  // Diagonal arriba-derecha
  [0, -1],  // Horizontal izquierda
  [-1, 0],  // Vertical arriba
  [1, -1],  // Diagonal abajo-izquierda
  [-1, -1], // Diagonal arriba-izquierda
];

// Frecuencia natural de letras en español para rellenar espacios vacíos
const SPANISH_FILLER_POOL =
  'AAAAAEEEEEIIIIOOOOUUURRRRSSSSNNNNLLLLTTTCCCDDDMMMPPPBBGGVVFFHHJJZZ';

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Genera un tablero 10x10 garantizando que todas las palabras del tema
 * queden ubicadas sin conflictos (permitiendo cruces en letras idénticas).
 */
export function generateWordSearchGrid(
  words: WordEntry[],
  size = 10
): GeneratedGrid {
  // Ordenamos primero las palabras más largas para facilitar el encaje
  const sortedWords = [...words].sort(
    (a, b) => b.gridWord.length - a.gridWord.length
  );

  for (let attempt = 0; attempt < 50; attempt++) {
    const grid: string[][] = Array.from({ length: size }, () =>
      Array.from({ length: size }, () => '')
    );
    const placements: PlacedWord[] = [];
    let allPlaced = true;

    for (const word of sortedWords) {
      const letters = word.gridWord.toUpperCase();
      const len = letters.length;

      // Damos un poco más de probabilidad a direcciones de lectura natural en los primeros intentos
      const dirOrder =
        attempt < 25
          ? [
              ...shuffleArray(DIRECTIONS.slice(0, 4)),
              ...shuffleArray(DIRECTIONS.slice(4)),
            ]
          : shuffleArray(DIRECTIONS);

      // Generamos candidatos de posición válidos y los evaluamos priorizando cruces naturales
      const candidates: Array<{
        row: number;
        col: number;
        dr: number;
        dc: number;
        overlaps: number;
      }> = [];

      for (const [dr, dc] of dirOrder) {
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            const endR = r + dr * (len - 1);
            const endC = c + dc * (len - 1);
            if (endR < 0 || endR >= size || endC < 0 || endC >= size) continue;

            let fits = true;
            let overlaps = 0;

            for (let k = 0; k < len; k++) {
              const nr = r + dr * k;
              const nc = c + dc * k;
              const existing = grid[nr][nc];
              if (existing !== '' && existing !== letters[k]) {
                fits = false;
                break;
              }
              if (existing === letters[k]) {
                overlaps++;
              }
            }

            if (fits) {
              candidates.push({ row: r, col: c, dr, dc, overlaps });
            }
          }
        }
      }

      if (candidates.length === 0) {
        allPlaced = false;
        break;
      }

      // Mezclamos candidatos y preferimos alguno con 1 cruce si existe para hacer la sopa más entrelazada
      const shuffledCandidates = shuffleArray(candidates);
      const overlapping = shuffledCandidates.filter((c) => c.overlaps > 0);
      const chosen =
        overlapping.length > 0 && Math.random() < 0.65
          ? overlapping[0]
          : shuffledCandidates[0];

      const cells: GridCoordinate[] = [];
      for (let k = 0; k < len; k++) {
        const nr = chosen.row + chosen.dr * k;
        const nc = chosen.col + chosen.dc * k;
        grid[nr][nc] = letters[k];
        cells.push({ row: nr, col: nc });
      }

      placements.push({
        wordId: word.id,
        gridWord: letters,
        start: cells[0],
        end: cells[cells.length - 1],
        cells,
      });
    }

    if (allPlaced) {
      // Rellenar celdas vacías con letras en español
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (grid[r][c] === '') {
            const idx = Math.floor(Math.random() * SPANISH_FILLER_POOL.length);
            grid[r][c] = SPANISH_FILLER_POOL[idx];
          }
        }
      }
      return { size, grid, placements };
    }
  }

  // Fallback determinista garantizado (filas horizontales) en caso extremo
  const fallbackGrid: string[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => '')
  );
  const fallbackPlacements: PlacedWord[] = [];

  sortedWords.forEach((word, index) => {
    const letters = word.gridWord.toUpperCase();
    const row = index % size;
    const cells: GridCoordinate[] = [];
    for (let c = 0; c < letters.length && c < size; c++) {
      fallbackGrid[row][c] = letters[c];
      cells.push({ row, col: c });
    }
    fallbackPlacements.push({
      wordId: word.id,
      gridWord: letters,
      start: cells[0],
      end: cells[cells.length - 1],
      cells,
    });
  });

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (fallbackGrid[r][c] === '') {
        const idx = Math.floor(Math.random() * SPANISH_FILLER_POOL.length);
        fallbackGrid[r][c] = SPANISH_FILLER_POOL[idx];
      }
    }
  }

  return { size, grid: fallbackGrid, placements: fallbackPlacements };
}
