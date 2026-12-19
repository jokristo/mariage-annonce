"use client";

/** Réduit les grandes photos (connexion mobile) avant l'envoi. */
async function shrink(file: File, max = 2000): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.size < 900_000) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

export async function uploadFile(file: File, weddingId: string): Promise<string> {
  const body = await shrink(file);
  const contentType = body === file ? file.type || "application/octet-stream" : "image/jpeg";
  const res = await fetch("/api/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ weddingId, filename: file.name, contentType }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Échec de la préparation de l'envoi");
  const put = await fetch(json.uploadUrl, { method: "PUT", headers: { "Content-Type": contentType }, body });
  if (!put.ok) throw new Error("Échec de l'envoi vers le stockage (vérifiez la configuration CORS du bucket)");
  return json.publicUrl as string;
}
