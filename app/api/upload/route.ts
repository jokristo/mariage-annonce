import { NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { supabaseServer } from "@/lib/supabase/server";

const ALLOWED = /^(image\/(jpeg|png|webp|gif|avif)|audio\/(mpeg|mp4|aac|ogg|wav)|video\/mp4)$/;

export async function POST(req: Request) {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_URL } = process.env;
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET || !R2_PUBLIC_URL) {
    return NextResponse.json({ error: "Le stockage Cloudflare R2 n'est pas encore configuré." }, { status: 503 });
  }

  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non connecté" }, { status: 401 });

  const { weddingId, filename, contentType } = await req.json().catch(() => ({}));
  if (!weddingId || !contentType || !ALLOWED.test(contentType)) {
    return NextResponse.json({ error: "Type de fichier non autorisé" }, { status: 400 });
  }
  const { data: allowed } = await sb.rpc("can_manage", { wid: weddingId });
  if (!allowed) return NextResponse.json({ error: "Accès refusé" }, { status: 403 });

  const ext = (String(filename || "").split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5);
  const key = `weddings/${weddingId}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${contentType === "image/jpeg" ? "jpg" : ext}`;

  const s3 = new S3Client({
    region: "auto",
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
  });
  const uploadUrl = await getSignedUrl(s3, new PutObjectCommand({ Bucket: R2_BUCKET, Key: key, ContentType: contentType }), { expiresIn: 600 });
  return NextResponse.json({ uploadUrl, publicUrl: `${R2_PUBLIC_URL.replace(/\/$/, "")}/${key}` });
}
