"use client";

import { useState } from "react";
import Link from "next/link";
import { FileText } from "lucide-react";
import { courseById } from "@/lib/data/courses";
import { agentById } from "@/lib/data/agents";
import { useApp } from "@/lib/store";
import { DOC_STATUS_LABEL, DOC_STATUS_TONE } from "@/lib/format";
import { Badge, Card, Disclaimer, EmptyState, LinkButton, SectionHeader, Tabs } from "@/components/ui";

export default function DocumentsPage() {
  const { applications } = useApp();
  const [filter, setFilter] = useState("all");

  const rows = applications.flatMap((a) =>
    a.documents.map((d) => ({ app: a, doc: d, course: courseById(a.courseId), agent: a.agentId ? agentById(a.agentId) : undefined })),
  );

  const filtered = rows.filter((r) =>
    filter === "all"
      ? true
      : filter === "todo"
        ? r.doc.status === "not-started"
        : filter === "attention"
          ? r.doc.status === "revision" || r.doc.status === "expired"
          : r.doc.status === "accepted",
  );

  if (rows.length === 0) {
    return (
      <div>
        <SectionHeader eyebrow="Tài liệu" title="Tất cả tài liệu" />
        <EmptyState
          title="Chưa có tài liệu nào"
          body="Checklist tài liệu được tạo tự động khi bạn mở một hồ sơ trong My ApplyBoard."
          icon={<FileText className="h-5 w-5" aria-hidden />}
          action={<LinkButton href="/courses" size="sm">Chọn khoá học</LinkButton>}
        />
      </div>
    );
  }

  return (
    <div>
      <SectionHeader eyebrow="Tài liệu" title="Tất cả tài liệu" hint="Gộp từ mọi hồ sơ trong My ApplyBoard." />

      <div className="mb-3">
        <Tabs
          idPrefix="docs"
          value={filter}
          onChange={setFilter}
          tabs={[
            { key: "all", label: "Tất cả", count: rows.length },
            { key: "attention", label: "Cần xử lý", count: rows.filter((r) => r.doc.status === "revision" || r.doc.status === "expired").length },
            { key: "todo", label: "Chưa bắt đầu", count: rows.filter((r) => r.doc.status === "not-started").length },
            { key: "accepted", label: "Đã chấp nhận", count: rows.filter((r) => r.doc.status === "accepted").length },
          ]}
        />
      </div>

      <div className="mb-3">
        <Disclaimer>
          Bạn quyết định tài liệu nào được chia sẻ với trung tâm nào. Xem và thu hồi quyền truy cập trong Hồ sơ → Quyền riêng tư.
        </Disclaimer>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="Không có tài liệu trong nhóm này" body="Chọn nhóm khác để xem danh sách còn lại." />
      ) : (
        <ul className="space-y-2">
          {filtered.map((r) => (
            <li key={`${r.app.id}-${r.doc.id}`}>
              <Card className="p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[14.5px] font-semibold leading-snug">{r.doc.name}</p>
                    <p className="mt-0.5 text-[12.5px] text-ink-mute">
                      {r.course?.name} • {r.agent ? `chia sẻ với ${r.agent.name}` : "chỉ bạn xem được"}
                    </p>
                    {r.doc.feedback && <p className="mt-1.5 text-[12.5px] text-caution-700">{r.doc.feedback}</p>}
                  </div>
                  <Badge tone={DOC_STATUS_TONE[r.doc.status]}>{DOC_STATUS_LABEL[r.doc.status]}</Badge>
                </div>
                <Link href={`/my-applyboard/${r.app.id}`} className="mt-2 inline-block text-[13.5px] font-medium text-beam-700 underline">
                  Mở trong hồ sơ
                </Link>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
