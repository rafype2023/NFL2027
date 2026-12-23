export interface TeamScoutingProfile {
  teamId: string;
  record: string;
  divisionTitle: string;
  vibeTag: string;
  vibeEmoji: string;
  seasonSummary: string;
  rookieTip: string;
  qb: {
    name: string;
    style: string;
  };
  star: {
    name: string;
    position: string;
    impact: string;
  };
  offense: {
    overall: number; // 1 = Best in NFL, 32 = Worst
    rushing: number;
    passing: number;
  };
  defense: {
    overall: number; // 1 = Best in NFL, 32 = Worst
    rushing: number;
    passing: number;
  };
  superBowlWinPct: number; // Percentage chance (e.g. 32 = 32%)
}

export const NFL_SCOUTING_2026: Record<string, TeamScoutingProfile> = {
  // ==================== AFC PLAYOFF CONTENDERS ====================
  BUF: {
    teamId: "BUF",
    record: "12-2",
    divisionTitle: "Campeón AFC Este",
    vibeTag: "Aplanadora Total",
    vibeEmoji: "🦬",
    seasonSummary:
      "Dominaron el Este de principio a fin superando los 31 puntos por partido. Tienen el ataque terrestre #1 de la liga combinado con un brazo letal para castigar cualquier defensa bajo la nieve de Buffalo.",
    rookieTip:
      "Al ser Seed #1 descansan la primera ronda y juegan todo en casa. Apuesta muy segura para llegar lejos.",
    qb: {
      name: "Josh Allen",
      style: "Doble amenaza: brazo de cañón y fuerza de camión corriendo",
    },
    star: {
      name: "James Cook",
      position: "RB (Corredor)",
      impact: "Motor explosivo detrás del ataque por tierra #1 de la NFL",
    },
    offense: { overall: 2, rushing: 1, passing: 5 },
    defense: { overall: 11, rushing: 12, passing: 9 },
    superBowlWinPct: 17.0,
  },
  DEN: {
    teamId: "DEN",
    record: "11-3",
    divisionTitle: "Líder AFC Oeste",
    vibeTag: "Fortaleza en Altura",
    vibeEmoji: "🏔️",
    seasonSummary:
      "La gran revelación consolidada de la AFC: destronaron a Kansas City en su propia división gracias a una defensa asfixiante en la altitud de Denver y una ofensiva súper disciplinada que casi no comete errores.",
    rookieTip:
      "Jugar en Denver en enero agota a los rivales. Equipo muy equilibrado y peligroso en casa.",
    qb: {
      name: "Bo Nix",
      style: "Preciso, inteligente bajo presión y veloz escapando de la bolsa",
    },
    star: {
      name: "Pat Surtain II",
      position: "CB (Esquinero)",
      impact: "Borra por completo al mejor receptor del equipo contrario",
    },
    offense: { overall: 10, rushing: 8, passing: 13 },
    defense: { overall: 9, rushing: 6, passing: 8 },
    superBowlWinPct: 6.0,
  },
  JAX: {
    teamId: "JAX",
    record: "10-4",
    divisionTitle: "Campeón AFC Sur",
    vibeTag: "Balance Letal",
    vibeEmoji: "🐆",
    seasonSummary:
      "Aseguraron la división Sur con una defensa de élite que apenas permite 16 puntos por juego y bombas aéreas explosivas en los momentos clave del último cuarto.",
    rookieTip:
      "El caballo negro silencioso de la AFC: defiende Top-7 y ataca con velocidad pura.",
    qb: {
      name: "Trevor Lawrence",
      style: "Prototipo clásico de gran estatura y pases profundos quirúrgicos",
    },
    star: {
      name: "Brian Thomas Jr.",
      position: "WR (Receptor)",
      impact: "Velocidad supersónica capaz de anotar desde cualquier yarda",
    },
    offense: { overall: 9, rushing: 11, passing: 8 },
    defense: { overall: 7, rushing: 8, passing: 7 },
    superBowlWinPct: 9.0,
  },
  CIN: {
    teamId: "CIN",
    record: "9-5",
    divisionTitle: "Líder AFC Norte",
    vibeTag: "Fuegos Artificiales",
    vibeEmoji: "🐅",
    seasonSummary:
      "Cada partido suyo parece un tiroteo de película: lideran toda la NFL en yardas por aire, aunque su defensa sufre y los obliga a ganar anotando más de 30 puntos casi cada domingo.",
    rookieTip:
      "Pueden ganarle a cualquiera si entran en calor, pero su defensa los hace vulnerables.",
    qb: {
      name: "Joe Burrow",
      style: "Sangre helada en playoffs; el pasador más quirúrgico de la liga",
    },
    star: {
      name: "Ja'Marr Chase",
      position: "WR (Receptor)",
      impact: "Pesadilla imparable tras atrapar el balón en campo abierto",
    },
    offense: { overall: 4, rushing: 20, passing: 1 },
    defense: { overall: 23, rushing: 21, passing: 25 },
    superBowlWinPct: 5.0,
  },
  KC: {
    teamId: "KC",
    record: "9-5",
    divisionTitle: "Wild Card AFC",
    vibeTag: "ADN de Campeones",
    vibeEmoji: "🏹",
    seasonSummary:
      "Aunque este año entraron como comodín sin ganar su división, tienen la defensa #4 de toda la NFL y la experiencia incomparable de saber ganar partidos cerrados en enero.",
    rookieTip:
      "Regla de oro de la NFL: nunca descartes a Mahomes en Playoffs aunque juegue de visitante.",
    qb: {
      name: "Patrick Mahomes",
      style: "Mago de la improvisación; especialista en remontadas imposibles",
    },
    star: {
      name: "Chris Jones",
      position: "DT (Tackle Defensivo)",
      impact: "Destruye jugadas rivales desde el centro de la trinchera",
    },
    offense: { overall: 12, rushing: 15, passing: 9 },
    defense: { overall: 4, rushing: 5, passing: 6 },
    superBowlWinPct: 6.0,
  },
  PIT: {
    teamId: "PIT",
    record: "8-5-1",
    divisionTitle: "Wild Card AFC",
    vibeTag: "Cortina de Acero",
    vibeEmoji: "⚒️",
    seasonSummary:
      "Fieles a su historia: sobrevivieron cambios de mariscal apoyados en la defensa #5 de la liga, robando balones y convirtiendo cada partido en una pelea callejera de pocos puntos.",
    rookieTip:
      "Su ataque es limitado, pero si el partido es cerrado al final, su defensa puede dar un susto.",
    qb: {
      name: "Will Howard",
      style: "Joven de brazo fuerte que tomó las riendas en la recta final",
    },
    star: {
      name: "T.J. Watt",
      position: "LB (Cazamariscales)",
      impact: "Máquina de capturas y balones sueltos que cambia partidos solo",
    },
    offense: { overall: 21, rushing: 13, passing: 24 },
    defense: { overall: 5, rushing: 4, passing: 10 },
    superBowlWinPct: 2.0,
  },
  CLE: {
    teamId: "CLE",
    record: "8-6",
    divisionTitle: "Wild Card AFC",
    vibeTag: "chispa Rebelde",
    vibeEmoji: "🐶",
    seasonSummary:
      "Revivieron su temporada cuando entregaron el balón al novato Shedeur Sanders, combinando jugadas grandes inesperadas con una feroz línea defensiva Top-8.",
    rookieTip:
      "Son la apuesta arriesgada (#7): si dan el campanazo en Wild Card, reordenan todo el bracket.",
    qb: {
      name: "Shedeur Sanders",
      style: "Novato carismático y preciso que encendió a todo Cleveland",
    },
    star: {
      name: "Myles Garrett",
      position: "DE (Ala Defensiva)",
      impact: "Fuerza sobrehumana; el terror número uno de los QBs rivales",
    },
    offense: { overall: 22, rushing: 18, passing: 20 },
    defense: { overall: 8, rushing: 10, passing: 5 },
    superBowlWinPct: 1.5,
  },

  // ==================== NFC PLAYOFF CONTENDERS ====================
  SF: {
    teamId: "SF",
    record: "13-1",
    divisionTitle: "Campeón NFC Oeste • #1 NFL",
    vibeTag: "El Gran Favorito",
    vibeEmoji: "🌉",
    seasonSummary:
      "El mejor récord de toda la NFL (13-1). Son una máquina perfecta: ofensiva #1 en eficiencia total y defensa Top-6, aplastando rivales tanto por tierra como por aire.",
    rookieTip:
      "El favorito #1 de las casas de apuestas (32%). Si buscas ir a la segura al Super Bowl, empieza aquí.",
    qb: {
      name: "Brock Purdy",
      style: "Procesador ultrarrápido que distribuye el balón con precisión letal",
    },
    star: {
      name: "Christian McCaffrey",
      position: "RB (Corredor / Receptor)",
      impact: "Arma total: anota corriendo entre tackles o atrapando como receptor",
    },
    offense: { overall: 1, rushing: 3, passing: 2 },
    defense: { overall: 6, rushing: 3, passing: 8 },
    superBowlWinPct: 32.0,
  },
  CHI: {
    teamId: "CHI",
    record: "11-3",
    divisionTitle: "Líder NFC Norte",
    vibeTag: "Monstruos de Chicago",
    vibeEmoji: "🐻",
    seasonSummary:
      "El salto al estrellato de Caleb Williams transformó a Chicago en una potencia de 11 victorias con jugadas aéreas espectaculares y una defensa oportunista que roba muchos balones.",
    rookieTip:
      "Segundo favorito de la NFC; muy fuertes jugando en el frío glacial del Soldier Field.",
    qb: {
      name: "Caleb Williams",
      style: "Talento generacional capaz de lanzar pases imposibles en movimiento",
    },
    star: {
      name: "Rome Odunze",
      position: "WR (Receptor)",
      impact: "Socio favorito de Caleb para atrapadas acrobáticas en zona roja",
    },
    offense: { overall: 6, rushing: 9, passing: 6 },
    defense: { overall: 10, rushing: 9, passing: 11 },
    superBowlWinPct: 9.0,
  },
  NYG: {
    teamId: "NYG",
    record: "8-5-1",
    divisionTitle: "Líder NFC Este",
    vibeTag: "Sorpresa de Broadway",
    vibeEmoji: "🗽",
    seasonSummary:
      "Nadie los esperaba arriba en el Este, pero la química explosiva entre su joven QB Jaxson Dart y Malik Nabers, junto a una línea defensiva brava, los metió de lleno a la fiesta.",
    rookieTip:
      "Aunque son #3 por liderar su división, en Wild Card enfrentan a rivales con mejor récord.",
    qb: {
      name: "Jaxson Dart",
      style: "Agresivo, valiente para correr y sin miedo a lanzar profundo",
    },
    star: {
      name: "Malik Nabers",
      position: "WR (Receptor)",
      impact: "Electricidad pura; convierte un pase corto en touchdown de 70 yardas",
    },
    offense: { overall: 16, rushing: 14, passing: 17 },
    defense: { overall: 14, rushing: 13, passing: 15 },
    superBowlWinPct: 2.0,
  },
  CAR: {
    teamId: "CAR",
    record: "8-6",
    divisionTitle: "Campeón NFC Sur",
    vibeTag: "Cenicienta del Sur",
    vibeEmoji: "🐾",
    seasonSummary:
      "La historia de superación del año: conquistaron el Sur ganando duelos dramáticos al final con un ataque terrestre físico y la madurez renovada de Bryce Young.",
    rookieTip:
      "Son locales en primera ronda, pero reciben al peligroso #5 de la NFC. Pick solo para valientes.",
    qb: {
      name: "Bryce Young",
      style: "Ágil, creativo y certero leyendo coberturas en momentos críticos",
    },
    star: {
      name: "Chuba Hubbard",
      position: "RB (Corredor)",
      impact: "Caballo de batalla incansable que desgasta a las defensas rivales",
    },
    offense: { overall: 19, rushing: 10, passing: 22 },
    defense: { overall: 17, rushing: 16, passing: 18 },
    superBowlWinPct: 1.5,
  },
  DET: {
    teamId: "DET",
    record: "11-3",
    divisionTitle: "Wild Card NFC",
    vibeTag: "Furia Ofensiva",
    vibeEmoji: "🦁",
    seasonSummary:
      "Tienen récord de campeón (11-3), pero quedaron #5 solo porque comparten división con Chicago. Su ataque Top-3 por tierra y aire mete miedo en cualquier estadio.",
    rookieTip:
      "¡Ojo! Es un súper equipo disfrazado de Seed #5. Candidato ideal para ganar de visitante.",
    qb: {
      name: "Jared Goff",
      style: "Veterano ultra preciso que castiga sin piedad desde la bolsa",
    },
    star: {
      name: "Jahmyr Gibbs",
      position: "RB (Corredor)",
      impact: "El jugador más rápido en espacio abierto; peligro de TD en cada toque",
    },
    offense: { overall: 3, rushing: 2, passing: 4 },
    defense: { overall: 13, rushing: 7, passing: 19 },
    superBowlWinPct: 5.0,
  },
  MIN: {
    teamId: "MIN",
    record: "10-4",
    divisionTitle: "Wild Card NFC",
    vibeTag: "Muralla Púrpura",
    vibeEmoji: "🛡️",
    seasonSummary:
      "Cuentan con la defensa #2 de toda la NFL (solo 280 yardas permitidas por juego) y un ataque súper dinámico con Kyler Murray lanzando bombas a Justin Jefferson.",
    rookieTip:
      "Con 10 victorias y defensa #2, tienen todo para eliminar a líderes divisionales en enero.",
    qb: {
      name: "Kyler Murray",
      style: "Velocidad eléctrica de videojuego y brazo profundo explosivo",
    },
    star: {
      name: "Justin Jefferson",
      position: "WR (Receptor)",
      impact: "Considerado el mejor receptor del planeta; atrapa hasta lo imposible",
    },
    offense: { overall: 8, rushing: 12, passing: 7 },
    defense: { overall: 2, rushing: 2, passing: 3 },
    superBowlWinPct: 4.0,
  },
  SEA: {
    teamId: "SEA",
    record: "9-5",
    divisionTitle: "Wild Card NFC • Campeón Defensor",
    vibeTag: "Defensa #1 NFL",
    vibeEmoji: "🦅",
    seasonSummary:
      "Los actuales campeones defensores del Super Bowl regresan liderando toda la NFL en defensa (#1 con apenas 252 yardas permitidas por partido) y saben cómo jugar bajo máxima presión.",
    rookieTip:
      "Aunque entren como #7, nadie quiere enfrentar a la Defensa #1 de la liga en primera ronda.",
    qb: {
      name: "Sam Darnold",
      style: "Brazo potente y experiencia de campeón tras ganar el título pasado",
    },
    star: {
      name: "Devon Witherspoon",
      position: "CB (Esquinero)",
      impact: "Alma y líder energético de la defensa #1 de toda la NFL",
    },
    offense: { overall: 14, rushing: 16, passing: 11 },
    defense: { overall: 1, rushing: 1, passing: 1 },
    superBowlWinPct: 4.0,
  },

  // ==================== REST OF NFL (READY IF ADMIN UPDATES SEEDS IN JAN!) ====================
  BAL: {
    teamId: "BAL",
    record: "8-6",
    divisionTitle: "Contendiente AFC",
    vibeTag: "Ataque Terrestre Feroz",
    vibeEmoji: "🐦‍⬛",
    seasonSummary: "Peligrosísimos corriendo el balón con Lamar Jackson y Derrick Henry en clima frío.",
    rookieTip: "Si se meten a playoffs, ningún líder divisional querrá verlos enfrente.",
    qb: { name: "Lamar Jackson", style: "Dos veces MVP; el QB corredor más elusivo de la historia" },
    star: { name: "Derrick Henry", position: "RB", impact: "Tren de carga imposible de derribar en invierno" },
    offense: { overall: 5, rushing: 4, passing: 12 },
    defense: { overall: 15, rushing: 11, passing: 20 },
    superBowlWinPct: 3.0,
  },
  HOU: {
    teamId: "HOU",
    record: "8-6",
    divisionTitle: "Contendiente AFC",
    vibeTag: "Jóvenes y Explosivos",
    vibeEmoji: "🤘",
    seasonSummary: "Talento joven de sobra en ataque aéreo y presión constante sobre el mariscal rival.",
    rookieTip: "Capaces de anotar rápido si C.J. Stroud conecta con Nico Collins.",
    qb: { name: "C.J. Stroud", style: "Precisión de cirujano desde la bolsa de protección" },
    star: { name: "Nico Collins", position: "WR", impact: "Físico imponente para ganar balones divididos" },
    offense: { overall: 13, rushing: 17, passing: 10 },
    defense: { overall: 12, rushing: 14, passing: 12 },
    superBowlWinPct: 2.0,
  },
  LAC: {
    teamId: "LAC",
    record: "8-6",
    divisionTitle: "Contendiente AFC",
    vibeTag: "Disciplina y Brazo",
    vibeEmoji: "⚡",
    seasonSummary: "Equipo físico de trinchera respaldado por el cañón de Justin Herbert.",
    rookieTip: "Defensa ordenada que mantiene todos los juegos al alcance de un gol de campo.",
    qb: { name: "Justin Herbert", style: "Uno de los brazos más potentes de toda la NFL" },
    star: { name: "Derwin James", position: "S", impact: "Líder todoterreno en la secundaria defensiva" },
    offense: { overall: 20, rushing: 19, passing: 18 },
    defense: { overall: 11, rushing: 15, passing: 9 },
    superBowlWinPct: 1.5,
  },
  LAR: {
    teamId: "LAR",
    record: "8-6",
    divisionTitle: "Contendiente NFC",
    vibeTag: "Defensa Top-3",
    vibeEmoji: "🐏",
    seasonSummary: "Defensa #3 de la liga combinada con la conexión veterana de Stafford y Puka Nacua.",
    rookieTip: "Peligrosos en juegos cerrados por su defensa y experiencia.",
    qb: { name: "Matthew Stafford", style: "Veterano campeón con pases sin mirar" },
    star: { name: "Puka Nacua", position: "WR", impact: "Máquina incansable de recepciones difíciles" },
    offense: { overall: 11, rushing: 15, passing: 10 },
    defense: { overall: 3, rushing: 5, passing: 4 },
    superBowlWinPct: 2.5,
  },
  PHI: {
    teamId: "PHI",
    record: "8-6",
    divisionTitle: "Contendiente NFC",
    vibeTag: "Potencia Física",
    vibeEmoji: "🦅",
    seasonSummary: "Trincheras poderosas y ataque terrestre estelar encabezado por Saquon Barkley.",
    rookieTip: "Especialistas en controlar el reloj corriendo el balón.",
    qb: { name: "Jalen Hurts", style: "Fuerza física imparable en yardaje corto" },
    star: { name: "Saquon Barkley", position: "RB", impact: "Saltos y escapadas espectaculares de 60+ yardas" },
    offense: { overall: 7, rushing: 5, passing: 14 },
    defense: { overall: 12, rushing: 11, passing: 13 },
    superBowlWinPct: 2.5,
  },
  GB: {
    teamId: "GB",
    record: "8-6",
    divisionTitle: "Contendiente NFC",
    vibeTag: "equilibrio Total",
    vibeEmoji: "🧀",
    seasonSummary: "Defensa Top-9 y un ataque joven lleno de armas veloces alrededor de Jordan Love.",
    rookieTip: "Acostumbrados al frío extremo de enero.",
    qb: { name: "Jordan Love", style: "Brazo elástico para jugadas grandes bajo presión" },
    star: { name: "Josh Jacobs", position: "RB", impact: "Motor físico que rompe tacleadas todo el partido" },
    offense: { overall: 11, rushing: 7, passing: 13 },
    defense: { overall: 9, rushing: 10, passing: 10 },
    superBowlWinPct: 2.5,
  },
  TB: {
    teamId: "TB",
    record: "8-6",
    divisionTitle: "Contendiente NFC",
    vibeTag: "Cañoneros",
    vibeEmoji: "🏴‍☠️",
    seasonSummary: "Defensa Top-10 y el espíritu combativo de Baker Mayfield buscando pases profundos.",
    rookieTip: "Siempre pelean hasta el último segundo.",
    qb: { name: "Baker Mayfield", style: "Agallas puras y pases profundos sin miedo" },
    star: { name: "Mike Evans", position: "WR", impact: "Leyenda constante en touchdowns por aire" },
    offense: { overall: 13, rushing: 14, passing: 11 },
    defense: { overall: 10, rushing: 8, passing: 14 },
    superBowlWinPct: 1.5,
  },
  WAS: {
    teamId: "WAS",
    record: "7-7",
    divisionTitle: "Contendiente NFC",
    vibeTag: "Dinamita Joven",
    vibeEmoji: "🎖️",
    seasonSummary: "Ataque eléctrico comandado por la movilidad de Jayden Daniels.",
    rookieTip: "Capaces de anotar en cualquier serie ofensiva.",
    qb: { name: "Jayden Daniels", style: "Velocidad relámpago y toque profundo" },
    star: { name: "Terry McLaurin", position: "WR", impact: "Seguro de vida en pases largos" },
    offense: { overall: 9, rushing: 6, passing: 15 },
    defense: { overall: 20, rushing: 22, passing: 17 },
    superBowlWinPct: 1.0,
  },
  MIA: {
    teamId: "MIA",
    record: "7-7",
    divisionTitle: "AFC Este",
    vibeTag: "Velocidad Pura",
    vibeEmoji: "🐬",
    seasonSummary: "El equipo más rápido sobre césped seco cuando su ofensiva entra en ritmo.",
    rookieTip: "Sufren cuando bajan las temperaturas en estadios del norte.",
    qb: { name: "Tua Tagovailoa", style: " Liberación rápida y anticipación milimétrica" },
    star: { name: "De'Von Achane", position: "RB", impact: "Velocista olímpico con el balón en las manos" },
    offense: { overall: 15, rushing: 13, passing: 15 },
    defense: { overall: 16, rushing: 15, passing: 16 },
    superBowlWinPct: 1.0,
  },
  DAL: {
    teamId: "DAL",
    record: "6-8",
    divisionTitle: "NFC Este",
    vibeTag: "Ataque Aéreo",
    vibeEmoji: "⭐",
    seasonSummary: "Muchos puntos por aire, aunque su defensa permitió demasiado yardaje.",
    rookieTip: "Peligrosos lanzando pero frágiles defendiendo la carrera.",
    qb: { name: "Dak Prescott", style: "Pasador veterano de alto volumen por aire" },
    star: { name: "CeeDee Lamb", position: "WR", impact: "Estrella capaz de atrapar 10+ pases por juego" },
    offense: { overall: 7, rushing: 24, passing: 3 },
    defense: { overall: 30, rushing: 31, passing: 27 },
    superBowlWinPct: 0.5,
  },
  IND: {
    teamId: "IND",
    record: "7-7",
    divisionTitle: "AFC Sur",
    vibeTag: "Poder Terrestre",
    vibeEmoji: "🐎",
    seasonSummary: "Ofensiva física liderada por las carreras de Jonathan Taylor.",
    rookieTip: "Fuerte juego terrestre para controlar partidos.",
    qb: { name: "Anthony Richardson", style: "Atletismo puro y el brazo más largo de la liga" },
    star: { name: "Jonathan Taylor", position: "RB", impact: "Corredor explosivo de élite" },
    offense: { overall: 17, rushing: 8, passing: 23 },
    defense: { overall: 19, rushing: 18, passing: 21 },
    superBowlWinPct: 0.5,
  },
  ATL: {
    teamId: "ATL",
    record: "7-7",
    divisionTitle: "NFC Sur",
    vibeTag: "Talento Joven",
    vibeEmoji: "🦅",
    seasonSummary: "Ofensiva versátil impulsada por la estrella Bijan Robinson.",
    rookieTip: "Mucho talento ofensivo en zona roja.",
    qb: { name: "Michael Penix Jr.", style: "Zurdo de brazo potente para pases largos" },
    star: { name: "Bijan Robinson", position: "RB", impact: "Cortes imposibles que dejan defensas en el suelo" },
    offense: { overall: 14, rushing: 9, passing: 16 },
    defense: { overall: 21, rushing: 19, passing: 22 },
    superBowlWinPct: 0.5,
  },
  ARI: {
    teamId: "ARI",
    record: "6-8",
    divisionTitle: "NFC Oeste",
    vibeTag: "Peleadores",
    vibeEmoji: "🌵",
    seasonSummary: "Compiten cada semana en la división más dura de la NFL.",
    rookieTip: "Jóvenes receptores con gran proyección.",
    qb: { name: "Jacoby Brissett", style: "Veterano seguro que cuida el ovoide" },
    star: { name: "Trey McBride", position: "TE", impact: "Ala cerrada dominante en terceras oportunidades" },
    offense: { overall: 18, rushing: 14, passing: 19 },
    defense: { overall: 22, rushing: 20, passing: 23 },
    superBowlWinPct: 0.5,
  },
  NE: {
    teamId: "NE",
    record: "6-8",
    divisionTitle: "AFC Este",
    vibeTag: "Nueva Era",
    vibeEmoji: "🛡️",
    seasonSummary: "En pleno crecimiento liderados por el joven brazo de Drake Maye.",
    rookieTip: "Defensa disciplinada y mariscal en ascenso.",
    qb: { name: "Drake Maye", style: "Joven alto, móvil y con gran brazo profundo" },
    star: { name: "Christian Gonzalez", position: "CB", impact: "Esquinero sombra contra receptores estrella" },
    offense: { overall: 24, rushing: 21, passing: 21 },
    defense: { overall: 16, rushing: 17, passing: 14 },
    superBowlWinPct: 0.5,
  },
  NYJ: {
    teamId: "NYJ",
    record: "5-9",
    divisionTitle: "AFC Este",
    vibeTag: "Defensa Aérea",
    vibeEmoji: "✈️",
    seasonSummary: "Secundaria talentosa y armas explosivas como Garrett Wilson.",
    rookieTip: "Talento individual alto en ambos lados.",
    qb: { name: "Tyrod Taylor", style: "Veterano móvil y experimentado" },
    star: { name: "Garrett Wilson", position: "WR", impact: "Rutas espectaculares y manos seguras" },
    offense: { overall: 25, rushing: 23, passing: 23 },
    defense: { overall: 15, rushing: 19, passing: 11 },
    superBowlWinPct: 0.5,
  },
  LV: {
    teamId: "LV",
    record: "5-9",
    divisionTitle: "AFC Oeste",
    vibeTag: "Garra Plateada",
    vibeEmoji: "☠️",
    seasonSummary: "Liderados por la intensidad incansable de Maxx Crosby y Brock Bowers.",
    rookieTip: "Siempre juegan físico en las trincheras.",
    qb: { name: "Geno Smith", style: "Experimentado pasador de precisión intermedia" },
    star: { name: "Brock Bowers", position: "TE", impact: "Fenómeno ofensivo atrapando todo en el centro" },
    offense: { overall: 26, rushing: 22, passing: 25 },
    defense: { overall: 18, rushing: 17, passing: 19 },
    superBowlWinPct: 0.5,
  },
  NO: {
    teamId: "NO",
    record: "5-9",
    divisionTitle: "NFC Sur",
    vibeTag: "Veteranía",
    vibeEmoji: "⚜️",
    seasonSummary: "Apoyados en la versatilidad de Alvin Kamara y velocidad de Chris Olave.",
    rookieTip: "Peligrosos bajo techo en el Superdome.",
    qb: { name: "Spencer Rattler", style: "Brazo vivo e instinto para extender jugadas" },
    star: { name: "Alvin Kamara", position: "RB", impact: "Equilibrio y recepciones clave saliendo del backfield" },
    offense: { overall: 23, rushing: 20, passing: 22 },
    defense: { overall: 24, rushing: 25, passing: 21 },
    superBowlWinPct: 0.5,
  },
  TEN: {
    teamId: "TEN",
    record: "4-10",
    divisionTitle: "AFC Sur",
    vibeTag: "Reconstrucción",
    vibeEmoji: "⚔️",
    seasonSummary: "Desarrollando a su joven mariscal Cam Ward para el futuro.",
    rookieTip: "En etapa de crecimiento.",
    qb: { name: "Cam Ward", style: "Talento joven creativo con gran potencia de brazo" },
    star: { name: "Jeffery Simmons", position: "DT", impact: "Poder bruto en el interior defensivo" },
    offense: { overall: 28, rushing: 25, passing: 27 },
    defense: { overall: 31, rushing: 29, passing: 30 },
    superBowlWinPct: 0.5,
  },
};

