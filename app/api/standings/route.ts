import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import PredictionNFL from "@/models/PredictionNFL";
import PoolConfigNFL from "@/models/PoolConfigNFL";
import { DEFAULT_PLAYOFF_SEEDS } from "@/lib/nflTeams";
import { calculatePlayerScore, OfficialResults } from "@/lib/nflEngine";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await dbConnect();

    const [predictions, configDoc] = await Promise.all([
      PredictionNFL.find({}).sort({ createdAt: 1 }).lean(),
      PoolConfigNFL.findOne({ key: "nfl2027_main" }).lean(),
    ]);

    const seeds = configDoc?.seeds || DEFAULT_PLAYOFF_SEEDS;

    // Support BOTH Admin visual officialResults AND legacy "CLAVE-CLAVE" master entry
    let official: OfficialResults | null = configDoc?.officialResults || null;
    const masterEntry = predictions.find(
      (p) => p.name?.trim().toUpperCase() === "CLAVE-CLAVE"
    );

    const hasOfficialConfigPicks =
      official && official.picks && Object.keys(official.picks).length > 0;

    if (!hasOfficialConfigPicks && masterEntry) {
      official = {
        picks: masterEntry.picks,
        afcScore: masterEntry.afcScore,
        nfcScore: masterEntry.nfcScore,
        sbMVP: masterEntry.sbMVP,
      };
    }

    const officialGamesPlayed = official?.picks
      ? Object.values(official.picks).filter(Boolean).length
      : 0;

    const players = predictions
      .filter((p) => p.name?.trim().toUpperCase() !== "CLAVE-CLAVE")
      .map((p) => {
        const breakdown = calculatePlayerScore(
          {
            picks: p.picks,
            afcScore: p.afcScore,
            nfcScore: p.nfcScore,
            sbMVP: p.sbMVP,
          },
          official
        );

        return {
          id: p._id.toString(),
          name: p.name,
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
          ...breakdown,
        };
      });

    // Sort by Total Points DESC -> Tie-Breaker #1 (Score Diff ASC) -> Tie-Breaker #2 (MVP Match) -> Earlier Timestamp
    players.sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) {
        return b.totalPoints - a.totalPoints;
      }
      if (a.tieBreakerDiff !== null && b.tieBreakerDiff !== null) {
        if (a.tieBreakerDiff !== b.tieBreakerDiff) {
          return a.tieBreakerDiff - b.tieBreakerDiff;
        }
      }
      if (a.mvpMatch !== b.mvpMatch) {
        return a.mvpMatch ? -1 : 1;
      }
      return (
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    });

    const standings = players.map((player, idx) => ({
      ...player,
      rank: idx + 1,
    }));

    return NextResponse.json({
      success: true,
      standings,
      seeds,
      officialResults: official,
      officialGamesPlayed,
    });
  } catch (err: unknown) {
    console.error("GET /api/standings error:", err);
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Error cargando posiciones.",
      },
      { status: 500 }
    );
  }
}
