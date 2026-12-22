import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseNFL2027: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseNFL2027 || {
  conn: null,
  promise: null,
};

if (!global.mongooseNFL2027) {
  global.mongooseNFL2027 = cached;
}

export default async function dbConnect() {
  if (!MONGODB_URI) {
    throw new Error(
      "Falta configurar la variable MONGODB_URI en .env.local"
    );
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, {
        bufferCommands: false,
      })
      .then((m) => m);
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}
