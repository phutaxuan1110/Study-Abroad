"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertTriangle, Award, Bookmark, CheckCircle2, Clock, HelpCircle, MapPin, ShieldCheck, Scale } from "lucide-react";
import type { Agent, Course, Scholarship, University } from "@/lib/types";
import { universityById } from "@/lib/data/universities";
import { VERIFICATION_LABEL, VERIFICATION_MEANS } from "@/lib/data/agents";
import { countryName, type MatchResult } from "@/lib/matching";
import { money, monthsToText } from "@/lib/format";
import { useApp } from "@/lib/store";
import { Badge, Card, IconButton, Sheet, Disclaimer, LedgerRow } from "@/components/ui";

export function SaveButton({ kind, refId }: { kind: "course" | "university" | "agent" | "scholarship" | "article"; refId: string }) {
  const { isSaved, toggleSave } = useApp();
  const saved = isSaved(kind, refId);
  return (
    <IconButton label={saved ? "Bỏ lưu" : "Lưu lại"} active={saved} onClick={() => toggleSave(kind, refId)}>
      <Bookmark className="h-5 w-5" fill={saved ? "currentColor" : "none"} aria-hidden />
    </IconButton>
  );
}

export function MatchPill({ match }: { match: MatchResult }) {
  const tone = match.band === "best" ? "verify" : match.band === "consider" ? "beam" : "caution";
  const label = match.band === "best" ? "Phù hợp cao" : match.band === "consider" ? "Đáng xem xét" : "Cần cải thiện";
  return (
    <Badge tone={tone}>
      <span className="font-mono">{match.score}</span> · {label}
    </Badge>
  );
}

export function CourseCard({
  course,
  match,
  reason,
  compact,
}: {
  course: Course;
  match: MatchResult;
  reason?: string;
  compact?: boolean;
}) {
  const uni = universityById(course.universityId);
  return (
    <Card as="article" className={`${compact ? "w-[260px] shrink-0 snap-start" : ""} overflow-hidden`}>
      <div className="flex items-start gap-3 p-3.5">
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
            <MatchPill match={match} />
            {course.sponsored && <Badge tone="neutral">Được tài trợ</Badge>}
          </div>
          <Link href={`/courses/${course.id}`} className="block">
            <h3 className="text-[15.5px] font-semibold leading-snug">{course.name}</h3>
          </Link>
          <p className="mt-0.5 text-[13px] text-ink-mute">
            {uni?.name} • {uni?.city}, {countryName(uni?.country)}
          </p>
          <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[12.5px]">
            <div>
              <dt className="text-ink-mute">Học phí/năm</dt>
              <dd className="font-medium">{money(course.tuitionPerYear, course.currency)}</dd>
            </div>
            <div>
              <dt className="text-ink-mute">Thời lượng</dt>
              <dd className="font-medium">{monthsToText(course.durationMonths)}</dd>
            </div>
            <div>
              <dt className="text-ink-mute">IELTS</dt>
              <dd className="font-medium">{course.minIelts || "—"}</dd>
            </div>
            <div>
              <dt className="text-ink-mute">Kỳ gần nhất</dt>
              <dd className="font-medium">{course.intakes[0]}</dd>
            </div>
          </dl>
          {reason && <p className="mt-2 rounded-lg bg-sand-deep px-2.5 py-1.5 text-[12.5px] text-ink-soft">{reason}</p>}
        </div>
        {!compact && <SaveButton kind="course" refId={course.id} />}
      </div>
    </Card>
  );
}

export function UniversityCard({ uni, compact }: { uni: University; compact?: boolean }) {
  const bandLabel = uni.acceptanceBand === "safer" ? "An toàn hơn" : uni.acceptanceBand === "target" ? "Ngang hồ sơ" : "Nhiều thử thách";
  return (
    <Card as="article" className={`${compact ? "w-[240px] shrink-0 snap-start" : ""} overflow-hidden`}>
      <div className="h-16 w-full" style={{ background: `linear-gradient(120deg, ${uni.accent}, ${uni.accent}22)` }} aria-hidden />
      <div className="flex items-start gap-3 p-3.5">
        <div className="min-w-0 flex-1">
          <Link href={`/universities/${uni.id}`}>
            <h3 className="text-[15.5px] font-semibold leading-snug">{uni.name}</h3>
          </Link>
          <p className="mt-0.5 flex items-center gap-1 text-[13px] text-ink-mute">
            <MapPin className="h-3.5 w-3.5" aria-hidden /> {uni.city}, {countryName(uni.country)} • {uni.type}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge tone={uni.acceptanceBand === "safer" ? "verify" : uni.acceptanceBand === "target" ? "beam" : "caution"}>{bandLabel}</Badge>
            <Badge tone="neutral">
              {money(uni.tuitionMin)}–{money(uni.tuitionMax)}
            </Badge>
            {uni.sponsored && <Badge tone="neutral">Được tài trợ</Badge>}
          </div>
        </div>
        {!compact && <SaveButton kind="university" refId={uni.id} />}
      </div>
    </Card>
  );
}

