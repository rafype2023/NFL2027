import mongoose, { Document, Model, Schema } from "mongoose";
import { DEFAULT_PLAYOFF_SEEDS, PlayoffSeeds } from "@/lib/nflTeams";
import { OfficialResults } from "@/lib/nflEngine";

export interface IPoolConfigNFL extends Document {
  key: string;
  seeds: PlayoffSeeds;
  officialResults: OfficialResults;
  updatedAt: Date;
}

const PoolConfigNFLSchema = new Schema<IPoolConfigNFL>(
  {
    key: { type: String, required: true, unique: true, default: "nfl2027_main" },
    seeds: { type: Schema.Types.Mixed, default: () => DEFAULT_PLAYOFF_SEEDS },
    officialResults: {
      type: Schema.Types.Mixed,
      default: () => ({
        picks: {},
        afcScore: null,
        nfcScore: null,
        sbMVP: "",
      }),
    },
    updatedAt: { type: Date, default: Date.now },
  },
  { collection: "nfl2027_config" }
);

const PoolConfigNFL: Model<IPoolConfigNFL> =
  mongoose.models.PoolConfigNFL ||
  mongoose.model<IPoolConfigNFL>(
    "PoolConfigNFL",
    PoolConfigNFLSchema,
    "nfl2027_config"
  );

export default PoolConfigNFL;
