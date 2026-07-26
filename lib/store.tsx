"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type {
  Application,
  ApplicationStatus,
  AppDocument,
  AppNotification,
  DocumentStatus,
  Conversation,
  SavedItem,
  StudyProfile,
} from "@/lib/types";
import { DOCUMENT_LIBRARY, seedApplications, seedConversations, seedNotifications } from "@/lib/data/content";
import { courseById } from "@/lib/data/courses";

const KEY = "haidang.v1";

export const emptyProfile: StudyProfile = {
  completed: false,
  role: "",
  forChild: false,
  name: "",
  countries: [],
  undecidedCountry: false,
  level: "Chưa quyết định",
  goals: [],
  fields: [],
  currentLevel: "",
  school: "",
  gpa: null,
  gpaUnknown: false,
  gradYear: "",
  major: "",
  workYears: 0,
  englishTest: "Chưa thi",
  englishScore: null,
  englishDate: "",
  tuitionBudget: null,
  totalBudget: null,
  needScholarship: false,
  minScholarship: 0,
  fundingSource: "",
  timeline: "",
  supportLevel: "",
  updatedAt: "",
};

export const demoProfile: StudyProfile = {
  ...emptyProfile,
  completed: true,
  role: "Người đang đi làm",
  name: "Minh",
  countries: ["CA", "UK"],
  level: "Master",
  goals: ["Nâng cao chuyên môn", "Tìm cơ hội việc làm quốc tế"],
  fields: ["Information Technology", "Data Science"],
  currentLevel: "Cử nhân",
  school: "Đại học Cần Thơ",
  gpa: 7.1,
  gradYear: "2021",
  major: "Kỹ thuật máy tính",
  workYears: 3,
  englishTest: "IELTS",
  englishScore: 6.0,
  englishDate: "12/2025",
  tuitionBudget: 25000,
  totalBudget: 45000,
  needScholarship: true,
  minScholarship: 4000,
  fundingSource: "Gia đình hỗ trợ",
  timeline: "6–12 tháng",
  supportLevel: "Tôi cần agent kiểm tra hồ sơ",
  updatedAt: "26/07/2026",
};

function documentsFor(courseId: string): AppDocument[] {
  const course = courseById(courseId);
  const names = course?.requiredDocuments ?? DOCUMENT_LIBRARY.map((d) => d.name);
  return names.map((n, i) => {
    const lib = DOCUMENT_LIBRARY.find((d) => d.name === n) ?? DOCUMENT_LIBRARY[0];
    return {
      id: `${courseId}-doc-${i}`,
      name: n,
      why: lib.why,
      formats: lib.formats,
      maxSizeMb: lib.maxSizeMb,
      template: lib.template,
      status: "not-started" as DocumentStatus,
      version: 0,
    };
  });
}

function hydrateSeed(): Application[] {
  return seedApplications.map((a) => {
    const docs = documentsFor(a.courseId);
    if (a.id === "app-1001") {
      return {
        ...a,
        documents: docs.map((d, i) =>
          d.name === "Hộ chiếu"
            ? { ...d, status: "accepted", fileName: "hochieu-minh.pdf", uploadedAt: "19/07/2026", version: 1 }
            : d.name === "Statement of Purpose"
              ? { ...d, status: "revision", fileName: "sop-v2.pdf", uploadedAt: "20/07/2026", version: 2, feedback: "Đoạn kế hoạch nghề nghiệp còn chung. Hãy nêu vị trí cụ thể và mốc 2 năm sau tốt nghiệp." }
              : d.name === "Bảng điểm học thuật"
                ? { ...d, status: "expired", fileName: "bangdiem-2024.pdf", uploadedAt: "14/06/2026", version: 1, feedback: "Bảng điểm cũ hơn 12 tháng. Cần bản mới nhất." }
                : i < 5
                  ? { ...d, status: "checking", fileName: `${d.name.toLowerCase().replace(/\s+/g, "-")}.pdf`, uploadedAt: "18/07/2026", version: 1 }
                  : d,
        ),
      };
    }
    if (a.id === "app-1002" || a.id === "app-1003") {
      return { ...a, documents: docs.map((d) => ({ ...d, status: "accepted" as DocumentStatus, fileName: `${d.name.toLowerCase().replace(/\s+/g, "-")}.pdf`, uploadedAt: "28/06/2026", version: 1 })) };
    }
    return { ...a, documents: docs };
  });
}

interface Toast {
  id: number;
  text: string;
  tone: "info" | "success" | "warn";
}

interface State {
  profile: StudyProfile;
  saved: SavedItem[];
  applications: Application[];
  notifications: AppNotification[];
  conversations: Conversation[];
  compare: string[];
  recent: { kind: "course" | "university" | "agent"; refId: string }[];
  savedComparisons: { id: string; agentIds: string[]; at: string }[];
  loggedIn: boolean;
}

