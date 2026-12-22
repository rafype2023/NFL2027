import { Conference, DEFAULT_PLAYOFF_SEEDS, NFL_TEAMS, PlayoffSeeds } from "./nflTeams";

export type RoundKey = "WC" | "DIV" | "CONF" | "SB";

export const ROUND_POINTS: Record<RoundKey, number> = {
  WC: 2,   // 6 games * 2 = 12 pts
  DIV: 3,  // 4 games * 3 = 12 pts
  CONF: 5, // 2 games * 5 = 10 pts
  SB: 8,   // 1 game  * 8 = 8 pts (Total = 42 pts)
};

export type MatchId =
  | "AFC_WC_27"
  | "AFC_WC_36"
  | "AFC_WC_45"
  | "NFC_WC_27"
  | "NFC_WC_36"
  | "NFC_WC_45"
  | "AFC_DIV_1"
  | "AFC_DIV_2"
  | "NFC_DIV_1"
  | "NFC_DIV_2"
  | "AFC_CONF"
  | "NFC_CONF"
  | "SUPER_BOWL";

export interface BracketPicks {
  AFC_WC_27?: string;
  AFC_WC_36?: string;
  AFC_WC_45?: string;
  NFC_WC_27?: string;
  NFC_WC_36?: string;
  NFC_WC_45?: string;
  AFC_DIV_1?: string;
  AFC_DIV_2?: string;
  NFC_DIV_1?: string;
  NFC_DIV_2?: string;
  AFC_CONF?: string;
  NFC_CONF?: string;
  SUPER_BOWL?: string;
}

export interface SeededTeamSlot {
  teamId: string;
  seed: number;
  conference: Conference;
  isBye?: boolean;
}

export interface ResolvedMatchup {
  id: MatchId;
  round: RoundKey;
  conference: Conference | "NFL";
  label: string;
  dateLabel: string;
  points: number;
  topTeam: SeededTeamSlot | null;    // Visitors / Lower seed in WC, or #1 BYE in DIV_1
  bottomTeam: SeededTeamSlot | null; // Home / Higher seed in WC, or Lowest surviving WC seed in DIV_1
  winnerId: string | null;
  reseedNote?: string;
  isReady: boolean;
}

export interface ResolvedBracket {
  AFC: {
    wildCard: [ResolvedMatchup, ResolvedMatchup, ResolvedMatchup];
    divisional: [ResolvedMatchup, ResolvedMatchup];
    conferenceFinal: ResolvedMatchup;
    reseedActive: boolean;
    survivingSeeds: number[];
  };
  NFC: {
    wildCard: [ResolvedMatchup, ResolvedMatchup, ResolvedMatchup];
    divisional: [ResolvedMatchup, ResolvedMatchup];
    conferenceFinal: ResolvedMatchup;
    reseedActive: boolean;
    survivingSeeds: number[];
  };
  superBowl: ResolvedMatchup;
  completedCount: number;
  totalGames: number;
  isComplete: boolean;
}

export function getSeedForTeam(
  teamId: string | undefined | null,
  conf: Conference,
  seeds: PlayoffSeeds
): number | null {
  if (!teamId) return null;
  const confSeeds = seeds[conf];
  for (let s = 1; s <= 7; s++) {
    if (confSeeds[s as 1 | 2 | 3 | 4 | 5 | 6 | 7] === teamId) {
      return s;
    }
  }
  return null;
}

function makeSlot(
  teamId: string | undefined | null,
  conf: Conference,
  seeds: PlayoffSeeds,
  isBye = false
): SeededTeamSlot | null {
  if (!teamId || !NFL_TEAMS[teamId]) return null;
  const seed = getSeedForTeam(teamId, conf, seeds);
  if (!seed) return null;
  return { teamId, seed, conference: conf, isBye };
}

/**
 * Resolves a single conference according to official NFL Playoff rules:
 * - Seed #1 has a Wild Card BYE and sits at the top of DIV_1.
 * - Wild Card matchups: #7 at #2, #6 at #3, #5 at #4.
 * - Divisional Re-seeding: Once all 3 Wild Card winners are selected,
 *   the 3 surviving WC teams are sorted by seed number ascending (best to worst).
 *   #1 plays the LOWEST remaining seed (largest seed number, e.g., #7, #6, #5, or #4).
 *   The other two surviving WC teams play each other in DIV_2 (higher seed hosts).
 */
