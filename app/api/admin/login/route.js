import { cookies } from "next/headers";
import { checkPassword, createToken } from "@/lib/auth";

export async function POST(req) {
  const { password } = await req.json();
  if (!checkPassword(password)) {
    await new Promise((r) => setTimeout(r, 1000)); // slows guessing
    return Response.json({ error: "Wrong password" }, { status: 401 });
  }
  (await cookies()).set("admin", createToken(), {
    httpOnly: true, sameSite: "strict", path: "/", maxAge: 8 * 3600,
    secure: process.env.NODE_ENV === "production",
  });
  return Response.json({ ok: true });
}

export async function DELETE() {
  (await cookies()).delete("admin");
  return Response.json({ ok: true });
}