const initialState: State = {
  profile: emptyProfile,
  saved: [],
  applications: hydrateSeed(),
  notifications: seedNotifications,
  conversations: seedConversations,
  compare: [],
  recent: [],
  savedComparisons: [],
  loggedIn: false,
};

interface Ctx extends State {
  ready: boolean;
  toasts: Toast[];
  toast: (text: string, tone?: Toast["tone"]) => void;
  setProfile: (p: Partial<StudyProfile>) => void;
  resetDemo: () => void;
  loadDemoProfile: () => void;
  login: () => void;
  isSaved: (kind: SavedItem["kind"], refId: string) => boolean;
  toggleSave: (kind: SavedItem["kind"], refId: string) => void;
  updateSaved: (id: string, patch: Partial<SavedItem>) => void;
  toggleCompare: (agentId: string) => void;
  clearCompare: () => void;
  saveComparison: () => void;
  createApplication: (input: { courseId: string; intake: string; mode: "self" | "agent"; agentId?: string }) => string;
  setApplicationStatus: (id: string, status: ApplicationStatus) => void;
  uploadDocument: (appId: string, docId: string, fileName: string) => void;
  setDocumentStatus: (appId: string, docId: string, status: DocumentStatus) => void;
  deleteDocument: (appId: string, docId: string) => void;
  markNotification: (id: string) => void;
  markAllNotifications: () => void;
  sendMessage: (conversationId: string, text: string) => void;
  bookConsultation: (agentId: string, at: string, mode: string) => void;
  trackRecent: (kind: "course" | "university" | "agent", refId: string) => void;
}

