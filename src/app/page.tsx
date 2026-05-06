"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { PRIORITY_COLORS, PRIORITY_LABELS, STATUS_LABELS } from "@/lib/types";
import { TaskDialog } from "@/components/task-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, AlertCircle, Clock, CheckCircle2, ListTodo } from "lucide-react";
import { format, isPast, parseISO, isToday, isTomorrow } from "date-fns";
import { ko } from "date-fns/locale";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const { tasks, members } = useStore();
  const [addOpen, setAddOpen] = useState(false);

  const stats = useMemo(() => ({
    total: tasks.length,
    todo: tasks.filter((t) => t.status === "todo").length,
    inProgress: tasks.filter((t) => t.status === "in_progress").length,
    done: tasks.filter((t) => t.status === "done").length,
    overdue: tasks.filter(
      (t) => t.dueDate && t.status !== "done" && isPast(parseISO(t.dueDate))
    ).length,
  }), [tasks]);

  const urgentTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.status !== "done" && (t.priority === "urgent" || t.priority === "high"))
        .slice(0, 5),
    [tasks]
  );

  const dueSoonTasks = useMemo(
    () =>
      tasks
        .filter(
          (t) =>
            t.dueDate &&
            t.status !== "done" &&
            (isToday(parseISO(t.dueDate)) ||
              isTomorrow(parseISO(t.dueDate)) ||
              isPast(parseISO(t.dueDate)))
        )
        .sort((a, b) => a.dueDate!.localeCompare(b.dueDate!))
        .slice(0, 5),
    [tasks]
  );

  const memberWorkload = useMemo(
    () =>
      members
        .map((m) => ({
          ...m,
          active: tasks.filter(
            (t) => t.assigneeId === m.id && t.status !== "done"
          ).length,
        }))
        .sort((a, b) => b.active - a.active),
    [members, tasks]
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">대시보드</h1>
          <p className="text-sm text-gray-500 mt-1">
            {format(new Date(), "yyyy년 M월 d일 EEEE", { locale: ko })}
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          새 일감
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          { label: "전체 일감", value: stats.total, icon: ListTodo, color: "text-gray-700 bg-gray-50 border-gray-200" },
          { label: "진행 중", value: stats.inProgress, icon: Clock, color: "text-blue-700 bg-blue-50 border-blue-200" },
          { label: "완료", value: stats.done, icon: CheckCircle2, color: "text-green-700 bg-green-50 border-green-200" },
          { label: "기한 초과", value: stats.overdue, icon: AlertCircle, color: "text-red-700 bg-red-50 border-red-200" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className={cn("rounded-xl border p-4 flex items-center gap-3", color)}>
            <Icon className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-xs opacity-70">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Urgent tasks */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">우선 처리 일감</h2>
          {urgentTasks.length === 0 ? (
            <p className="text-sm text-gray-400 py-6 text-center">우선 처리할 일감이 없습니다 🎉</p>
          ) : (
            <div className="space-y-2">
              {urgentTasks.map((task) => {
                const assignee = members.find((m) => m.id === task.assigneeId);
                return (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Badge
                      className={cn(
                        "text-xs font-medium px-1.5 py-0.5 rounded shrink-0",
                        PRIORITY_COLORS[task.priority]
                      )}
                    >
                      {PRIORITY_LABELS[task.priority]}
                    </Badge>
                    <span className="text-sm text-gray-800 flex-1 truncate">{task.title}</span>
                    <span className="text-xs text-gray-400 shrink-0">{STATUS_LABELS[task.status]}</span>
                    {assignee && (
                      <span
                        className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                        style={{ backgroundColor: assignee.color }}
                        title={assignee.name}
                      >
                        {assignee.name[0]}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Due soon + Workload */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h2 className="text-sm font-semibold text-gray-700 mb-3">마감 임박</h2>
            {dueSoonTasks.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">마감 임박 일감 없음</p>
            ) : (
              <div className="space-y-2">
                {dueSoonTasks.map((task) => {
                  const isOverdue = isPast(parseISO(task.dueDate!));
                  const dueLabel = isOverdue
                    ? "기한 초과"
                    : isToday(parseISO(task.dueDate!))
                    ? "오늘"
                    : "내일";
                  return (
                    <div key={task.id} className="flex items-center gap-2">
                      <span
                        className={cn(
                          "text-xs font-medium px-1.5 py-0.5 rounded shrink-0",
                          isOverdue
                            ? "bg-red-100 text-red-700"
                            : "bg-orange-100 text-orange-700"
                        )}
                      >
                        {dueLabel}
                      </span>
                      <span className="text-xs text-gray-700 truncate">{task.title}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h2 className="text-sm font-semibold text-gray-700 mb-3">팀원 현황</h2>
            <div className="space-y-2">
              {memberWorkload.map((m) => (
                <div key={m.id} className="flex items-center gap-2">
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                    style={{ backgroundColor: m.color }}
                  >
                    {m.name[0]}
                  </span>
                  <span className="text-xs text-gray-700 flex-1">{m.name}</span>
                  <span className="text-xs text-gray-400">{m.active}개 진행</span>
                </div>
              ))}
              {members.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-2">팀원 없음</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <TaskDialog open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  );
}
