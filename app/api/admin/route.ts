import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import PredictionNFL from "@/models/PredictionNFL";
import PoolConfigNFL from "@/models/PoolConfigNFL";
import { DEFAULT_PLAYOFF_SEEDS, NFL_TEAMS, PlayoffSeeds } from "@/lib/nflTeams";
import { calculatePlayerScore, OfficialResults } from "@/lib/nflEngine";

function isAuthorized(code?: string): boolean {
  if (!code) return false;
  const trimmed = code.trim();
  const validCodes = [
    process.env.ADMIN_CODE,
    process.env.Admin,
    process.env.FIFACODE,
  ].filter(Boolean) as string[];
  return validCodes.length > 0 && validCodes.includes(trimmed);
}

function validateSeeds(seeds: PlayoffSeeds): string | null {
  for (const conf of ["AFC", "NFC"] as const) {
    const seen = new Set<string>();
    for (let s = 1; s <= 7; s++) {
      const teamId = seeds[conf]?.[s as 1 | 2 | 3 | 4 | 5 | 6 | 7];
      if (!teamId || !NFL_TEAMS[teamId]) {
        return `Seed #${s} de ${conf} es inválido.`;
      }
      if (NFL_TEAMS[teamId].conference !== conf) {
        return `${NFL_TEAMS[teamId].fullName} no pertenece a la ${conf}.`;
      }
      if (seen.has(teamId)) {
        return `${NFL_TEAMS[teamId].fullName} está repetido en la ${conf}.`;
      }
      seen.add(teamId);
    }
  }
  return null;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { code, action } = body;

    if (!isAuthorized(code)) {
      return NextResponse.json(
        { success: false, error: "Código de Administrador incorrecto." },
        { status: 401 }
      );
    }

    await dbConnect();

    if (action === "updateSeeds") {
      const nextSeeds: PlayoffSeeds = body.seeds;
      const err = validateSeeds(nextSeeds);
      if (err) {
        return NextResponse.json({ success: false, error: err }, { status: 400 });
      }
      await PoolConfigNFL.findOneAndUpdate(
        { key: "nfl2027_main" },
        { $set: { seeds: nextSeeds, updatedAt: new Date() } },
        { upsert: true, new: true }
      );
    } else if (action === "updateResults") {
      const nextResults: OfficialResults = body.officialResults;
      await PoolConfigNFL.findOneAndUpdate(
        { key: "nfl2027_main" },
        { $set: { officialResults: nextResults, updatedAt: new Date() } },
        { upsert: true, new: true }
      );
    } else if (action === "togglePaid") {
      const { playerId, paid } = body;
      await PredictionNFL.findByIdAndUpdate(playerId, {
        $set: { paid: Boolean(paid) },
      });
    } else if (action === "deletePlayer") {
      const { playerId } = body;
      await PredictionNFL.findByIdAndDelete(playerId);
    }

    // Always return fresh dashboard payload after any action
    const [allDocs, configDoc] = await Promise.all([
      PredictionNFL.find({}).sort({ createdAt: -1 }).lean(),
      PoolConfigNFL.findOne({ key: "nfl2027_main" }).lean(),
    ]);

    const seeds = configDoc?.seeds || DEFAULT_PLAYOFF_SEEDS;
    const officialResults: OfficialResults = configDoc?.officialResults || {
      picks: {},
      afcScore: null,
      nfcScore: null,
      sbMVP: "",
    };

    const playersRaw = allDocs.filter(
      (p) => p.name?.trim().toUpperCase() !== "CLAVE-CLAVE"
    );

    const championsCount: Record<string, number> = {};
    const mvpCount: Record<string, number> = {};
    const afcChampCount: Record<string, number> = {};
    const nfcChampCount: Record<string, number> = {};

    const players = playersRaw.map((p) => {
      if (p.champion) {
        championsCount[p.champion] = (championsCount[p.champion] || 0) + 1;
      }
      if (p.sbMVP) {
        mvpCount[p.sbMVP] = (mvpCount[p.sbMVP] || 0) + 1;
      }
      if (p.afcTeamId) {
        afcChampCount[p.afcTeamId] = (afcChampCount[p.afcTeamId] || 0) + 1;
      }
      if (p.nfcTeamId) {
        nfcChampCount[p.nfcTeamId] = (nfcChampCount[p.nfcTeamId] || 0) + 1;
      }

      const score = calculatePlayerScore(
        {
          picks: p.picks,
          afcScore: p.afcScore,
          nfcScore: p.nfcScore,
          sbMVP: p.sbMVP,
        },
        officialResults
      );

      return {
        id: p._id.toString(),
        name: p.name,
        email: p.email,
        phone: p.phone,
        champion: p.champion,
        afcTeamId: p.afcTeamId,
        nfcTeamId: p.nfcTeamId,
        afcScore: p.afcScore,
        nfcScore: p.nfcScore,
        finalScore: p.finalScore,
        sbMVP: p.sbMVP,
        picks: p.picks,
        paid: Boolean(p.paid),
        createdAt: p.createdAt,
        ...score,
      };
    });

    return NextResponse.json({
      success: true,
      dashboard: {
        totalPlayers: players.length,
        paidCount: players.filter((p) => p.paid).length,
        championsCount,
        afcChampCount,
        nfcChampCount,
        mvpCount,
        players,
        seeds,
        officialResults,
      },
    });
  } catch (err: unknown) {
    console.error("POST /api/admin error:", err);
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Error en servidor Admin.",
      },
      { status: 500 }
    );
  }
}