function resolveConference(
  conf: Conference,
  picks: BracketPicks,
  seeds: PlayoffSeeds
) {
  const cs = seeds[conf];
  const wc27Id = `${conf}_WC_27` as MatchId;
  const wc36Id = `${conf}_WC_36` as MatchId;
  const wc45Id = `${conf}_WC_45` as MatchId;
  const div1Id = `${conf}_DIV_1` as MatchId;
  const div2Id = `${conf}_DIV_2` as MatchId;
  const confId = `${conf}_CONF` as MatchId;

  // Wild Card matchups (displayed top=lower seed / visitor, bottom=higher seed / host, matching reference image)
  const wc27Top = makeSlot(cs[7], conf, seeds);
  const wc27Bot = makeSlot(cs[2], conf, seeds);
  const wc27Winner =
    picks[wc27Id] && (picks[wc27Id] === cs[7] || picks[wc27Id] === cs[2])
      ? picks[wc27Id]!
      : null;

  const wc36Top = makeSlot(cs[6], conf, seeds);
  const wc36Bot = makeSlot(cs[3], conf, seeds);
  const wc36Winner =
    picks[wc36Id] && (picks[wc36Id] === cs[6] || picks[wc36Id] === cs[3])
      ? picks[wc36Id]!
      : null;

  const wc45Top = makeSlot(cs[5], conf, seeds);
  const wc45Bot = makeSlot(cs[4], conf, seeds);
  const wc45Winner =
    picks[wc45Id] && (picks[wc45Id] === cs[5] || picks[wc45Id] === cs[4])
      ? picks[wc45Id]!
      : null;

  const wc1: ResolvedMatchup = {
    id: wc27Id,
    round: "WC",
    conference: conf,
    label: `Wild Card ${conf}`,
    dateLabel: "16-18 ENE",
    points: ROUND_POINTS.WC,
    topTeam: wc27Top,
    bottomTeam: wc27Bot,
    winnerId: wc27Winner,
    isReady: true,
  };

  const wc2: ResolvedMatchup = {
    id: wc36Id,
    round: "WC",
    conference: conf,
    label: `Wild Card ${conf}`,
    dateLabel: "16-18 ENE",
    points: ROUND_POINTS.WC,
    topTeam: wc36Top,
    bottomTeam: wc36Bot,
    winnerId: wc36Winner,
    isReady: true,
  };

  const wc3: ResolvedMatchup = {
    id: wc45Id,
    round: "WC",
    conference: conf,
    label: `Wild Card ${conf}`,
    dateLabel: "16-18 ENE",
    points: ROUND_POINTS.WC,
    topTeam: wc45Top,
    bottomTeam: wc45Bot,
    winnerId: wc45Winner,
    isReady: true,
  };

  // Divisional Re-seeding
  const seed1Slot = makeSlot(cs[1], conf, seeds, true);
  const wcWinners = [wc27Winner, wc36Winner, wc45Winner]
    .map((id) => makeSlot(id, conf, seeds))
    .filter((s): s is SeededTeamSlot => s !== null);

  let div1Bottom: SeededTeamSlot | null = null;
  let div2Top: SeededTeamSlot | null = null;
  let div2Bottom: SeededTeamSlot | null = null;
  let reseedActive = false;
  let survivingSeeds: number[] = [1];

  if (wcWinners.length === 3) {
    // Sort ascending by seed number: e.g. [2, 4, 6] -> 2 is best, 6 is lowest surviving seed
    const sorted = [...wcWinners].sort((a, b) => a.seed - b.seed);
    const bestRemaining = sorted[0];
    const midRemaining = sorted[1];
    const lowestRemaining = sorted[2]; // Plays #1!

    div1Bottom = lowestRemaining;
    // In DIV_2, put lower seed on top and higher seed (host) on bottom for visual consistency
    div2Top = midRemaining;
    div2Bottom = bestRemaining;
    reseedActive = true;
    survivingSeeds = [1, bestRemaining.seed, midRemaining.seed, lowestRemaining.seed];
  }

  const div1ValidIds = [seed1Slot?.teamId, div1Bottom?.teamId].filter(Boolean);
  const div1Winner =
    reseedActive && picks[div1Id] && div1ValidIds.includes(picks[div1Id])
      ? picks[div1Id]!
      : null;

  const div2ValidIds = [div2Top?.teamId, div2Bottom?.teamId].filter(Boolean);
  const div2Winner =
    reseedActive && picks[div2Id] && div2ValidIds.includes(picks[div2Id])
      ? picks[div2Id]!
      : null;

  const div1: ResolvedMatchup = {
    id: div1Id,
    round: "DIV",
    conference: conf,
    label: `Divisional ${conf}`,
    dateLabel: "23-24 ENE",
    points: ROUND_POINTS.DIV,
    topTeam: seed1Slot,
    bottomTeam: div1Bottom,
    winnerId: div1Winner,
    reseedNote: div1Bottom
      ? `#1 recibe al peor seed vivo (#${div1Bottom.seed})`
      : "Selecciona los 3 Wild Cards para reordenar",
    isReady: Boolean(seed1Slot && div1Bottom),
  };

  const div2: ResolvedMatchup = {
    id: div2Id,
    round: "DIV",
    conference: conf,
    label: `Divisional ${conf}`,
    dateLabel: "23-24 ENE",
    points: ROUND_POINTS.DIV,
    topTeam: div2Top,
    bottomTeam: div2Bottom,
    winnerId: div2Winner,
    reseedNote:
      div2Top && div2Bottom
        ? `Cruce entre #${div2Bottom.seed} y #${div2Top.seed}`
        : "Otros 2 ganadores de Wild Card",
    isReady: Boolean(div2Top && div2Bottom),
  };

  // Conference Championship
  const confParticipants = [
    makeSlot(div1Winner, conf, seeds),
    makeSlot(div2Winner, conf, seeds),
  ];
  let confTop = confParticipants[0];
  let confBottom = confParticipants[1];
  if (confTop && confBottom) {
    // Higher seed (smaller number) hosts at bottom
    const sortedConf = [confTop, confBottom].sort((a, b) => b.seed - a.seed);
    confTop = sortedConf[0];
    confBottom = sortedConf[1];
  }

  const confValidIds = [confTop?.teamId, confBottom?.teamId].filter(Boolean);
  const confWinner =
    confTop && confBottom && picks[confId] && confValidIds.includes(picks[confId])
      ? picks[confId]!
      : null;

  const conferenceFinal: ResolvedMatchup = {
    id: confId,
    round: "CONF",
    conference: conf,
    label: `Final ${conf}`,
    dateLabel: "31 ENE",
    points: ROUND_POINTS.CONF,
    topTeam: confTop,
    bottomTeam: confBottom,
    winnerId: confWinner,
    reseedNote:
      confTop && confBottom
        ? `#${confBottom.seed} es local ante #${confTop.seed}`
        : `Campeonato de la ${conf}`,
    isReady: Boolean(confTop && confBottom),
  };

  return {
    wildCard: [wc1, wc2, wc3] as [ResolvedMatchup, ResolvedMatchup, ResolvedMatchup],
    divisional: [div1, div2] as [ResolvedMatchup, ResolvedMatchup],
    conferenceFinal,
    reseedActive,
    survivingSeeds,
  };
}

