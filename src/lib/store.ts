"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Task, Member, Status, MEMBER_COLORS } from "./types";
import { nanoid } from "nanoid";

interface AppStore {
  tasks: Task[];
  members: Member[];

  addTask: (task: Omit<Task, "id" | "createdAt" | "updatedAt">) => void;
  updateTask: (id: string, updates: Partial<Omit<Task, "id" | "createdAt">>) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, status: Status) => void;

  addMember: (name: string) => void;
  updateMember: (id: string, name: string) => void;
  deleteMember: (id: string) => void;
}

const SAMPLE_MEMBERS: Member[] = [
  { id: "m1", name: "김민준", color: MEMBER_COLORS[0] },
  { id: "m2", name: "이서연", color: MEMBER_COLORS[1] },
  { id: "m3", name: "박지호", color: MEMBER_COLORS[2] },
];

const now = new Date().toISOString();

const SAMPLE_TASKS: Task[] = [
  {
    id: "t1",
    title: "랜딩 페이지 디자인 개선",
    description: "메인 히어로 섹션 및 CTA 버튼 디자인 업데이트",
    status: "done",
    priority: "high",
    assigneeId: "m1",
    dueDate: "2026-05-10",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "t2",
    title: "API 인증 버그 수정",
    description: "토큰 만료 시 리프레시 로직이 작동하지 않는 문제 수정",
    status: "in_progress",
    priority: "urgent",
    assigneeId: "m2",
    dueDate: "2026-05-07",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "t3",
    title: "사용자 온보딩 플로우 작성",
    description: "신규 가입 사용자를 위한 단계별 온보딩 가이드 문서 작성",
    status: "in_progress",
    priority: "medium",
    assigneeId: "m3",
    dueDate: "2026-05-15",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "t4",
    title: "대시보드 성능 최적화",
    description: "쿼리 최적화 및 캐싱 도입으로 로딩 속도 개선",
    status: "todo",
    priority: "high",
    assigneeId: "m1",
    dueDate: "2026-05-20",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "t5",
    title: "모바일 반응형 레이아웃 수정",
    description: "iPhone SE 및 소형 디바이스 레이아웃 깨짐 현상 수정",
    status: "todo",
    priority: "medium",
    assigneeId: null,
    dueDate: "2026-05-25",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "t6",
    title: "단위 테스트 커버리지 향상",
    description: "핵심 비즈니스 로직 테스트 커버리지 80% 이상 달성",
    status: "todo",
    priority: "low",
    assigneeId: "m2",
    dueDate: null,
    createdAt: now,
    updatedAt: now,
  },
];

export const useStore = create<AppStore>()(
  persist(
    (set) => ({
      tasks: SAMPLE_TASKS,
      members: SAMPLE_MEMBERS,

      addTask: (task) =>
        set((state) => ({
          tasks: [
            ...state.tasks,
            {
              ...task,
              id: nanoid(),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ],
        })),

      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id
              ? { ...t, ...updates, updatedAt: new Date().toISOString() }
              : t
          ),
        })),

      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id),
        })),

      moveTask: (id, status) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id
              ? { ...t, status, updatedAt: new Date().toISOString() }
              : t
          ),
        })),

      addMember: (name) =>
        set((state) => ({
          members: [
            ...state.members,
            {
              id: nanoid(),
              name,
              color: MEMBER_COLORS[state.members.length % MEMBER_COLORS.length],
            },
          ],
        })),

      updateMember: (id, name) =>
        set((state) => ({
          members: state.members.map((m) =>
            m.id === id ? { ...m, name } : m
          ),
        })),

      deleteMember: (id) =>
        set((state) => ({
          members: state.members.filter((m) => m.id !== id),
          tasks: state.tasks.map((t) =>
            t.assigneeId === id ? { ...t, assigneeId: null } : t
          ),
        })),
    }),
    {
      name: "team-tasks-store",
    }
  )
);
