import nodemailer from "nodemailer"

function canSendRealEmail() {
  return (
    !!process.env.SMTP_HOST &&
    !!process.env.SMTP_PORT &&
    !!process.env.SMTP_USER &&
    !!process.env.SMTP_PASS &&
    !!process.env.MAIL_FROM
  )
}

function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })
}

export async function sendSignupOtpEmail(email: string, otp: string) {
  if (!canSendRealEmail()) {
    console.log("Signup OTP email (DEV fallback):", { email, otp })
    return { delivered: false, devOtp: otp }
  }

  const transporter = getTransporter()

  await transporter.sendMail({
    from: process.env.MAIL_FROM,
    to: email,
    subject: "Your ServiceSlot signup OTP",
    text: `Your OTP is ${otp}. It will expire in 10 minutes.`,
    html: `<p>Your OTP is <strong>${otp}</strong>.</p><p>This OTP expires in 10 minutes.</p>`,
  })

  return { delivered: true as const, devOtp: undefined }
}

export async function sendForgotPasswordOtpEmail(email: string, otp: string) {
  if (!canSendRealEmail()) {
    console.log("Forgot password OTP email (DEV fallback):", { email, otp })
    return { delivered: false, devOtp: otp }
  }

  const transporter = getTransporter()

  await transporter.sendMail({
    from: process.env.MAIL_FROM,
    to: email,
    subject: "Your ServiceSlot password reset OTP",
    text: `Your password reset OTP is ${otp}. It will expire in 10 minutes.`,
    html: `<p>Your password reset OTP is <strong>${otp}</strong>.</p><p>This OTP expires in 10 minutes.</p>`,
  })

  return { delivered: true as const, devOtp: undefined }
}
