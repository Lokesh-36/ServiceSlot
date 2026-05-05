import mongoose from "mongoose"

const { MONGODB_URI } = process.env
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || "serviceslot"

function getArg(name) {
  const prefix = `--${name}=`
  const match = process.argv.find((arg) => arg.startsWith(prefix))
  return match ? match.slice(prefix.length) : ""
}

async function main() {
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is missing. Set it in .env.local before running this script.")
  }

  const email = getArg("email").trim().toLowerCase()
  if (!email) {
    throw new Error("Missing required argument --email=...")
  }

  await mongoose.connect(MONGODB_URI, { dbName: MONGODB_DB_NAME })

  const userSchema = new mongoose.Schema({}, { strict: false })
  const User = mongoose.models.User || mongoose.model("User", userSchema, "users")

  const targetUser = await User.findOne({ email })
  if (!targetUser) {
    throw new Error(`User not found: ${email}`)
  }

  await User.updateMany({}, { $set: { isSuperAdmin: false } })

  await User.updateOne(
    { email },
    {
      $set: {
        isSuperAdmin: true,
        role: "admin",
        isEmailVerified: true,
      },
    }
  )

  const superAdmins = await User.find({ isSuperAdmin: true })
    .select("name email role isSuperAdmin")
    .lean()

  console.log(JSON.stringify({
    message: `Super admin updated: ${email}`,
    dbName: MONGODB_DB_NAME,
    superAdmins,
  }, null, 2))

  await mongoose.disconnect()
}

main().catch(async (error) => {
  console.error(error.message)
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect()
  }
  process.exit(1)
})