export function getRankTier(rank: number): {
  label: string;
  barClass: string;
  badgeClass: string;
  fillPct: number;
} {
  // Rank 1 = 100% bar, Rank 32 = 12% bar
  const fillPct = Math.round(100 - ((rank - 1) / 31) * 88);

  if (rank <= 5) {
    return {
      label: "ÉLITE",
      barClass: "from-emerald-400 to-emerald-500 shadow-[0_0_12px_rgba(52,211,153,0.6)]",
      badgeClass: "bg-emerald-500/20 text-emerald-300 border-emerald-400/50",
      fillPct,
    };
  }
  if (rank <= 12) {
    return {
      label: "FUERTE",
      barClass: "from-sky-400 to-blue-500 shadow-[0_0_10px_rgba(56,189,248,0.45)]",
      badgeClass: "bg-sky-500/20 text-sky-300 border-sky-400/45",
      fillPct,
    };
  }
  if (rank <= 20) {
    return {
      label: "MEDIO",
      barClass: "from-amber-400 to-amber-500",
      badgeClass: "bg-amber-500/20 text-amber-300 border-amber-400/40",
      fillPct,
    };
  }
  return {
    label: "DÉBIL",
    barClass: "from-rose-500 to-red-600",
    badgeClass: "bg-rose-500/20 text-rose-300 border-rose-400/40",
    fillPct,
  };
}
