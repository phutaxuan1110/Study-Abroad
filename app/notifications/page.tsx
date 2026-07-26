"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import type { NotificationKind } from "@/lib/types";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, EmptyState, SectionHeader, Tabs } from "@/components/ui";

const GROUPS: { key: string; label: string; kinds: NotificationKind[] }[] = [
  { key: "all", label: "Tất cả", kinds: [] },
  { key: "deadline", label: "Hạn nộp", kinds: ["deadline", "scholarship"] },
  { key: "docs", label: "Tài liệu", kinds: ["doc-accepted", "doc-revision"] },
  { key: "app", label: "Hồ sơ", kinds: ["status", "info-request", "offer"] },
  { key: "talk", label: "Trao đổi", kinds: ["message", "consultation"] },
];

const TONE: Record<NotificationKind, "neutral" | "beam" | "verify" | "caution" | "risk"> = {
  deadline: "caution",
  "doc-accepted": "verify",
  "doc-revision": "caution",
  message: "beam",
  consultation: "beam",
  status: "beam",
  "info-request": "caution",
  scholarship: "caution",
  offer: "verify",
  profile: "neutral",
};

export default function NotificationsPage() {
  const { notifications, markNotification, markAllNotifications } = useApp();
  const [group, setGroup] = useState("all");

  const list = notifications.filter((n) => {
    const g = GROUPS.find((x) => x.key === group)!;
    return g.kinds.length === 0 || g.kinds.includes(n.kind);
  });
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div>
      <SectionHeader
        eyebrow="Thông báo"
        title={unread > 0 ? `${unread} thông báo chưa đọc` : "Không có thông báo mới"}
        action={
          unread > 0 ? (
            <Button variant="ghost" size="sm" onClick={markAllNotifications}>
              Đánh dấu đã đọc
            </Button>
          ) : undefined
        }
      />

      <div className="mb-3">
        <Tabs
          idPrefix="notif"
          value={group}
          onChange={setGroup}
          tabs={GROUPS.map((g) => ({
            key: g.key,
            label: g.label,
            count: g.kinds.length === 0 ? notifications.length : notifications.filter((n) => g.kinds.includes(n.kind)).length,
          }))}
        />
      </div>

      {list.length === 0 ? (
        <EmptyState title="Không có thông báo trong nhóm này" body="Chọn nhóm khác để xem thông báo còn lại." icon={<Bell className="h-5 w-5" aria-hidden />} />
      ) : (
        <ul className="space-y-2">
          {list.map((n) => (
            <li key={n.id}>
              <Card className={`p-3.5 ${n.read ? "" : "border-beam-200 bg-beam-50/40"}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link href={n.href} onClick={() => markNotification(n.id)} className="text-[14.5px] font-semibold leading-snug">
                      {n.title}
                    </Link>
                    <p className="mt-0.5 text-[13px] text-ink-soft">{n.body}</p>
                    <p className="mt-1 font-mono text-[11px] text-ink-mute">{n.at}</p>
                  </div>
                  <Badge tone={TONE[n.kind]}>{n.read ? "đã đọc" : "mới"}</Badge>
                </div>
                {!n.read && (
                  <Button variant="secondary" size="sm" className="mt-2" onClick={() => markNotification(n.id)}>
                    Đánh dấu đã đọc
                  </Button>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
