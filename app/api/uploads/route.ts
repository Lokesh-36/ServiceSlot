import { NextResponse } from "next/server"
import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { randomUUID } from "node:crypto"
import { v2 as cloudinary } from "cloudinary"

export const runtime = "nodejs"

const MAX_FILE_SIZE = 5 * 1024 * 1024

const folderMap: Record<string, string> = {
  avatar: "avatars",
  govid: "gov-ids",
  service: "services",
}

const mimeTypeByPurpose: Record<string, string[]> = {
  avatar: ["image/jpeg", "image/png", "image/webp"],
  govid: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
  service: ["image/jpeg", "image/png", "image/webp"],
}

const extensionByMime: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
}

const cloudinaryCloudName = process.env.CLOUDINARY_CLOUD_NAME
const cloudinaryApiKey = process.env.CLOUDINARY_API_KEY
const cloudinaryApiSecret = process.env.CLOUDINARY_API_SECRET

const isCloudinaryConfigured =
  typeof cloudinaryCloudName === "string" &&
  typeof cloudinaryApiKey === "string" &&
  typeof cloudinaryApiSecret === "string" &&
  cloudinaryCloudName.length > 0 &&
  cloudinaryApiKey.length > 0 &&
  cloudinaryApiSecret.length > 0

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: cloudinaryCloudName,
    api_key: cloudinaryApiKey,
    api_secret: cloudinaryApiSecret,
    secure: true,
  })
}

async function uploadToCloudinary(file: File, purpose: string) {
  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)
  const dataUri = `data:${file.type};base64,${buffer.toString("base64")}`

  const uploadResult = await cloudinary.uploader.upload(dataUri, {
    folder: `service-slot/${folderMap[purpose]}`,
    resource_type: file.type === "application/pdf" ? "raw" : "image",
    use_filename: true,
    unique_filename: true,
    overwrite: false,
  })

  return uploadResult.secure_url
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get("file")
    const purpose = String(formData.get("purpose") || "avatar")

    if (!(file instanceof File)) {
      return NextResponse.json({ message: "File is required" }, { status: 400 })
    }

    if (!(purpose in folderMap)) {
      return NextResponse.json({ message: "Invalid upload purpose" }, { status: 400 })
    }

    if (file.size === 0) {
      return NextResponse.json({ message: "File is empty" }, { status: 400 })
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ message: "File must be smaller than 5MB" }, { status: 400 })
    }

    const allowedTypes = mimeTypeByPurpose[purpose]
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ message: "Unsupported file format" }, { status: 400 })
    }

    if (isCloudinaryConfigured) {
      const fileUrl = await uploadToCloudinary(file, purpose)
      return NextResponse.json({ fileUrl })
    }

    const extension = extensionByMime[file.type] || path.extname(file.name || "") || ".bin"
    const fileName = `${Date.now()}-${randomUUID()}${extension}`

    const relativeFolder = path.join("uploads", folderMap[purpose])
    const absoluteFolder = path.join(process.cwd(), "public", relativeFolder)
    await mkdir(absoluteFolder, { recursive: true })

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const absolutePath = path.join(absoluteFolder, fileName)
    await writeFile(absolutePath, buffer)

    return NextResponse.json({
      fileUrl: `/${relativeFolder.replace(/\\/g, "/")}/${fileName}`,
    })
  } catch {
    return NextResponse.json({ message: "Unable to upload file" }, { status: 500 })
  }
}
