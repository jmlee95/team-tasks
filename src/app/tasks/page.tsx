"use client";

import { useState, useMemo } from "react";
import { useStore } from "@/lib/store";
import {
  Task,
  Priority,
  Status,
  PRIORITY_LABELS,
  PRIORITY_COLORS,
  STATUS_LABELS,
} from "@/lib/types";
import { TaskDialog } from "@/components/task-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  CalendarDays,
} from "lucide-react";
import { format, isPast, parseISO } from "date-fns";
import { ko } from "date-fns/locale";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function TasksPage() {
  const { tasks, members, deleteTask, moveTask } = useStore();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<Status | "all">("all");
  const [filterPriority, setFilterPriority] = useState<Priority | "all">("all");
  const [filterAssignee, setFilterAssignee] = useState<string>("all");
  const [addOpen, setAddOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterStatus !== "all" && t.status !== filterStatus) return false;
      if (filterPriority !== "all" && t.priority !== filterPriority) return false;
      if (filterAssignee !== "all") {
        if (filterAssignee === "none" && t.assigneeId !== null) return false;
        if (filterAssignee !== "none" && t.assigneeId !== filterAssignee) return false;
      }
      return true;
    });
  }, [tasks, search, filterStatus, filterPriority, filterAssignee]);

  function handleDelete(id: string) {
    deleteTask(id);
    toast.success("일감이 삭제되었습니다.");
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">일감 목록</h1>
          <p className="text-sm text-gray-500 mt-1">전체 {tasks.length}개 · 표시 {filtered.length}개</p>
        </div>
        <Button onClick={() => setAddOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          새 일감
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="제목 검색..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>

        <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v as Status | "all")}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="상태" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">모든 상태</SelectItem>
            <SelectItem value="todo">할 일</SelectItem>
            <SelectItem value="in_progress">진행 중</SelectItem>
            <SelectItem value="done">완료</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterPriority} onValueChange={(v) => setFilterPriority(v as Priority | "all")}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="우선순위" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">모든 우선순위</SelectItem>
            <SelectItem value="urgent">긴급</SelectItem>
            <SelectItem value="high">높음</SelectItem>
            <SelectItem value="medium">보통</SelectItem>
            <SelectItem value="low">낮음</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterAssignee} onValueChange={(v) => setFilterAssignee(v ?? "all")}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="담당자" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">모든 담당자</SelectItem>
            <SelectItem value="none">미지정</SelectItem>
            {members.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-4 py-3 font-medium text-gray-600 w-1/3">제목</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">상태</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">우선순위</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">담당자</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">마감일</th>
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-12 text-gray-400">
                  일감이 없습니다
                </td>
              </tr>
            ) : (
              filtered.map((task) => {
                const assignee = members.find((m) => m.id === task.assigneeId);
                const isOverdue =
                  task.dueDate &&
                  task.status !== "done" &&
                  isPast(parseISO(task.dueDate));

                return (
                  <tr
                    key={task.id}
                    className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-gray-900">{task.title}</p>
                        {task.description && (
                          <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">
                            {task.description}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={task.status} />
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        className={cn(
                          "text-xs font-medium px-1.5 py-0.5 rounded",
                          PRIORITY_COLORS[task.priority]
                        )}
                      >
                        {PRIORITY_LABELS[task.priority]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {assignee ? (
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                            style={{ backgroundColor: assignee.color }}
                          >
                            {assignee.name[0]}
                          </span>
                          <span className="text-gray-700">{assignee.name}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-xs">미지정</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {task.dueDate ? (
                        <span
                          className={cn(
                            "flex items-center gap-1 text-xs",
                            isOverdue ? "text-red-600 font-medium" : "text-gray-500"
                          )}
                        >
                          <CalendarDays className="w-3.5 h-3.5" />
                          {format(parseISO(task.dueDate), "yyyy.M.d", { locale: ko })}
                        </span>
                      ) : (
                        <span className="text-gray-300 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          className="h-7 w-7 flex items-center justify-center rounded hover:bg-accent"
                          aria-label="메뉴 열기"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setEditTask(task)}>
                            <Pencil className="w-3.5 h-3.5 mr-2" />
                            수정
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {task.status !== "todo" && (
                            <DropdownMenuItem onClick={() => moveTask(task.id, "todo")}>
                              할 일로 이동
                            </DropdownMenuItem>
                          )}
                          {task.status !== "in_progress" && (
                            <DropdownMenuItem onClick={() => moveTask(task.id, "in_progress")}>
                              진행 중으로 이동
                            </DropdownMenuItem>
                          )}
                          {task.status !== "done" && (
                            <DropdownMenuItem onClick={() => moveTask(task.id, "done")}>
                              완료로 이동
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-red-600 focus:text-red-600"
                            onClick={() => handleDelete(task.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-2" />
                            삭제
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <TaskDialog open={addOpen} onClose={() => setAddOpen(false)} />
      <TaskDialog
        open={!!editTask}
        onClose={() => setEditTask(null)}
        task={editTask}
      />
    </div>
  );
}

function StatusBadge({ status }: { status: Status }) {
  const config = {
    todo: "bg-gray-100 text-gray-600",
    in_progress: "bg-blue-100 text-blue-700",
    done: "bg-green-100 text-green-700",
  };
  return (
    <Badge className={cn("text-xs font-medium px-1.5 py-0.5 rounded", config[status])}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}
