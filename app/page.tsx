import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";

export default async function HomePage() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return (
    <div className="mesh-bg relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-violet-600/30 blur-3xl animate-pulse-soft" />
        <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-cyan-500/25 blur-3xl animate-float" />
      </div>
      <div className="relative z-10 max-w-2xl text-center">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-fuchsia-400">
          no cap, best task app
        </p>
        <h1 className="mt-4 text-5xl font-black leading-tight tracking-tight sm:text-6xl">
          <span className="gradient-text">get your squad</span>
          <br />
          <span className="text-white">on the same page</span>
        </h1>
        <p className="mt-6 text-lg text-zinc-400">
          projects, tasks, deadlines — all in one place. lowkey obsessed with staying organized fr.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link href="/signup" className="btn-primary">
            let&apos;s go 🚀
          </Link>
          <Link href="/login" className="btn-ghost">
            already vibing? sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
