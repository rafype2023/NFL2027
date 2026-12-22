import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import PredictionNFL from "@/models/PredictionNFL";
import PoolConfigNFL from "@/models/PoolConfigNFL";
import { DEFAULT_PLAYOFF_SEEDS, NFL_TEAMS } from "@/lib/nflTeams";
import { resolveBracket } from "@/lib/nflEngine";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      name,
      email,
      phone,
      picks,
      afcScore,
      nfcScore,
      sbMVP,
    } = body;

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return NextResponse.json(
        { success: false, error: "Por favor ingresa tu nombre completo." },
        { status: 400 }
      );
    }
    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Por favor ingresa un correo electrónico válido." },
        { status: 400 }
      );
    }
    if (!phone || typeof phone !== "string" || phone.trim().length < 7) {
      return NextResponse.json(
        { success: false, error: "Por favor ingresa un número de teléfono válido." },
        { status: 400 }
      );
    }
    if (!sbMVP || typeof sbMVP !== "string" || sbMVP.trim().length < 2) {
      return NextResponse.json(
        { success: false, error: "Por favor ingresa el MVP del Super Bowl LXI." },
        { status: 400 }
      );
    }

    const afcNum = Number(afcScore);
    const nfcNum = Number(nfcScore);
    if (
      !Number.isInteger(afcNum) ||
      !Number.isInteger(nfcNum) ||
      afcNum < 0 ||
      nfcNum < 0 ||
      afcNum > 99 ||
      nfcNum > 99 ||
      afcNum === nfcNum
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Ingresa un marcador final válido y sin empate para el Super Bowl.",
        },
        { status: 400 }
      );
    }

    await dbConnect();

    const configDoc = await PoolConfigNFL.findOne({ key: "nfl2027_main" }).lean();
    const seeds = configDoc?.seeds || DEFAULT_PLAYOFF_SEEDS;

    const isMasterSubmission = name.trim().toUpperCase() === "CLAVE-CLAVE";
    if (seeds.isLocked && !isMasterSubmission) {
      return NextResponse.json(
        {
          success: false,
          error: "Las inscripciones para los Playoffs ya están cerradas.",
        },
        { status: 403 }
      );
    }

    // Server-side NFL Re-seeding & Bracket completeness validation!
    const resolved = resolveBracket(picks || {}, seeds);
    if (!resolved.isComplete || !resolved.superBowl.winnerId) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Tu bracket está incompleto o contiene cruces inválidos. Verifica los 13 juegos.",
        },
        { status: 400 }
      );
    }

    const afcTeamId = resolved.superBowl.topTeam!.teamId;
    const nfcTeamId = resolved.superBowl.bottomTeam!.teamId;
    const champion = resolved.superBowl.winnerId;

    if (
      (champion === afcTeamId && afcNum < nfcNum) ||
      (champion === nfcTeamId && nfcNum < afcNum)
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "El marcador del Super Bowl debe favorecer al equipo que elegiste campeón.",
        },
        { status: 400 }
      );
    }

    const afcAbbr = NFL_TEAMS[afcTeamId]?.abbr || afcTeamId;
    const nfcAbbr = NFL_TEAMS[nfcTeamId]?.abbr || nfcTeamId;
    const finalScore = `${afcAbbr} ${afcNum} - ${nfcAbbr} ${nfcNum}`;

    const created = await PredictionNFL.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      picks,
      afcTeamId,
      nfcTeamId,
      afcScore: afcNum,
      nfcScore: nfcNum,
      finalScore,
      sbMVP: sbMVP.trim(),
      champion,
      paid: false,
    });

    return NextResponse.json({
      success: true,
      id: created._id.toString(),
    });
  } catch (err: unknown) {
    console.error("POST /api/predictions error:", err);
    return NextResponse.json(
      {
        success: false,
        error:
          err instanceof Error
            ? err.message
            : "Error al guardar en la base de datos.",
      },
      { status: 500 }
    );
  }
}
