"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { Status, STATUS_LABELS } from "@/lib/types";
import { TaskCard } from "@/components/task-card";
import { TaskDialog } from "@/components/task-dialog";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

const COLUMNS: { status: Status; color: string; dot: string }[] = [
  { status: "todo", color: "bg-gray-100 border-gray-200", dot: "bg-gray-400" },
  { status: "in_progress", color: "bg-blue-50 border-blue-200", dot: "bg-blue-500" },
  { status: "done", color: "bg-green-50 border-green-200", dot: "bg-green-500" },
];

export default function BoardPage() {
  const { tasks } = useStore();
  const [addingStatus, setAddingStatus] = useState<Status | null>(null);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">칸반 보드</h1>
        <p className="text-sm text-gray-500 mt-1">일감을 상태별로 관리하세요</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {COLUMNS.map(({ status, color, dot }) => {
          const columnTasks = tasks.filter((t) => t.status === status);
          return (
            <div key={status} className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${dot}`} />
                  <span className="text-sm font-semibold text-gray-700">
                    {STATUS_LABELS[status]}
                  </span>
                  <span className="text-xs text-gray-400 bg-gray-100 rounded-full px-2 py-0.5">
                    {columnTasks.length}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-gray-400 hover:text-gray-700"
                  onClick={() => setAddingStatus(status)}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              <div
                className={`rounded-xl border-2 ${color} p-2 min-h-[200px] flex flex-col gap-2`}
              >
                {columnTasks.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
                {columnTasks.length === 0 && (
                  <div className="flex-1 flex items-center justify-center">
                    <p className="text-xs text-gray-400">일감이 없습니다</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <TaskDialog
        open={!!addingStatus}
        onClose={() => setAddingStatus(null)}
        defaultStatus={addingStatus ?? "todo"}
      />
    </div>
  );
}
