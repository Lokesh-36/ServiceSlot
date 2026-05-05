import mongoose from "mongoose"
import bcrypt from "bcryptjs"

const { MONGODB_URI } = process.env
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || "serviceslot"

function getArg(name) {
  const prefix = `--${name}=`
  const match = process.argv.find((arg) => arg.startsWith(prefix))
  return match ? match.slice(prefix.length) : ""
}

function required(name, value) {
  if (!value || !value.trim()) {
    throw new Error(`Missing required argument --${name}=...`)
  }
  return value.trim()
}

async function main() {
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is missing. Set it in .env.local before running this script.")
  }

  const email = required("email", getArg("email")).toLowerCase()
  const name = required("name", getArg("name"))
  const password = required("password", getArg("password"))
  const phone = required("phone", getArg("phone"))
  const location = getArg("location") || ""

  await mongoose.connect(MONGODB_URI, {
    dbName: MONGODB_DB_NAME,
  })

  const userSchema = new mongoose.Schema(
    {
      name: String,
      email: { type: String, unique: true },
      passwordHash: String,
      isEmailVerified: Boolean,
      role: String,
      phone: String,
      location: String,
      serviceCategory: String,
      avatar: String,
    },
    { timestamps: true }
  )

  const User = mongoose.models.User || mongoose.model("User", userSchema)

  const existing = await User.findOne({ email })

  if (!existing) {
    const passwordHash = await bcrypt.hash(password, 10)
    await User.create({
      name,
      email,
      passwordHash,
      isEmailVerified: true,
      role: "admin",
      phone,
      location,
    })

    console.log(`Admin created: ${email}`)
  } else {
    let updated = false

    if (existing.role !== "admin") {
      existing.role = "admin"
      updated = true
    }

    if (!existing.isEmailVerified) {
      existing.isEmailVerified = true
      updated = true
    }

    if (password) {
      existing.passwordHash = await bcrypt.hash(password, 10)
      updated = true
    }

    if (updated) {
      await existing.save()
      console.log(`Existing user promoted to admin: ${email}`)
    } else {
      console.log(`User is already an admin: ${email}`)
    }
  }

  await mongoose.disconnect()
}

main().catch(async (error) => {
  console.error(error.message)
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect()
  }
  process.exit(1)
})
