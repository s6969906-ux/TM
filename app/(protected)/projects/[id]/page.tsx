"use client";

import { useParams, useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { LoadingPulse, StatusBadge } from "@/components/ui";

type Member = {
  id: string;
  role: string;
  user: { id: string; name: string; email: string };
};

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  dueDate: string | null;
  assignee: { id: string; name: string } | null;
};

type Project = {
  id: string;
  name: string;
  description: string | null;
  myRole: string;
  members: Member[];
  tasks: Task[];
};

const statuses = ["TODO", "IN_PROGRESS", "DONE"] as const;

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"tasks" | "team">("tasks");

  const load = useCallback(async () => {
    const res = await fetch(`/api/projects/${id}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    setProject(data.project);
  }, [id]);

  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, [load]);

  const isAdmin = project?.myRole === "ADMIN";

  async function addTask(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const res = await fetch(`/api/projects/${id}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        description: form.get("description") || undefined,
        assigneeId: form.get("assigneeId") || null,
        dueDate: form.get("dueDate")
          ? new Date(form.get("dueDate") as string).toISOString()
          : null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error);
      return;
    }
    formEl.reset();
    await load();
  }

  async function updateTaskStatus(taskId: string, status: string) {
    const res = await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error);
      return;
    }
    await load();
  }

  async function deleteTask(taskId: string) {
    if (!confirm("delete this task? no undo 👀")) return;
    await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
    await load();
  }

  async function addMember(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const res = await fetch(`/api/projects/${id}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        role: form.get("role"),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error);
      return;
    }
    formEl.reset();
    await load();
  }

  async function removeMember(memberId: string) {
    if (!confirm("remove from squad?")) return;
    await fetch(`/api/projects/${id}/members/${memberId}`, { method: "DELETE" });
    await load();
  }

  async function deleteProject() {
    if (!confirm("delete whole project? that's wild 🫣")) return;
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (res.ok) router.push("/projects");
  }

  if (error) return <p className="text-red-400">💀 {error}</p>;
  if (!project) return <LoadingPulse text="loading project..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-fuchsia-400">project</p>
          <h1 className="mt-1 text-3xl font-black gradient-text">{project.name}</h1>
          {project.description && (
            <p className="mt-2 text-zinc-400">{project.description}</p>
          )}
          <div className="mt-3">
            <StatusBadge status={project.myRole} />
          </div>
        </div>
        {isAdmin && (
          <button onClick={deleteProject} className="btn-ghost border-red-500/30 text-red-300">
            🗑️ delete project
          </button>
        )}
      </div>

      <div className="flex gap-2 rounded-full bg-white/5 p-1">
        {(["tasks", "team"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition sm:flex-none ${
              tab === t
                ? "bg-gradient-to-r from-fuchsia-500 to-violet-500 text-white shadow-lg"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            {t === "tasks" ? "📋 tasks" : "🫶 squad"}
          </button>
        ))}
      </div>

      {tab === "tasks" && (
        <div className="space-y-6">
          <form onSubmit={addTask} className="glass space-y-4 p-6">
            <h2 className="font-bold text-white">➕ drop a new task</h2>
            <input
              name="title"
              placeholder="what needs doing?"
              required
              className="input-field sm:col-span-2"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <select name="assigneeId" className="input-field">
                <option value="">who&apos;s on it?</option>
                {project.members.map((m) => (
                  <option key={m.user.id} value={m.user.id}>
                    {m.user.name}
                  </option>
                ))}
              </select>
              <input name="dueDate" type="date" className="input-field" />
            </div>
            <textarea
              name="description"
              placeholder="extra context (optional)"
              rows={2}
              className="input-field resize-none"
            />
            <button type="submit" className="btn-primary">
              add task ✨
            </button>
          </form>

          {project.tasks.length === 0 ? (
            <div className="glass p-10 text-center text-zinc-500">
              <p className="text-3xl">🌱</p>
              <p className="mt-2">no tasks yet — add one above</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {project.tasks.map((task) => (
                <li
                  key={task.id}
                  className="glass flex flex-wrap items-center justify-between gap-3 p-4 transition hover:bg-white/10"
                >
                  <div>
                    <p className="font-semibold text-white">{task.title}</p>
                    <p className="text-xs text-zinc-500">
                      {task.assignee ? `👤 ${task.assignee.name}` : "unassigned"}
                      {task.dueDate &&
                        ` · 📅 ${new Date(task.dueDate).toLocaleDateString()}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={task.status}
                      onChange={(e) => updateTaskStatus(task.id, e.target.value)}
                      className="input-field !mt-0 w-auto py-1.5 text-xs"
                    >
                      {statuses.map((s) => (
                        <option key={s} value={s}>
                          {s === "TODO" ? "📋 to-do" : s === "IN_PROGRESS" ? "⚡ cooking" : "✅ done"}
                        </option>
                      ))}
                    </select>
                    {isAdmin && (
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="text-sm text-red-400 hover:text-red-300"
                      >
                        delete
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === "team" && (
        <div className="space-y-6">
          {isAdmin && (
            <form onSubmit={addMember} className="glass space-y-4 p-6">
              <h2 className="font-bold text-white">🫂 invite to squad</h2>
              <p className="text-xs text-zinc-500">they need an account first</p>
              <div className="flex flex-wrap gap-3">
                <input
                  name="email"
                  type="email"
                  placeholder="homie@email.com"
                  required
                  className="input-field min-w-[200px] flex-1 !mt-0"
                />
                <select name="role" className="input-field w-auto !mt-0">
                  <option value="MEMBER">member</option>
                  <option value="ADMIN">admin</option>
                </select>
                <button type="submit" className="btn-primary">
                  add them
                </button>
              </div>
            </form>
          )}

          <ul className="glass divide-y divide-white/10 overflow-hidden">
            {project.members.map((m) => (
              <li
                key={m.id}
                className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-white/5"
              >
                <div>
                  <p className="font-semibold text-white">{m.user.name}</p>
                  <p className="text-sm text-zinc-500">{m.user.email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={m.role} />
                  {isAdmin && (
                    <button
                      onClick={() => removeMember(m.id)}
                      className="text-sm text-red-400 hover:text-red-300"
                    >
                      kick
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
