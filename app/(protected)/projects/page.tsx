"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { LoadingPulse, PageHeader, StatusBadge } from "@/components/ui";

type Project = {
  id: string;
  name: string;
  description: string | null;
  role: string;
  memberCount: number;
  taskCount: number;
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  async function load() {
    const res = await fetch("/api/projects");
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    setProjects(data.projects);
  }

  useEffect(() => {
    load()
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function createProject(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        description: form.get("description") || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error);
      return;
    }
    formEl.reset();
    setShowForm(false);
    await load();
  }

  if (loading) return <LoadingPulse text="loading projects..." />;
  if (error) return <p className="text-red-400">💀 {error}</p>;

  return (
    <div className="space-y-6">
      <PageHeader
        title="your projects"
        subtitle="spin up a squad and stack tasks"
        action={
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">
            {showForm ? "nah cancel" : "+ new project"}
          </button>
        }
      />

      {showForm && (
        <form onSubmit={createProject} className="glass space-y-4 p-6">
          <p className="text-sm font-semibold text-fuchsia-300">✨ new project drop</p>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              project name
            </label>
            <input name="name" required className="input-field" placeholder="Hackathon 2026" />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              vibe / description
            </label>
            <textarea
              name="description"
              rows={2}
              className="input-field resize-none"
              placeholder="what's this squad building?"
            />
          </div>
          <button type="submit" className="btn-primary">
            ship it 🚀
          </button>
        </form>
      )}

      {projects.length === 0 ? (
        <div className="glass p-12 text-center">
          <p className="text-4xl">👻</p>
          <p className="mt-4 text-zinc-400">no projects yet — your first one hits different</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {projects.map((p, i) => (
            <Link
              key={p.id}
              href={`/projects/${p.id}`}
              className="glass glass-hover group block p-6"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-xl font-bold text-white group-hover:gradient-text transition">
                  {p.name}
                </h2>
                <StatusBadge status={p.role} />
              </div>
              {p.description && (
                <p className="mt-2 text-sm text-zinc-400 line-clamp-2">{p.description}</p>
              )}
              <p className="mt-4 text-xs font-medium text-zinc-500">
                {p.memberCount} homies · {p.taskCount} tasks
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
