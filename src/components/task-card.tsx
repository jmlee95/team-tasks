"use client";

import { useState } from "react";
import { Task, PRIORITY_LABELS, PRIORITY_COLORS, STATUS_LABELS } from "@/lib/types";
import { useStore } from "@/lib/store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TaskDialog } from "@/components/task-dialog";
import { MoreHorizontal, Pencil, Trash2, CalendarDays, User } from "lucide-react";
import { format, isPast, parseISO } from "date-fns";
import { ko } from "date-fns/locale";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
}

export function TaskCard({ task }: TaskCardProps) {
  const { members, deleteTask, moveTask } = useStore();
  const [editOpen, setEditOpen] = useState(false);
  const assignee = members.find((m) => m.id === task.assigneeId);

  const isOverdue =
    task.dueDate && task.status !== "done" && isPast(parseISO(task.dueDate));

  function handleDelete() {
    deleteTask(task.id);
    toast.success("일감이 삭제되었습니다.");
  }

  return (
    <>
      <div className="bg-white rounded-lg border border-gray-200 p-3.5 shadow-sm hover:shadow-md transition-shadow group">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-medium text-gray-900 leading-snug flex-1">{task.title}</p>
          <DropdownMenu>
            <DropdownMenuTrigger
              className="h-6 w-6 flex items-center justify-center rounded opacity-0 group-hover:opacity-100 transition-opacity shrink-0 -mr-1 -mt-0.5 hover:bg-accent"
              aria-label="메뉴 열기"
            >
              <MoreHorizontal className="w-3.5 h-3.5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setEditOpen(true)}>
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
                onClick={handleDelete}
              >
                <Trash2 className="w-3.5 h-3.5 mr-2" />
                삭제
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {task.description && (
          <p className="text-xs text-gray-500 mt-1.5 line-clamp-2">{task.description}</p>
        )}

        <div className="flex items-center gap-2 mt-3 flex-wrap">
          <Badge className={cn("text-xs font-medium px-1.5 py-0.5 rounded", PRIORITY_COLORS[task.priority])}>
            {PRIORITY_LABELS[task.priority]}
          </Badge>

          {task.dueDate && (
            <span
              className={cn(
                "flex items-center gap-1 text-xs",
                isOverdue ? "text-red-600 font-medium" : "text-gray-400"
              )}
            >
              <CalendarDays className="w-3 h-3" />
              {format(parseISO(task.dueDate), "M/d", { locale: ko })}
            </span>
          )}

          {assignee && (
            <span className="flex items-center gap-1 text-xs text-gray-500 ml-auto">
              <span
                className="w-4 h-4 rounded-full flex items-center justify-center text-white text-[9px] font-bold shrink-0"
                style={{ backgroundColor: assignee.color }}
              >
                {assignee.name[0]}
              </span>
              {assignee.name}
            </span>
          )}
        </div>
      </div>

      <TaskDialog open={editOpen} onClose={() => setEditOpen(false)} task={task} />
    </>
  );
}