export function VerificationBadge({ agent, withInfo = true }: { agent: Agent; withInfo?: boolean }) {
  const [open, setOpen] = useState(false);
  const tone = agent.verification === "official-partner" ? "verify" : agent.verification === "platform-verified" ? "beam" : agent.verification === "identity-verified" ? "caution" : "risk";
  const Icon = agent.verification === "unverified" ? AlertTriangle : ShieldCheck;
  return (
    <>
      <button
        type="button"
        onClick={withInfo ? () => setOpen(true) : undefined}
        className="text-left"
        aria-label={`${VERIFICATION_LABEL[agent.verification]} — xem nhãn này xác nhận điều gì`}
      >
        <Badge tone={tone} icon={<Icon className="h-3.5 w-3.5" aria-hidden />}>
          {VERIFICATION_LABEL[agent.verification]}
          {withInfo && <HelpCircle className="ml-0.5 h-3.5 w-3.5 opacity-70" aria-hidden />}
        </Badge>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Nhãn này xác nhận điều gì">
        <h3 className="mb-1 text-[16px] font-semibold">{VERIFICATION_LABEL[agent.verification]}</h3>
        <p className="text-[14px] leading-relaxed text-ink-soft">{VERIFICATION_MEANS[agent.verification]}</p>
        <p className="mt-3 text-[13px] text-ink-mute">Lần đối chiếu gần nhất: {agent.lastVerified}</p>
        <div className="mt-4">
          <Disclaimer>
            Nhãn xác minh nói về giấy tờ và danh tính, không nói về kết quả xét tuyển hay visa. Không có đơn vị nào bảo đảm được kết quả này.
          </Disclaimer>
        </div>
      </Sheet>
    </>
  );
}

export function AgentCard({
  agent,
  match,
  compact,
  reason,
}: {
  agent: Agent;
  match?: MatchResult;
  compact?: boolean;
  reason?: string;
}) {
  const { compare, toggleCompare } = useApp();
  const inCompare = compare.includes(agent.id);
  return (
    <Card as="article" className={`${compact ? "w-[268px] shrink-0 snap-start" : ""} p-3.5`}>
      <div className="flex items-start gap-3">
        <div
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl font-display text-[16px] font-semibold text-white"
          style={{ background: agent.accent }}
          aria-hidden
        >
          {agent.name.slice(0, 1)}
        </div>
        <div className="min-w-0 flex-1">
          <Link href={`/agents/${agent.id}`}>
            <h3 className="text-[15.5px] font-semibold leading-snug">{agent.name}</h3>
          </Link>
          <p className="mt-0.5 text-[12.5px] text-ink-mute">
            {agent.city} • {agent.yearsActive} năm hoạt động • {agent.applicationsSupported.toLocaleString("vi-VN")} hồ sơ
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <VerificationBadge agent={agent} />
            {match && <MatchPill match={match} />}
          </div>
        </div>
        {!compact && <SaveButton kind="agent" refId={agent.id} />}
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[12.5px]">
        <div>
          <dt className="text-ink-mute">Đánh giá</dt>
          <dd className="font-medium">
            {agent.rating}/5 · {agent.reviewCount} đánh giá ({Math.round(agent.verifiedReviewShare * 100)}% có hồ sơ xác minh)
          </dd>
        </div>
        <div>
          <dt className="text-ink-mute">Phản hồi</dt>
          <dd className="flex items-center gap-1 font-medium">
            <Clock className="h-3.5 w-3.5" aria-hidden /> ~{agent.responseHours} giờ
          </dd>
        </div>
        <div>
          <dt className="text-ink-mute">Quốc gia</dt>
          <dd className="font-medium">{agent.countries.map(countryName).join(", ")}</dd>
        </div>
        <div>
          <dt className="text-ink-mute">Phí dịch vụ</dt>
          <dd className="font-medium">
            {agent.feeFrom == null
              ? "Chưa công bố"
              : `${(agent.feeFrom / 1_000_000).toFixed(0)}–${((agent.feeTo ?? agent.feeFrom) / 1_000_000).toFixed(0)} triệu`}
            {agent.feeFrom != null && !agent.feeVerified && <span className="text-ink-mute"> (tự khai)</span>}
          </dd>
        </div>
      </dl>

      {reason && <p className="mt-2.5 rounded-lg bg-sand-deep px-2.5 py-1.5 text-[12.5px] text-ink-soft">{reason}</p>}

      <div className="mt-3 flex gap-2">
        <Link
          href={`/agents/${agent.id}`}
          className="min-h-[44px] flex-1 rounded-full border border-line-strong bg-white px-3 text-center text-[14px] font-medium leading-[44px]"
        >
          Xem chi tiết
        </Link>
        <button
          type="button"
          onClick={() => toggleCompare(agent.id)}
          aria-pressed={inCompare}
          className={`min-h-[44px] rounded-full px-3.5 text-[14px] font-medium ${
            inCompare ? "bg-ink text-white" : "border border-line-strong bg-white text-ink-soft"
          }`}
        >
          <Scale className="mr-1 inline h-4 w-4" aria-hidden />
          {inCompare ? "Đã thêm" : "So sánh"}
        </button>
      </div>
    </Card>
  );
}

