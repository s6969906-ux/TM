import Link from "next/link";

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    TODO: "badge bg-zinc-500/30 text-zinc-300",
    IN_PROGRESS: "badge bg-amber-500/25 text-amber-200",
    DONE: "badge bg-emerald-500/25 text-emerald-200",
    ADMIN: "badge bg-fuchsia-500/30 text-fuchsia-200",
    MEMBER: "badge bg-cyan-500/25 text-cyan-200",
  };
  const labels: Record<string, string> = {
    TODO: "📋 to-do",
    IN_PROGRESS: "⚡ in progress",
    DONE: "✅ done",
    ADMIN: "👑 admin",
    MEMBER: "🫶 member",
  };
  return (
    <span className={map[status] ?? "badge bg-white/10 text-zinc-300"}>
      {labels[status] ?? status.replace("_", " ")}
    </span>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-black tracking-tight gradient-text">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-zinc-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function LoadingPulse({ text = "loading the vibes..." }: { text?: string }) {
  return (
    <div className="flex items-center gap-3 text-zinc-400">
      <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-fuchsia-400" />
      <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-cyan-400 [animation-delay:150ms]" />
      <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-pink-400 [animation-delay:300ms]" />
      <span className="text-sm">{text}</span>
    </div>
  );
}

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="mesh-bg flex min-h-screen items-center justify-center px-4 py-12">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -left-20 top-20 h-64 w-64 rounded-full bg-fuchsia-500/20 blur-3xl animate-float" />
        <div className="absolute -right-10 bottom-20 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl animate-float [animation-delay:2s]" />
      </div>
      <div className="glass relative w-full max-w-md p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-400">squad mode</p>
        <h1 className="mt-2 text-3xl font-black gradient-text">{title}</h1>
        <p className="mt-1 text-sm text-zinc-400">{subtitle}</p>
        <div className="mt-8">{children}</div>
        <div className="mt-6 text-center text-sm text-zinc-400">{footer}</div>
      </div>
    </div>
  );
}

export function LinkAccent({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="font-semibold text-fuchsia-400 hover:text-cyan-300 transition">
      {children}
    </Link>
  );
}
