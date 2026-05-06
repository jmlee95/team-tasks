"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { STATUS_LABELS, PRIORITY_LABELS, PRIORITY_COLORS } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Plus, Pencil, Trash2, CheckSquare } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function MembersPage() {
  const { members, tasks, addMember, updateMember, deleteMember } = useStore();
  const [addOpen, setAddOpen] = useState(false);
  const [editMember, setEditMember] = useState<{ id: string; name: string } | null>(null);
  const [name, setName] = useState("");

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    addMember(name.trim());
    toast.success(`${name.trim()} 팀원이 추가되었습니다.`);
    setName("");
    setAddOpen(false);
  }

  function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editMember || !name.trim()) return;
    updateMember(editMember.id, name.trim());
    toast.success("팀원 정보가 수정되었습니다.");
    setName("");
    setEditMember(null);
  }

  function handleDelete(id: string, memberName: string) {
    deleteMember(id);
    toast.success(`${memberName} 팀원이 삭제되었습니다. 해당 일감의 담당자가 초기화됩니다.`);
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">팀원 관리</h1>
          <p className="text-sm text-gray-500 mt-1">총 {members.length}명</p>
        </div>
        <Button onClick={() => { setName(""); setAddOpen(true); }} className="gap-2">
          <Plus className="w-4 h-4" />
          팀원 추가
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {members.map((member) => {
          const memberTasks = tasks.filter((t) => t.assigneeId === member.id);
          const todo = memberTasks.filter((t) => t.status === "todo").length;
          const inProgress = memberTasks.filter((t) => t.status === "in_progress").length;
          const done = memberTasks.filter((t) => t.status === "done").length;

          return (
            <div
              key={member.id}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-base shrink-0"
                    style={{ backgroundColor: member.color }}
                  >
                    {member.name[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{member.name}</p>
                    <p className="text-xs text-gray-400">{memberTasks.length}개 일감</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-gray-400 hover:text-gray-700"
                    onClick={() => {
                      setName(member.name);
                      setEditMember({ id: member.id, name: member.name });
                    }}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-gray-400 hover:text-red-600"
                    onClick={() => handleDelete(member.id, member.name)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-4">
                {[
                  { label: "할 일", count: todo, color: "text-gray-700 bg-gray-50" },
                  { label: "진행 중", count: inProgress, color: "text-blue-700 bg-blue-50" },
                  { label: "완료", count: done, color: "text-green-700 bg-green-50" },
                ].map(({ label, count, color }) => (
                  <div key={label} className={cn("rounded-lg p-2 text-center", color)}>
                    <p className="text-lg font-bold">{count}</p>
                    <p className="text-xs">{label}</p>
                  </div>
                ))}
              </div>

              {memberTasks.length > 0 && (
                <div className="space-y-1.5">
                  {memberTasks.slice(0, 3).map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center gap-2 text-xs text-gray-600 bg-gray-50 rounded px-2.5 py-1.5"
                    >
                      <CheckSquare className="w-3 h-3 shrink-0 text-gray-400" />
                      <span className="truncate flex-1">{task.title}</span>
                      <Badge
                        className={cn(
                          "text-[10px] font-medium px-1 py-0 rounded shrink-0",
                          PRIORITY_COLORS[task.priority]
                        )}
                      >
                        {PRIORITY_LABELS[task.priority]}
                      </Badge>
                    </div>
                  ))}
                  {memberTasks.length > 3 && (
                    <p className="text-xs text-gray-400 text-center pt-1">
                      +{memberTasks.length - 3}개 더
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {members.length === 0 && (
          <div className="col-span-full text-center py-16 text-gray-400">
            <p>팀원이 없습니다. 팀원을 추가해보세요.</p>
          </div>
        )}
      </div>

      {/* Add Dialog */}
      <Dialog open={addOpen} onOpenChange={(v) => !v && setAddOpen(false)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>팀원 추가</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="memberName">이름 *</Label>
              <Input
                id="memberName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="팀원 이름"
                required
                autoFocus
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
                취소
              </Button>
              <Button type="submit">추가</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editMember} onOpenChange={(v) => !v && setEditMember(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>팀원 수정</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEdit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="editMemberName">이름 *</Label>
              <Input
                id="editMemberName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="팀원 이름"
                required
                autoFocus
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditMember(null)}>
                취소
              </Button>
              <Button type="submit">저장</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