export function resolveBracket(
  picks: BracketPicks,
  seeds: PlayoffSeeds = DEFAULT_PLAYOFF_SEEDS
): ResolvedBracket {
  const afc = resolveConference("AFC", picks, seeds);
  const nfc = resolveConference("NFC", picks, seeds);

  const afcChampSlot = makeSlot(afc.conferenceFinal.winnerId, "AFC", seeds);
  const nfcChampSlot = makeSlot(nfc.conferenceFinal.winnerId, "NFC", seeds);

  const sbValidIds = [afcChampSlot?.teamId, nfcChampSlot?.teamId].filter(Boolean);
  const sbWinner =
    afcChampSlot &&
    nfcChampSlot &&
    picks.SUPER_BOWL &&
    sbValidIds.includes(picks.SUPER_BOWL)
      ? picks.SUPER_BOWL
      : null;

  const superBowl: ResolvedMatchup = {
    id: "SUPER_BOWL",
    round: "SB",
    conference: "NFL",
    label: "Super Bowl LXI",
    dateLabel: "14 FEB 2027",
    points: ROUND_POINTS.SB,
    topTeam: afcChampSlot,
    bottomTeam: nfcChampSlot,
    winnerId: sbWinner,
    reseedNote: "SoFi Stadium • Inglewood, CA",
    isReady: Boolean(afcChampSlot && nfcChampSlot),
  };

  const allMatches: ResolvedMatchup[] = [
    ...afc.wildCard,
    ...nfc.wildCard,
    ...afc.divisional,
    ...nfc.divisional,
    afc.conferenceFinal,
    nfc.conferenceFinal,
    superBowl,
  ];

  const completedCount = allMatches.filter((m) => Boolean(m.winnerId)).length;

  return {
    AFC: afc,
    NFC: nfc,
    superBowl,
    completedCount,
    totalGames: 13,
    isComplete: completedCount === 13,
  };
}

