import crypto from "crypto";
import { isAdmin } from "@/lib/auth";

export async function POST(req) {
  if (!(await isAdmin())) return Response.json({ error: "Log in again" }, { status: 401 });
  const file = (await req.formData()).get("file");
  if (!file?.type?.startsWith("image/") || file.size > 4 * 1024 * 1024)
    return Response.json({ error: "Choose an image under 4 MB" }, { status: 400 });

  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
  const timestamp = Math.floor(Date.now() / 1000);
  const body = new FormData();
  body.set("file", file);
  body.set("api_key", key);
  body.set("timestamp", timestamp);
  body.set("signature", crypto.createHash("sha1").update(`timestamp=${timestamp}${secret}`).digest("hex"));

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body });
  const json = await res.json();
  return res.ok
    ? Response.json({ url: json.secure_url })
    : Response.json({ error: json.error?.message || "Upload failed" }, { status: 502 });
}