export function ScholarshipCard({ s, qualify }: { s: Scholarship; qualify?: { ok: boolean; note: string } }) {
  const uni = universityById(s.universityId);
  return (
    <Card as="article" className="p-3.5">
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-caution-50 text-caution-700">
          <Award className="h-5 w-5" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-semibold leading-snug">{s.name}</h3>
          <p className="mt-0.5 text-[12.5px] text-ink-mute">
            {uni?.name} • hạn {s.deadline}
          </p>
          <p className="mt-1.5 text-[14px] font-medium">{s.amount}</p>
          <ul className="mt-1.5 space-y-0.5 text-[12.5px] text-ink-soft">
            {s.criteria.slice(0, 3).map((c) => (
              <li key={c} className="flex gap-1.5">
                <CheckCircle2 className="mt-[2px] h-3.5 w-3.5 shrink-0 text-verify" aria-hidden />
                {c}
              </li>
            ))}
          </ul>
          {qualify && (
            <p className={`mt-2 text-[12.5px] ${qualify.ok ? "text-verify-700" : "text-caution-700"}`}>{qualify.note}</p>
          )}
        </div>
        <SaveButton kind="scholarship" refId={s.id} />
      </div>
    </Card>
  );
}

export function MatchExplanation({ match, showDisclaimer = true }: { match: MatchResult; showDisclaimer?: boolean }) {
  const group = (v: "match" | "improve" | "unknown") => match.criteria.filter((c) => c.verdict === v);
  const Block = ({
    title,
    tone,
    items,
  }: {
    title: string;
    tone: "verify" | "caution" | "neutral";
    items: typeof match.criteria;
  }) =>
    items.length === 0 ? null : (
      <div className="mb-3">
        <h4 className="mb-1 text-[14px] font-semibold">{title}</h4>
        <div className="rounded-xl border border-line bg-white px-3">
          {items.map((c) => (
            <LedgerRow key={c.label} label={c.label} value={c.detail} tone={tone === "neutral" ? "neutral" : tone} meta={`${c.weight}%`} />
          ))}
        </div>
      </div>
    );

  return (
    <div>
      <Block title="Bạn đã đáp ứng" tone="verify" items={group("match")} />
      <Block title="Bạn cần cải thiện" tone="caution" items={group("improve")} />
      <Block title="Còn thiếu thông tin" tone="neutral" items={group("unknown")} />
      {showDisclaimer && (
        <Disclaimer>
          Đây là đánh giá tham khảo dựa trên dữ liệu bạn đã cung cấp. Quyết định cuối cùng thuộc về trường. Nền tảng không bảo đảm kết quả xét tuyển, học bổng, visa hay định cư.
        </Disclaimer>
      )}
    </div>
  );
}

export function StickyBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-x-0 z-30 mx-auto max-w-app border-t border-line bg-white/95 px-4 py-3 backdrop-blur sticky-cta-offset">
      <div className="flex gap-2">{children}</div>
    </div>
  );
}