/**
 * Applies a player pick and automatically cleans/cascades downstream rounds
 * if re-seeding changes any Divisional, Conference, or Super Bowl matchup pair!
 */
export function applyPickWithReseed(
  currentPicks: BracketPicks,
  matchId: MatchId,
  teamId: string,
  seeds: PlayoffSeeds = DEFAULT_PLAYOFF_SEEDS
): BracketPicks {
  const before = resolveBracket(currentPicks, seeds);
  const nextRaw: BracketPicks = { ...currentPicks, [matchId]: teamId };
  const afterFirst = resolveBracket(nextRaw, seeds);

  const pairKey = (m: ResolvedMatchup) => {
    const a = m.topTeam?.teamId || "";
    const b = m.bottomTeam?.teamId || "";
    return [a, b].sort().join("|");
  };

  // If a Divisional matchup's pair of teams changed due to Wild Card re-seeding, reset its winner
  for (const conf of ["AFC", "NFC"] as const) {
    for (let i = 0; i < 2; i++) {
      const mBefore = before[conf].divisional[i];
      const mAfter = afterFirst[conf].divisional[i];
      if (pairKey(mBefore) !== pairKey(mAfter)) {
        delete nextRaw[mAfter.id];
      }
    }
  }

  // Re-resolve after divisional cleanup to check Conference Finals
  const afterSecond = resolveBracket(nextRaw, seeds);
  for (const conf of ["AFC", "NFC"] as const) {
    if (
      pairKey(before[conf].conferenceFinal) !==
      pairKey(afterSecond[conf].conferenceFinal)
    ) {
      delete nextRaw[`${conf}_CONF`];
    }
  }

  // Re-resolve to check Super Bowl pair
  const afterThird = resolveBracket(nextRaw, seeds);
  if (pairKey(before.superBowl) !== pairKey(afterThird.superBowl)) {
    delete nextRaw.SUPER_BOWL;
  }

  // Final pass strips any orphan invalid IDs
  const finalResolved = resolveBracket(nextRaw, seeds);
  const cleaned: BracketPicks = {};
  const allMatches = [
    ...finalResolved.AFC.wildCard,
    ...finalResolved.NFC.wildCard,
    ...finalResolved.AFC.divisional,
    ...finalResolved.NFC.divisional,
    finalResolved.AFC.conferenceFinal,
    finalResolved.NFC.conferenceFinal,
    finalResolved.superBowl,
  ];
  for (const m of allMatches) {
    if (m.winnerId) {
      cleaned[m.id] = m.winnerId;
    }
  }
  return cleaned;
}

export interface OfficialResults {
  picks: BracketPicks; // Official winners entered so far (works round by round)
  afcScore?: number | null;
  nfcScore?: number | null;
  sbMVP?: string;
}

export interface PlayerScoreBreakdown {
  wcPoints: number;
  divPoints: number;
  confPoints: number;
  sbPoints: number;
  totalPoints: number;
  maxPossibleRemaining: number;
  correctGames: number;
  tieBreakerDiff: number | null; // Smaller is better (0 = exact Super Bowl score!)
  totalPointsDiff: number | null;
  mvpMatch: boolean;
}

export function normalizeText(str?: string | null): string {
  if (!str) return "";
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, "")
    .trim();
}

/**
 * Calculates a player's points against official results:
 * - Wild Card: 2 pts per correct WC winner
 * - Divisional: 3 pts per team predicted to win in Divisional that officially won in Divisional
 * - Conference Final: 5 pts per conference champion predicted right
 * - Super Bowl: 8 pts for Super Bowl LXI Champion
 * Plus Tie-Breakers (Super Bowl Score differential + MVP match)
 */
