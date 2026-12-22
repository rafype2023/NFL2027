import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import PoolConfigNFL from "@/models/PoolConfigNFL";
import { DEFAULT_PLAYOFF_SEEDS } from "@/lib/nflTeams";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await dbConnect();
    const doc = await PoolConfigNFL.findOne({ key: "nfl2027_main" }).lean();
    return NextResponse.json({
      success: true,
      seeds: doc?.seeds || DEFAULT_PLAYOFF_SEEDS,
      officialResults: doc?.officialResults || {
        picks: {},
        afcScore: null,
        nfcScore: null,
        sbMVP: "",
      },
    });
  } catch (err: unknown) {
    console.error("Config GET fallback:", err);
    return NextResponse.json({
      success: true,
      seeds: DEFAULT_PLAYOFF_SEEDS,
      officialResults: { picks: {}, afcScore: null, nfcScore: null, sbMVP: "" },
      warning: "Usando configuración local por defecto.",
    });
  }
}
