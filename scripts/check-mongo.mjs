import mongoose from "mongoose"

const uri = process.env.MONGODB_URI
const dbName = process.env.MONGODB_DB_NAME || "serviceslot"

if (!uri) {
  console.error("MONGODB_URI is missing")
  process.exit(1)
}

try {
  await mongoose.connect(uri, {
    dbName,
    serverSelectionTimeoutMS: 10000,
  })
  console.log("CONNECTED")
} catch (error) {
  const message = error instanceof Error ? error.message : String(error)
  console.error("CONNECT_ERROR:", message)
  process.exitCode = 1
} finally {
  await mongoose.disconnect().catch(() => undefined)
}
