"use client";

import { useState } from "react";
import Link from "next/link";
import { FolderKanban, List, Plus, Rows3 } from "lucide-react";
import { courseById } from "@/lib/data/courses";
import { universityById } from "@/lib/data/universities";
import { agentById } from "@/lib/data/agents";
import { useApp } from "@/lib/store";
import { STATUS_LABEL, STATUS_ORDER, STATUS_TONE, daysUntil } from "@/lib/format";
import { Badge, BeamMeter, Button, Card, EmptyState, LinkButton, SectionHeader } from "@/components/ui";

type View = "kanban" | "list" | "timeline";

export default function ApplyBoardPage() {
  const { applications, ready } = useApp();
  const [view, setView] = useState<View>("list");

  if (!ready) return <Card className="p-6 text-[14px] text-ink-mute">Đang tải hồ sơ…</Card>;

  if (applications.length === 0) {
    return (
      <div>
        <SectionHeader eyebrow="Workspace" title="My ApplyBoard" />
        <EmptyState
          title="Chưa có hồ sơ nào"
          body="Chọn một khoá học rồi bấm “Bắt đầu nộp hồ sơ” để tạo checklist tài liệu và timeline riêng."
          icon={<FolderKanban className="h-5 w-5" aria-hidden />}
          action={<LinkButton href="/courses" size="sm">Tìm khoá học</LinkButton>}
        />
      </div>
    );
  }

  const counts = STATUS_ORDER.map((s) => ({ status: s, n: applications.filter((a) => a.status === s).length })).filter((x) => x.n > 0);

  const progressOf = (stages: { state: string }[]) => Math.round((stages.filter((s) => s.state === "done").length / stages.length) * 100);

  const Row = ({ appId }: { appId: string }) => {
    const app = applications.find((a) => a.id === appId)!;
    const course = courseById(app.courseId);
    const uni = course ? universityById(course.universityId) : undefined;
    const agent = app.agentId ? agentById(app.agentId) : undefined;
    return (
      <Card className="p-3.5">
        <div className="mb-1.5 flex items-start justify-between gap-2">
          <Link href={`/my-applyboard/${app.id}`} className="text-[15px] font-semibold leading-snug">
            {course?.name}
          </Link>
          <Badge tone={STATUS_TONE[app.status]}>{STATUS_LABEL[app.status]}</Badge>
        </div>
        <p className="text-[13px] text-ink-mute">
          {uni?.name} • {app.intake} • {agent ? agent.name : "Tự nộp"}
        </p>
        <div className="mt-2.5">
          <BeamMeter percent={progressOf(app.stages)} label="Tiến độ" />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px]">
          <span className="text-ink-soft">Việc tiếp theo: {app.nextAction}</span>
          <Badge tone={daysUntil(app.deadline) < 14 ? "caution" : "neutral"}>
            hạn {app.deadline.split("-").reverse().join("/")} · {daysUntil(app.deadline)} ngày
          </Badge>
        </div>
      </Card>
    );
  };

  return (
    <div>
      <SectionHeader
        eyebrow="Workspace"
        title="My ApplyBoard"
        hint={`${applications.length} hồ sơ đang theo dõi.`}
        action={
          <LinkButton href="/courses" size="sm" variant="secondary">
            <Plus className="h-4 w-4" aria-hidden /> Hồ sơ mới
          </LinkButton>
        }
      />

      <Card className="mb-4 p-3.5">
        <div className="flex flex-wrap gap-1.5">
          {counts.map((c) => (
            <Badge key={c.status} tone={STATUS_TONE[c.status]}>
              {STATUS_LABEL[c.status]}: {c.n}
            </Badge>
          ))}
        </div>
      </Card>

      <div className="mb-3 flex gap-2" role="group" aria-label="Kiểu hiển thị">
        {(
          [
            ["list", "Danh sách", List],
            ["kanban", "Kanban", FolderKanban],
            ["timeline", "Timeline", Rows3],
          ] as const
        ).map(([k, label, Icon]) => (
          <Button key={k} variant={view === k ? "primary" : "secondary"} size="sm" onClick={() => setView(k)}>
            <Icon className="h-4 w-4" aria-hidden /> {label}
          </Button>
        ))}
      </div>

      {view === "list" && (
        <ul className="space-y-3">
          {applications.map((a) => (
            <li key={a.id}>
              <Row appId={a.id} />
            </li>
          ))}
        </ul>
      )}

      {view === "kanban" && (
        <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2">
          {STATUS_ORDER.filter((s) => applications.some((a) => a.status === s)).map((s) => (
            <section key={s} className="w-[260px] shrink-0">
              <h3 className="mb-2 flex items-center gap-2 text-[14px] font-semibold">
                {STATUS_LABEL[s]}
                <span className="font-mono text-[11px] text-ink-mute">{applications.filter((a) => a.status === s).length}</span>
              </h3>
              <ul className="space-y-2">
                {applications
                  .filter((a) => a.status === s)
                  .map((a) => (
                    <li key={a.id}>
                      <Row appId={a.id} />
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {view === "timeline" && (
        <ol className="relative space-y-4 border-l border-line-strong pl-4">
          {[...applications]
            .sort((a, b) => a.deadline.localeCompare(b.deadline))
            .map((a) => (
              <li key={a.id} className="relative">
                <span className="absolute -left-[21px] top-3 h-2.5 w-2.5 rounded-full bg-beam" aria-hidden />
                <p className="mb-1 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-mute">
                  hạn {a.deadline.split("-").reverse().join("/")}
                </p>
                <Row appId={a.id} />
              </li>
            ))}
        </ol>
      )}
    </div>
  );
}
