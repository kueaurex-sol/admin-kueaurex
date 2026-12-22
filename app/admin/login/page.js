"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  const [error, setError] = useState("");

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("error");
    if (code) setError(code === "AccessDenied" ? "That Google account doesn’t have admin access." : "Sign-in failed. Try again.");
  }, []);

  return (
    <main className="min-h-screen flex justify-center items-center p-6 bg-(--void,#0d0814) text-(--ivory,#f4eefc)">
      <div className="grid md:grid-cols-2 w-full max-w-4xl items-center gap-12 md:p-12">
        <img src="/logo.png" alt="KUEAUREX Solutions" className="w-full max-w-xs mx-auto" />
        <div className="text-center">
          <h1 className="font-bold text-3xl">Admin Login</h1>
          <p className="opacity-60">Sign in with your Google account</p>
          {error && <p role="alert" className="mt-3 text-red-400">{error}</p>}
          <button
            onClick={() => signIn("google", { callbackUrl: "/admin" })}
            className="mt-5 w-full p-3 rounded font-bold cursor-pointer bg-(--violet,#7c3aed) text-white"
          >
            Continue with Google
          </button>
        </div>
      </div>
    </main>
  );
}