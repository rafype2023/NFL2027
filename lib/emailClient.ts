import emailjs from "@emailjs/browser";
import { BracketPicks } from "./nflEngine";
import { NFL_TEAMS } from "./nflTeams";

export async function sendConfirmationEmail(params: {
  name: string;
  email: string;
  phone: string;
  championName: string;
  finalScore: string;
  sbMVP: string;
  picks: BracketPicks;
}) {
  const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "";
  const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "";
  const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || "";

  if (!serviceId || !templateId || !publicKey) return false;

  const tName = (id?: string) => (id && NFL_TEAMS[id] ? NFL_TEAMS[id].fullName : "TBD");

  const summary = [
    `AFC Wild Card: ${tName(params.picks.AFC_WC_27)}, ${tName(params.picks.AFC_WC_36)}, ${tName(params.picks.AFC_WC_45)}`,
    `AFC Divisional: ${tName(params.picks.AFC_DIV_1)}, ${tName(params.picks.AFC_DIV_2)}`,
    `Campeón AFC: ${tName(params.picks.AFC_CONF)}`,
    `NFC Wild Card: ${tName(params.picks.NFC_WC_27)}, ${tName(params.picks.NFC_WC_36)}, ${tName(params.picks.NFC_WC_45)}`,
    `NFC Divisional: ${tName(params.picks.NFC_DIV_1)}, ${tName(params.picks.NFC_DIV_2)}`,
    `Campeón NFC: ${tName(params.picks.NFC_CONF)}`,
    `CAMPEÓN SUPER BOWL LXI: ${params.championName}`,
    `Marcador Tie-Breaker: ${params.finalScore} | MVP: ${params.sbMVP}`,
  ].join("\n");

  await emailjs.send(
    serviceId,
    templateId,
    {
      to_name: params.name,
      to_email: params.email,
      champion: params.championName,
      finals_mvp: params.sbMVP,
      final_score: params.finalScore,
      bracket_summary: summary,
    },
    publicKey
  );

  return true;
}
