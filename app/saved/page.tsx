"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, Trash2 } from "lucide-react";
import { courseById } from "@/lib/data/courses";
import { universityById } from "@/lib/data/universities";
import { agentById } from "@/lib/data/agents";
import { articleById, scholarshipById } from "@/lib/data/content";
import { courseMatch } from "@/lib/matching";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, EmptyState, Input, LinkButton, SectionHeader, Select, Tabs } from "@/components/ui";

const KINDS = [
  { key: "course", label: "Khoá học" },
  { key: "university", label: "Trường" },
  { key: "agent", label: "Trung tâm" },
  { key: "scholarship", label: "Học bổng" },
  { key: "article", label: "Bài viết" },
] as const;

export default function SavedPage() {
  const router = useRouter();
  const { saved, toggleSave, updateSaved, profile, toggleCompare } = useApp();
  const [tab, setTab] = useState<string>("course");
  const [sort, setSort] = useState("recent");
  const [editing, setEditing] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState("");
  const [draftTag, setDraftTag] = useState("");

  const items = saved
    .filter((s) => s.kind === tab)
    .sort((a, b) => {
      if (sort === "match" && a.kind === "course" && b.kind === "course") {
        return courseMatch(courseById(b.refId)!, profile).score - courseMatch(courseById(a.refId)!, profile).score;
      }
      if (sort === "deadline" && a.kind === "course") {
        return (courseById(a.refId)?.applicationDeadline ?? "").localeCompare(courseById(b.refId)?.applicationDeadline ?? "");
      }
      return b.savedAt.localeCompare(a.savedAt);
    });

  const nameOf = (kind: string, refId: string) =>
    kind === "course"
      ? courseById(refId)?.name
      : kind === "university"
        ? universityById(refId)?.name
        : kind === "agent"
          ? agentById(refId)?.name
          : kind === "scholarship"
            ? scholarshipById(refId)?.name
            : articleById(refId)?.title;

  const hrefOf = (kind: string, refId: string) =>
    kind === "course"
      ? `/courses/${refId}`
      : kind === "university"
        ? `/universities/${refId}`
        : kind === "agent"
          ? `/agents/${refId}`
          : kind === "scholarship"
            ? `/universities/${scholarshipById(refId)?.universityId ?? ""}`
            : `/resources/${refId}`;

  return (
    <div>
      <SectionHeader eyebrow="Danh sách của bạn" title="Đã lưu" hint="Thêm ghi chú và thẻ để nhớ lý do bạn lưu mục này." />

      <div className="mb-3">
        <Tabs
          idPrefix="saved"
          value={tab}
          onChange={setTab}
          tabs={KINDS.map((k) => ({ key: k.key, label: k.label, count: saved.filter((s) => s.kind === k.key).length }))}
        />
      </div>

      {items.length > 1 && (
        <div className="mb-3 flex justify-end">
          <label className="flex items-center gap-2 text-[13px] text-ink-mute">
            Sắp xếp
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sắp xếp danh sách đã lưu"
              className="min-h-[40px] rounded-lg border border-line-strong bg-white px-2 text-[13.5px] text-ink"
            >
              <option value="recent">Lưu gần nhất</option>
              {tab === "course" && <option value="match">Mức phù hợp</option>}
              {tab === "course" && <option value="deadline">Hạn nộp gần nhất</option>}
            </select>
          </label>
        </div>
      )}

      <div id={`saved-panel-${tab}`} role="tabpanel" aria-labelledby={`saved-tab-${tab}`}>
        {items.length === 0 ? (
          <EmptyState
            title={`Chưa lưu ${KINDS.find((k) => k.key === tab)?.label.toLowerCase()} nào`}
            body="Nhấn biểu tượng dấu trang ở bất kỳ thẻ nào để lưu lại và so sánh sau."
            icon={<Bookmark className="h-5 w-5" aria-hidden />}
            action={<LinkButton href="/explore" size="sm">Khám phá lựa chọn</LinkButton>}
          />
        ) : (
          <ul className="space-y-3">
            {items.map((s) => (
              <li key={s.id}>
                <Card className="p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link href={hrefOf(s.kind, s.refId)} className="text-[15px] font-semibold leading-snug">
                        {nameOf(s.kind, s.refId) ?? s.refId}
                      </Link>
                      <p className="font-mono text-[11px] text-ink-mute">Đã lưu {s.savedAt}</p>
                    </div>
                    <Button variant="secondary" size="sm" onClick={() => toggleSave(s.kind, s.refId)} className="shrink-0 px-3">
                      <Trash2 className="h-4 w-4" aria-hidden />
                      <span className="sr-only">Bỏ lưu</span>
                    </Button>
                  </div>

                  {s.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {s.tags.map((t) => (
                        <Badge key={t} tone="neutral">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  )}
                  {s.note && <p className="mt-2 rounded-lg bg-sand px-2.5 py-1.5 text-[13px] text-ink-soft">{s.note}</p>}

                  {editing === s.id ? (
                    <div className="mt-3 space-y-2">
                      <Input value={draftNote} onChange={(e) => setDraftNote(e.target.value)} placeholder="Ghi chú cá nhân" aria-label="Ghi chú cá nhân" />
                      <Input value={draftTag} onChange={(e) => setDraftTag(e.target.value)} placeholder="Thẻ, cách nhau bằng dấu phẩy" aria-label="Thẻ" />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          full
                          onClick={() => {
                            updateSaved(s.id, {
                              note: draftNote || undefined,
                              tags: draftTag
                                .split(",")
                                .map((x) => x.trim())
                                .filter(Boolean),
                            });
                            setEditing(null);
                          }}
                        >
                          Lưu ghi chú
                        </Button>
                        <Button variant="secondary" size="sm" full onClick={() => setEditing(null)}>
                          Huỷ
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setEditing(s.id);
                          setDraftNote(s.note ?? "");
                          setDraftTag(s.tags.join(", "));
                        }}
                      >
                        {s.note || s.tags.length ? "Sửa ghi chú" : "Thêm ghi chú"}
                      </Button>
                      {s.kind === "course" && (
                        <Button size="sm" onClick={() => router.push(`/courses/${s.refId}`)}>
                          Chuyển vào ApplyBoard
                        </Button>
                      )}
                      {s.kind === "agent" && (
                        <Button size="sm" onClick={() => toggleCompare(s.refId)}>
                          Thêm vào so sánh
                        </Button>
                      )}
                    </div>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>

      {tab === "agent" && saved.filter((s) => s.kind === "agent").length >= 2 && (
        <div className="mt-4">
          <LinkButton href="/compare/agents" variant="secondary" full size="sm">
            Mở bảng so sánh
          </LinkButton>
        </div>
      )}
    </div>
  );
}
