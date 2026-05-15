"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { AuthShell, LinkAccent } from "@/components/ui";

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Signup failed");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signup failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="join the squad"
      subtitle="free account, zero cringe (we promise)"
      footer={
        <>
          got an account? <LinkAccent href="/login">sign in</LinkAccent>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">
            😬 {error}
          </p>
        )}
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            what should we call you
          </label>
          <input name="name" required className="input-field" placeholder="Alex" />
        </div>
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            email
          </label>
          <input name="email" type="email" required className="input-field" placeholder="you@school.edu" />
        </div>
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            password (6+ chars)
          </label>
          <input
            name="password"
            type="password"
            required
            minLength={6}
            className="input-field"
            placeholder="make it secure fr"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? "cooking..." : "create account 🎉"}
        </button>
      </form>
    </AuthShell>
  );
}
