"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Download, FileText, RefreshCw, Trash2, Upload } from "lucide-react";
import type { AppDocument, Application } from "@/lib/types";
import { courseById } from "@/lib/data/courses";
import { universityById } from "@/lib/data/universities";
import { agentById } from "@/lib/data/agents";
import { useApp } from "@/lib/store";
import { DOC_STATUS_LABEL, DOC_STATUS_TONE, STATUS_LABEL, STATUS_ORDER, STATUS_TONE, daysUntil, money } from "@/lib/format";
import {
  Badge,
  BeamMeter,
  Button,
  Card,
  Disclaimer,
  EmptyState,
  Field,
  LedgerRow,
  LinkButton,
  SectionHeader,
  Select,
  Sheet,
  Tabs,
} from "@/components/ui";

export default function ApplicationDetailPage() {
  const { applicationId } = useParams<{ applicationId: string }>();
  const router = useRouter();
  const { applications, setApplicationStatus, uploadDocument, setDocumentStatus, deleteDocument, toast } = useApp();
  const app = applications.find((a) => a.id === applicationId);
  const [tab, setTab] = useState("stages");
  const [statusOpen, setStatusOpen] = useState(false);
  const [nextStatus, setNextStatus] = useState<Application["status"]>("documents");

  if (!app) {
    return (
      <EmptyState
        title="Không tìm thấy hồ sơ"
        body="Hồ sơ này có thể đã bị xoá khỏi bộ nhớ trên thiết bị."
        action={<LinkButton href="/my-applyboard" size="sm">Về My ApplyBoard</LinkButton>}
      />
    );
  }

  const course = courseById(app.courseId)!;
  const uni = universityById(course.universityId)!;
  const agent = app.agentId ? agentById(app.agentId) : undefined;
  const progress = Math.round((app.stages.filter((s) => s.state === "done").length / app.stages.length) * 100);
  const docsDone = app.documents.filter((d) => d.status === "accepted").length;

  return (
    <div className="pb-4">
      <button onClick={() => router.back()} className="mb-3 flex min-h-[44px] items-center gap-1.5 text-[14px] text-ink-soft">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Quay lại
      </button>

      <Card className="p-4">
        <div className="mb-1.5 flex items-start justify-between gap-2">
          <h1 className="text-[19px] font-semibold leading-tight">{course.name}</h1>
          <Badge tone={STATUS_TONE[app.status]}>{STATUS_LABEL[app.status]}</Badge>
        </div>
        <Link href={`/universities/${uni.id}`} className="text-[13.5px] font-medium text-beam-700 underline">
          {uni.name}
        </Link>
        <div className="mt-3">
          <BeamMeter percent={progress} label="Tiến độ hồ sơ" />
        </div>
        <div className="mt-3 -mx-1">
          <LedgerRow label="Kỳ nhập học" value={app.intake} />
          <LedgerRow label="Cách nộp" value={app.mode === "agent" ? "Cùng trung tâm" : "Tự nộp"} />
          <LedgerRow
            label="Trung tâm phụ trách"
            value={agent ? <Link href={`/agents/${agent.id}`} className="underline">{agent.name}</Link> : "Không có"}
            tone={agent ? "verify" : "neutral"}
          />
          <LedgerRow label="Người chịu trách nhiệm chính" value="Bạn" />
          <LedgerRow label="Cập nhật gần nhất" value={app.updatedAt} />
          <LedgerRow label="Việc tiếp theo" value={app.nextAction} tone="beam" />
          <LedgerRow
            label="Hạn gần nhất"
            value={`${app.deadline.split("-").reverse().join("/")} (${daysUntil(app.deadline)} ngày)`}
            tone={daysUntil(app.deadline) < 14 ? "caution" : "neutral"}
          />
          <LedgerRow label="Tài liệu đã được chấp nhận" value={`${docsDone}/${app.documents.length}`} />
        </div>
        <Button variant="secondary" size="sm" full className="mt-3" onClick={() => setStatusOpen(true)}>
          Cập nhật trạng thái hồ sơ
        </Button>
      </Card>

      <div className="mt-5">
        <Tabs
          idPrefix="app"
          value={tab}
          onChange={setTab}
          tabs={[
            { key: "stages", label: "Giai đoạn" },
            { key: "docs", label: "Tài liệu", count: app.documents.length },
            { key: "activity", label: "Hoạt động" },
            ...(app.offer ? [{ key: "offer", label: "Thư mời" }] : []),
          ]}
        />
      </div>

      <div id={`app-panel-${tab}`} role="tabpanel" aria-labelledby={`app-tab-${tab}`} className="mt-4">
        {tab === "stages" && (
          <ol className="space-y-2">
            {app.stages.map((s, i) => (
              <li key={s.key}>
                <Card className={`p-3.5 ${s.state === "active" ? "border-beam" : ""}`}>
                  <div className="flex items-start gap-3">
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-full font-mono text-[11px] ${
                        s.state === "done" ? "bg-verify text-white" : s.state === "active" ? "bg-beam text-white" : "bg-sand-deep text-ink-mute"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className={`text-[14.5px] ${s.state === "todo" ? "text-ink-mute" : "font-semibold"}`}>{s.name}</p>
                        <Badge tone={s.state === "done" ? "verify" : s.state === "active" ? "beam" : "neutral"}>
                          {s.state === "done" ? "Hoàn tất" : s.state === "active" ? "Đang xử lý" : "Chưa tới"}
                        </Badge>
                        <Badge tone="neutral">{s.owner}</Badge>
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-ink-mute">
                        {[s.startDate && `bắt đầu ${s.startDate}`, s.dueDate && `hạn ${s.dueDate}`, s.doneDate && `xong ${s.doneDate}`]
                          .filter(Boolean)
                          .join(" · ") || "chưa có mốc thời gian"}
                      </p>
                      {s.actions.length > 0 && (
                        <ul className="mt-1.5 space-y-0.5 text-[13px] text-ink-soft">
                          {s.actions.map((a) => (
                            <li key={a}>• {a}</li>
                          ))}
                        </ul>
                      )}
                      {s.note && <p className="mt-1.5 rounded-lg bg-sand px-2.5 py-1.5 text-[12.5px] text-ink-soft">{s.note}</p>}
                    </div>
                  </div>
                </Card>
              </li>
            ))}
          </ol>
        )}

        {tab === "docs" && (
          <div className="space-y-3">
            <Disclaimer>
              Tệp trong bản demo không được tải lên máy chủ nào. Chỉ tên tệp được lưu trên thiết bị của bạn để mô phỏng trạng thái kiểm tra.
            </Disclaimer>
            <ul className="space-y-3">
              {app.documents.map((d) => (
                <li key={d.id}>
                  <DocumentRow
                    doc={d}
                    onUpload={(name) => uploadDocument(app.id, d.id, name)}
                    onAccept={() => setDocumentStatus(app.id, d.id, "accepted")}
                    onDelete={() => deleteDocument(app.id, d.id)}
                    onDownload={() => toast(`Đang tải xuống ${d.fileName ?? d.name} (mô phỏng)`)}
                  />
                </li>
              ))}
            </ul>
          </div>
        )}

        {tab === "activity" && (
          <ol className="relative space-y-3 border-l border-line-strong pl-4">
            {app.activity.map((a) => (
              <li key={a.id} className="relative">
                <span className="absolute -left-[21px] top-2 h-2 w-2 rounded-full bg-beam" aria-hidden />
                <p className="font-mono text-[11px] text-ink-mute">{a.at}</p>
                <p className="text-[14px]">
                  <span className="font-medium">{a.actor}</span> — {a.text}
                </p>
              </li>
            ))}
          </ol>
        )}

        {tab === "offer" && app.offer && (
          <Card className="p-4">
            <SectionHeader eyebrow="So sánh thư mời" title="Điều kiện và chi phí" />
            <div className="-mx-1">
              <LedgerRow label="Học phí/năm" value={money(app.offer.tuition, course.currency)} tone="beam" />
              <LedgerRow label="Học bổng" value={`− ${money(app.offer.scholarship, course.currency)}`} tone="verify" />
              <LedgerRow label="Đặt cọc" value={money(app.offer.deposit, course.currency)} tone="caution" />
              <LedgerRow label="Thời lượng" value={`${app.offer.durationMonths} tháng`} />
              <LedgerRow label="Sinh hoạt ước tính/năm" value={money(app.offer.livingCost, course.currency)} />
              <LedgerRow label="Địa điểm" value={`${uni.city}`} />
              <LedgerRow label="Hạn phản hồi" value={app.offer.acceptBy} tone="caution" />
            </div>
            <h3 className="mb-1.5 mt-3 text-[15px] font-semibold">Điều kiện kèm theo</h3>
            <ul className="space-y-1 text-[14px] text-ink-soft">
              {app.offer.conditions.map((c) => (
                <li key={c}>• {c}</li>
              ))}
            </ul>
            <div className="mt-3 flex items-baseline justify-between rounded-xl bg-ink px-3.5 py-3 text-white">
              <span className="text-[14px]">Chi phí năm đầu sau học bổng</span>
              <span className="font-mono text-[17px] font-semibold">
                {money(app.offer.tuition - app.offer.scholarship + app.offer.livingCost, course.currency)}
              </span>
            </div>
          </Card>
        )}
      </div>

      <Sheet
        open={statusOpen}
        onClose={() => setStatusOpen(false)}
        title="Cập nhật trạng thái"
        footer={
          <Button
            size="sm"
            full
            onClick={() => {
              setApplicationStatus(app.id, nextStatus);
              setStatusOpen(false);
              toast(`Trạng thái đã chuyển sang “${STATUS_LABEL[nextStatus]}”`, "success");
            }}
          >
            Lưu trạng thái
          </Button>
        }
      >
        <Field label="Trạng thái mới" htmlFor="st" hint="Trong bản thật, phần lớn trạng thái do trường và trung tâm cập nhật.">
          <Select id="st" value={nextStatus} onChange={(e) => setNextStatus(e.target.value as Application["status"])}>
            {STATUS_ORDER.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </Select>
        </Field>
      </Sheet>
    </div>
  );
}

function DocumentRow({
  doc,
  onUpload,
  onAccept,
  onDelete,
  onDownload,
}: {
  doc: AppDocument;
  onUpload: (fileName: string) => void;
  onAccept: () => void;
  onDelete: () => void;
  onDownload: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<"idle" | "uploading" | "failed">("idle");
  const [pending, setPending] = useState<string>("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const start = (name: string) => {
    setPending(name);
    setState("uploading");
    // Fail once on purpose for files over 20MB-ish names to show the error state, then allow retry.
    window.setTimeout(() => {
      if (name.toLowerCase().includes("fail")) {
        setState("failed");
        return;
      }
      onUpload(name);
      setState("idle");
    }, 900);
  };

  return (
    <Card className="p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[15px] font-semibold leading-snug">{doc.name}</p>
          <p className="mt-0.5 text-[12.5px] text-ink-mute">{doc.why}</p>
        </div>
        <Badge tone={DOC_STATUS_TONE[doc.status]}>{DOC_STATUS_LABEL[doc.status]}</Badge>
      </div>

      <div className="mt-2 -mx-1">
        <LedgerRow label="Định dạng" value={doc.formats} />
        <LedgerRow label="Dung lượng tối đa" value={`${doc.maxSizeMb} MB`} />
        {doc.template && <LedgerRow label="File mẫu" value={doc.template} tone="beam" />}
        {doc.fileName && <LedgerRow label="Tệp hiện tại" value={`${doc.fileName} · bản ${doc.version}`} />}
        {doc.uploadedAt && <LedgerRow label="Tải lên" value={doc.uploadedAt} />}
      </div>

      {doc.feedback && (
        <p className="mt-2 rounded-xl bg-caution-50 px-3 py-2 text-[13px] text-caution-700">
          Nhận xét: {doc.feedback}
        </p>
      )}

      {state === "uploading" && (
        <p className="mt-2 flex items-center gap-2 text-[13px] text-beam-700">
          <Upload className="h-4 w-4 animate-pulse" aria-hidden /> Đang tải {pending}…
        </p>
      )}
      {state === "failed" && (
        <div className="mt-2 rounded-xl bg-risk-50 px-3 py-2 text-[13px] text-risk-700">
          <p>Tải lên thất bại. Tiến độ của các tài liệu khác không bị mất.</p>
          <button onClick={() => start(pending.replace(/fail/gi, "ok"))} className="mt-1.5 flex min-h-[40px] items-center gap-1.5 font-medium underline">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden /> Thử lại
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        className="sr-only"
        aria-label={`Chọn tệp cho ${doc.name}`}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) start(file.name);
          e.target.value = "";
        }}
      />

      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant={doc.fileName ? "secondary" : "primary"} onClick={() => inputRef.current?.click()}>
          <Upload className="h-4 w-4" aria-hidden /> {doc.fileName ? "Thay tệp" : "Tải lên"}
        </Button>
        {doc.template && (
          <Button size="sm" variant="secondary" onClick={onDownload}>
            <FileText className="h-4 w-4" aria-hidden /> Xem mẫu
          </Button>
        )}
        {doc.fileName && (
          <>
            <Button size="sm" variant="secondary" onClick={onDownload}>
              <Download className="h-4 w-4" aria-hidden /> Tải xuống
            </Button>
            {doc.status === "checking" && (
              <Button size="sm" variant="secondary" onClick={onAccept}>
                Mô phỏng: được chấp nhận
              </Button>
            )}
            <Button size="sm" variant={confirmDelete ? "danger" : "secondary"} onClick={() => (confirmDelete ? (onDelete(), setConfirmDelete(false)) : setConfirmDelete(true))}>
              <Trash2 className="h-4 w-4" aria-hidden /> {confirmDelete ? "Xác nhận xoá" : "Xoá"}
            </Button>
          </>
        )}
      </div>
      {confirmDelete && <p className="mt-1.5 text-[12.5px] text-risk-700">Xoá tệp sẽ đưa tài liệu về trạng thái “Chưa bắt đầu”. Nhấn lần nữa để xác nhận.</p>}
    </Card>
  );
}
