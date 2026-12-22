import mongoose, { Document, Model, Schema } from "mongoose";
import { BracketPicks } from "@/lib/nflEngine";

export interface IPredictionNFL extends Document {
  name: string;
  email: string;
  phone: string;
  picks: BracketPicks;
  afcTeamId: string;
  nfcTeamId: string;
  afcScore: number;
  nfcScore: number;
  finalScore: string;
  sbMVP: string;
  champion: string;
  paid: boolean;
  createdAt: Date;
}

const PredictionNFLSchema = new Schema<IPredictionNFL>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    picks: { type: Schema.Types.Mixed, required: true },
    afcTeamId: { type: String, required: true },
    nfcTeamId: { type: String, required: true },
    afcScore: { type: Number, required: true },
    nfcScore: { type: Number, required: true },
    finalScore: { type: String, required: true },
    sbMVP: { type: String, required: true, trim: true },
    champion: { type: String, required: true },
    paid: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: "nfl2027_predictions" }
);

const PredictionNFL: Model<IPredictionNFL> =
  mongoose.models.PredictionNFL ||
  mongoose.model<IPredictionNFL>(
    "PredictionNFL",
    PredictionNFLSchema,
    "nfl2027_predictions"
  );

export default PredictionNFL;
