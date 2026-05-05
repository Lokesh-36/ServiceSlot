export async function uploadLocalFile(file: File, purpose: "avatar" | "govid" | "service") {
  const formData = new FormData()
  formData.append("file", file)
  formData.append("purpose", purpose)

  const response = await fetch("/api/uploads", {
    method: "POST",
    body: formData,
  })

  const payload = (await response.json()) as { message?: string; fileUrl?: string }

  if (!response.ok || !payload.fileUrl) {
    throw new Error(payload.message || "Unable to upload file")
  }

  return payload.fileUrl
}