const AppContext = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(initialState);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<State>;
        setState((s) => ({ ...s, ...parsed, profile: { ...emptyProfile, ...parsed.profile } }));
      }
    } catch {
      /* dữ liệu cũ không đọc được thì dùng trạng thái mặc định */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* hết dung lượng lưu trữ: bỏ qua, phiên hiện tại vẫn hoạt động */
    }
  }, [state, ready]);

  const toast = useCallback((text: string, tone: Toast["tone"] = "info") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, tone }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const value: Ctx = useMemo(() => {
    const patch = (fn: (s: State) => State) => setState(fn);

    const pushActivity = (app: Application, text: string): Application => ({
      ...app,
      updatedAt: "26/07/2026",
      activity: [{ id: `ac-${Date.now()}`, at: "26/07/2026", actor: "Bạn", text }, ...app.activity],
    });

    return {
      ...state,
      ready,
      toasts,
      toast,
      setProfile: (p) =>
        patch((s) => ({ ...s, profile: { ...s.profile, ...p, updatedAt: "26/07/2026" } })),
      resetDemo: () => {
        setState(initialState);
        try { window.localStorage.removeItem(KEY); } catch { /* không sao */ }
        toast("Đã xoá dữ liệu demo trên thiết bị này", "success");
      },
      loadDemoProfile: () => {
        patch((s) => ({ ...s, profile: demoProfile, loggedIn: true }));
        toast("Đã nạp hồ sơ mẫu của Minh", "success");
      },
      login: () => patch((s) => ({ ...s, loggedIn: true })),
      isSaved: (kind, refId) => state.saved.some((x) => x.kind === kind && x.refId === refId),
      toggleSave: (kind, refId) =>
        patch((s) => {
          const found = s.saved.find((x) => x.kind === kind && x.refId === refId);
          if (found) {
            toast("Đã bỏ khỏi danh sách đã lưu");
            return { ...s, saved: s.saved.filter((x) => x !== found) };
          }
          toast("Đã lưu vào danh sách của bạn", "success");
          return {
            ...s,
            saved: [{ id: `sv-${Date.now()}`, kind, refId, tags: [], savedAt: "26/07/2026" }, ...s.saved],
          };
        }),
      updateSaved: (id, p) => patch((s) => ({ ...s, saved: s.saved.map((x) => (x.id === id ? { ...x, ...p } : x)) })),
      toggleCompare: (agentId) =>
        patch((s) => {
          if (s.compare.includes(agentId)) return { ...s, compare: s.compare.filter((x) => x !== agentId) };
          if (s.compare.length >= 3) {
            toast("Bảng so sánh chỉ nhận tối đa 3 trung tâm", "warn");
            return s;
          }
          toast("Đã thêm vào bảng so sánh", "success");
          return { ...s, compare: [...s.compare, agentId] };
        }),
      clearCompare: () => patch((s) => ({ ...s, compare: [] })),
      saveComparison: () =>
        patch((s) => {
          toast("Đã lưu bảng so sánh", "success");
          return { ...s, savedComparisons: [{ id: `cmp-${Date.now()}`, agentIds: s.compare, at: "26/07/2026" }, ...s.savedComparisons] };
        }),
      createApplication: (input) => {
        const id = `app-${Date.now().toString().slice(-6)}`;
        const stages = seedApplications[0].stages.map((st, i) => ({
          ...st,
          state: i === 0 ? ("active" as const) : ("todo" as const),
          doneDate: undefined,
          startDate: i === 0 ? "26/07/2026" : undefined,
          note: undefined,
        }));
        const app: Application = {
          id,
          courseId: input.courseId,
          intake: input.intake,
          mode: input.mode,
          agentId: input.agentId,
          status: "draft",
          createdAt: "26/07/2026",
          updatedAt: "26/07/2026",
          nextAction: "Hoàn tất kiểm tra hồ sơ cá nhân",
          deadline: "2026-09-01",
          stages,
          documents: documentsFor(input.courseId),
          activity: [{ id: `ac-${Date.now()}`, at: "26/07/2026", actor: "Bạn", text: "Tạo hồ sơ mới." }],
        };
        patch((s) => ({ ...s, applications: [app, ...s.applications] }));
        toast("Đã tạo hồ sơ trong My ApplyBoard", "success");
        return id;
      },
      setApplicationStatus: (id, status) =>
        patch((s) => ({
          ...s,
          applications: s.applications.map((a) =>
            a.id === id ? pushActivity({ ...a, status }, `Trạng thái hồ sơ chuyển sang "${status}".`) : a,
          ),
        })),
      uploadDocument: (appId, docId, fileName) =>
        patch((s) => ({
          ...s,
          applications: s.applications.map((a) =>
            a.id !== appId
              ? a
              : pushActivity(
                  {
                    ...a,
                    documents: a.documents.map((d) =>
                      d.id === docId
                        ? { ...d, status: "checking", fileName, uploadedAt: "26/07/2026", version: d.version + 1, feedback: undefined }
                        : d,
                    ),
                  },
                  `Tải lên ${a.documents.find((d) => d.id === docId)?.name ?? "tài liệu"} (bản ${(a.documents.find((d) => d.id === docId)?.version ?? 0) + 1}).`,
                ),
          ),
        })),
      setDocumentStatus: (appId, docId, status) =>
        patch((s) => ({
          ...s,
          applications: s.applications.map((a) =>
            a.id !== appId ? a : { ...a, documents: a.documents.map((d) => (d.id === docId ? { ...d, status } : d)) },
          ),
        })),
      deleteDocument: (appId, docId) =>
        patch((s) => ({
          ...s,
          applications: s.applications.map((a) =>
            a.id !== appId
              ? a
              : {
                  ...a,
                  documents: a.documents.map((d) =>
                    d.id === docId ? { ...d, status: "not-started", fileName: undefined, uploadedAt: undefined, feedback: undefined } : d,
                  ),
                },
          ),
        })),
      markNotification: (id) =>
        patch((s) => ({ ...s, notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
      markAllNotifications: () =>
        patch((s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
      sendMessage: (conversationId, text) =>
        patch((s) => ({
          ...s,
          conversations: s.conversations.map((c) =>
            c.id !== conversationId
              ? c
              : {
                  ...c,
                  messages: [
                    ...c.messages,
                    { id: `m-${Date.now()}`, from: "me", text, at: "26/07/2026" },
                    {
                      id: `m-${Date.now() + 1}`,
                      from: "agent",
                      text: "Cảm ơn bạn. Mình sẽ trả lời chi tiết trong giờ làm việc, kèm bảng phí bằng văn bản để bạn đối chiếu.",
                      at: "26/07/2026",
                    },
                  ],
                },
          ),
        })),
      bookConsultation: (agentId, at, mode) =>
        patch((s) => {
          const exists = s.conversations.find((c) => c.agentId === agentId);
          const conversations = exists
            ? s.conversations.map((c) => (c.agentId === agentId ? { ...c, meeting: { at, mode } } : c))
            : [
                {
                  id: `cv-${Date.now()}`,
                  agentId,
                  meeting: { at, mode },
                  messages: [
                    { id: `m-${Date.now()}`, from: "agent" as const, text: "Cảm ơn bạn đã đặt lịch. Trước buổi hẹn, bạn có thể gửi trước Study Profile để mình chuẩn bị.", at: "26/07/2026" },
                  ],
                },
                ...s.conversations,
              ];
          toast(`Đã đặt lịch tư vấn ${at}`, "success");
          return { ...s, conversations };
        }),
      trackRecent: (kind, refId) =>
        patch((s) => {
          if (s.recent[0]?.kind === kind && s.recent[0]?.refId === refId) return s;
          return { ...s, recent: [{ kind, refId }, ...s.recent.filter((r) => !(r.kind === kind && r.refId === refId))].slice(0, 8) };
        }),
    };
  }, [state, ready, toasts, toast]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp phải được dùng bên trong AppProvider");
  return ctx;
}