export function calculatePlayerScore(
  player: {
    picks: BracketPicks;
    afcScore?: number | null;
    nfcScore?: number | null;
    sbMVP?: string;
  },
  official: OfficialResults | null
): PlayerScoreBreakdown {
  if (!official || !official.picks) {
    return {
      wcPoints: 0,
      divPoints: 0,
      confPoints: 0,
      sbPoints: 0,
      totalPoints: 0,
      maxPossibleRemaining: 42,
      correctGames: 0,
      tieBreakerDiff: null,
      totalPointsDiff: null,
      mvpMatch: false,
    };
  }

  const p = player.picks || {};
  const o = official.picks || {};

  let wcPoints = 0;
  let divPoints = 0;
  let confPoints = 0;
  let sbPoints = 0;
  let correctGames = 0;

  // 1. Wild Card (6 games, 2 pts each)
  const wcKeys: MatchId[] = [
    "AFC_WC_27",
    "AFC_WC_36",
    "AFC_WC_45",
    "NFC_WC_27",
    "NFC_WC_36",
    "NFC_WC_45",
  ];
  for (const k of wcKeys) {
    if (o[k] && p[k] && o[k] === p[k]) {
      wcPoints += ROUND_POINTS.WC;
      correctGames++;
    }
  }

  // 2. Divisional (4 games, 3 pts each — checks advancing winners per conference so re-seeded matchups still credit advancing teams!)
  for (const conf of ["AFC", "NFC"] as const) {
    const officialDivWinners = [
      o[`${conf}_DIV_1` as MatchId],
      o[`${conf}_DIV_2` as MatchId],
    ].filter(Boolean) as string[];

    const playerDivWinners = [
      p[`${conf}_DIV_1` as MatchId],
      p[`${conf}_DIV_2` as MatchId],
    ].filter(Boolean) as string[];

    for (const pw of playerDivWinners) {
      if (officialDivWinners.includes(pw)) {
        divPoints += ROUND_POINTS.DIV;
        correctGames++;
      }
    }
  }

  // 3. Conference Finals (2 games, 5 pts each)
  for (const k of ["AFC_CONF", "NFC_CONF"] as MatchId[]) {
    if (o[k] && p[k] && o[k] === p[k]) {
      confPoints += ROUND_POINTS.CONF;
      correctGames++;
    }
  }

  // 4. Super Bowl LXI (1 game, 8 pts)
  if (o.SUPER_BOWL && p.SUPER_BOWL && o.SUPER_BOWL === p.SUPER_BOWL) {
    sbPoints += ROUND_POINTS.SB;
    correctGames++;
  }

  const totalPoints = wcPoints + divPoints + confPoints + sbPoints;

  // Tie-breakers
  let tieBreakerDiff: number | null = null;
  let totalPointsDiff: number | null = null;
  if (
    typeof official.afcScore === "number" &&
    typeof official.nfcScore === "number" &&
    typeof player.afcScore === "number" &&
    typeof player.nfcScore === "number"
  ) {
    tieBreakerDiff =
      Math.abs(player.afcScore - official.afcScore) +
      Math.abs(player.nfcScore - official.nfcScore);
    totalPointsDiff = Math.abs(
      player.afcScore + player.nfcScore - (official.afcScore + official.nfcScore)
    );
  }

  const mvpMatch =
    Boolean(official.sbMVP && normalizeText(official.sbMVP)) &&
    normalizeText(player.sbMVP) === normalizeText(official.sbMVP);

  // Eliminated teams check for maxPossibleRemaining
  const eliminated = new Set<string>();
  // Any team that lost an official game is eliminated
  // Simple remaining calculation: earned so far + points from unplayed official games where player's picked winner is not known eliminated
  let remaining = 0;
  // Determine officially eliminated teams if seeds are default/known
  for (const k of wcKeys) {
    if (!o[k]) remaining += ROUND_POINTS.WC;
  }
  for (const k of ["AFC_DIV_1", "AFC_DIV_2", "NFC_DIV_1", "NFC_DIV_2"] as MatchId[]) {
    if (!o[k]) remaining += ROUND_POINTS.DIV;
  }
  for (const k of ["AFC_CONF", "NFC_CONF"] as MatchId[]) {
    if (!o[k]) remaining += ROUND_POINTS.CONF;
  }
  if (!o.SUPER_BOWL) remaining += ROUND_POINTS.SB;
  void eliminated;

  return {
    wcPoints,
    divPoints,
    confPoints,
    sbPoints,
    totalPoints,
    maxPossibleRemaining: totalPoints + remaining,
    correctGames,
    tieBreakerDiff,
    totalPointsDiff,
    mvpMatch,
  };
}
