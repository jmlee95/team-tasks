"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Tables } from "@/lib/database.types";

type Task = Tables<"tasks">;

export default function HomePage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [email, setEmail] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? null);
    });
  }, []);

  function handleLogout() {
    startTransition(async () => {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/login");
    });
  }

  async function load() {
    const res = await fetch("/api/tasks");
    if (res.ok) setTasks(await res.json());
  }

  useEffect(() => { load(); }, []);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    startTransition(async () => {
      await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      setTitle("");
      await load();
    });
  }

  function handleToggle(task: Task) {
    startTransition(async () => {
      await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: task.status === "done" ? "todo" : "done" }),
      });
      await load();
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await fetch(`/api/tasks/${id}`, { method: "DELETE" });
      await load();
    });
  }

  return (
    <div className="max-w-lg mx-auto py-12 px-4">
      <div className="flex items-center justify-end gap-3 mb-6">
        {email && <span className="text-sm text-gray-600">{email}</span>}
        <button
          onClick={handleLogout}
          disabled={isPending}
          className="px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
        >
          로그아웃
        </button>
      </div>
      <h1 className="text-2xl font-bold mb-1">일감</h1>
      <p className="text-sm text-gray-400 mb-6">내가 만들거나 내게 배정된 일감만 표시됩니다.</p>

      <form onSubmit={handleAdd} className="flex gap-2 mb-6">
        <input
          className="flex-1 border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-400"
          placeholder="새 일감 제목"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={isPending}
        />
        <button
          type="submit"
          disabled={isPending || !title.trim()}
          className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg disabled:opacity-50 hover:bg-indigo-700 transition-colors"
        >
          추가
        </button>
      </form>

      <ul className="space-y-2">
        {tasks.map((task) => (
          <li
            key={task.id}
            className="flex items-center gap-3 bg-white border rounded-lg px-4 py-3"
          >
            <input
              type="checkbox"
              checked={task.status === "done"}
              onChange={() => handleToggle(task)}
              disabled={isPending}
              className="w-4 h-4 accent-indigo-600 cursor-pointer"
            />
            <span
              className={`flex-1 text-sm ${
                task.status === "done" ? "line-through text-gray-400" : "text-gray-800"
              }`}
            >
              {task.title}
            </span>
            <button
              onClick={() => handleDelete(task.id)}
              disabled={isPending}
              className="text-gray-300 hover:text-red-500 transition-colors text-xs disabled:opacity-50"
              aria-label="삭제"
            >
              ✕
            </button>
          </li>
        ))}
        {tasks.length === 0 && (
          <li className="text-center text-sm text-gray-400 py-8">일감이 없습니다</li>
        )}
      </ul>
    </div>
  );
}
