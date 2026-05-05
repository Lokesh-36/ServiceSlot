import crypto from "crypto"

const OTP_TTL_MINUTES = 10

export function createOtp() {
  const otp = String(Math.floor(100000 + Math.random() * 900000))
  const otpHash = crypto.createHash("sha256").update(otp).digest("hex")
  const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000)

  return { otp, otpHash, expiresAt }
}

export function hashOtp(otp: string) {
  return crypto.createHash("sha256").update(otp).digest("hex")
}
