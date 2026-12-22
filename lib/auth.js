import { getServerSession } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

const allowed = (email) =>
  Boolean(email) && (process.env.ADMIN_EMAILS || "").toLowerCase()
    .split(",").map((e) => e.trim()).includes(email.toLowerCase());

export const authOptions = {
  providers: [GoogleProvider({
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  })],
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt", maxAge: 8 * 3600 },
  pages: { signIn: "/admin/login", error: "/admin/login" },
  callbacks: {
    signIn: ({ profile }) => Boolean(profile?.email_verified) && allowed(profile.email),
  },
};

// Checked on every request, so removing an email from ADMIN_EMAILS revokes access
export async function isAdmin() {
  const session = await getServerSession(authOptions);
  return allowed(session?.user?.email);
}