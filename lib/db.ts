import mongoose from "mongoose"

function getMongoUri(): string {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw new Error("MONGODB_URI is not defined in environment variables")
  }

  return uri
}

type GlobalMongooseCache = {
  conn: typeof mongoose | null
  promise: Promise<typeof mongoose> | null
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: GlobalMongooseCache | undefined
}

const cache: GlobalMongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
}

if (!global.mongooseCache) {
  global.mongooseCache = cache
}

export async function connectToDatabase() {
  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn
  }

  if (cache.conn && mongoose.connection.readyState !== 1) {
    cache.conn = null
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(getMongoUri(), {
        dbName: process.env.MONGODB_DB_NAME || "serviceslot",
      })
      .catch((error) => {
        cache.promise = null
        throw error
      })
  }

  cache.conn = await cache.promise
  return cache.conn
}
