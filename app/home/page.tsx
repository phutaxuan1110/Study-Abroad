"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ArrowRight, CalendarClock, Coins, MapPinned, Scale, TrendingUp } from "lucide-react";
import { useApp } from "@/lib/store";
import { profileReadiness, rankedAgents, rankedCourses, countryName } from "@/lib/matching";
import { universities, universityById } from "@/lib/data/universities";
import { courseById, courses } from "@/lib/data/courses";
import { agentById } from "@/lib/data/agents";
import { articles, scholarships } from "@/lib/data/content";
import { AgentCard, CourseCard, ScholarshipCard, UniversityCard } from "@/components/cards";
import { MockDataNote } from "@/components/shell";
import {
  Badge,
  BeamMeter,
  Card,
  Disclaimer,
  EmptyState,
  LinkButton,
  ScrollRow,
  SectionHeader,
  Skeleton,
} from "@/components/ui";
import { daysUntil } from "@/lib/format";

const PLAN = [
  "Hoàn thiện Study Profile",
  "Chọn trường và khoá học",
  "Chọn trung tâm tư vấn",
  "Chuẩn bị tài liệu",
  "Nộp hồ sơ",
  "Theo dõi thư mời",
  "Chuẩn bị visa",
];

export default function HomePage() {
  const { profile, ready, applications, saved, recent } = useApp();
  const readiness = useMemo(() => profileReadiness(profile), [profile]);
  const ranked = useMemo(() => rankedCourses(profile), [profile]);
  const rankedAg = useMemo(() => rankedAgents(profile), [profile]);

  if (!ready) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!profile.completed) {
    return (
      <div className="space-y-4">
        <EmptyState
          title="Chưa có Study Profile"
          body="Trả lời 10 câu hỏi ngắn để trang chủ hiển thị khoá học, trường và trung tâm phù hợp với hồ sơ của bạn."
          action={<LinkButton href="/onboarding">Tạo Study Profile</LinkButton>}
        />
        <SectionHeader eyebrow="Xem trước" title="Khoá học đang được quan tâm" />
        <ul className="space-y-3">
          {courses.slice(0, 3).map((c) => (
            <li key={c.id}>
              <CourseCard course={c} match={ranked.find((r) => r.course.id === c.id)!.match} />
            </li>
          ))}
        </ul>
        <MockDataNote />
      </div>
    );
  }

  const activeApp = applications.find((a) => a.status === "documents") ?? applications[0];
  const activeCourse = activeApp ? courseById(activeApp.courseId) : undefined;
  const stagePos = activeApp ? activeApp.stages.findIndex((s) => s.state === "active") : 0;

  const recommended = ranked.slice(0, 6);
  const featuredUnis = universities
    .filter((u) => profile.countries.includes(u.country))
    .concat(universities)
    .filter((u, i, arr) => arr.findIndex((x) => x.id === u.id) === i)
    .slice(0, 6);
  const verified = rankedAg.filter((a) => a.agent.verification !== "unverified").slice(0, 5);
  const eligible = scholarships
    .map((s) => {
      const gpaOk = !s.minGpa || (profile.gpa ?? 0) >= s.minGpa;
      const ieltsOk = !s.minIelts || (profile.englishScore ?? 0) >= s.minIelts;
      return { s, ok: gpaOk && ieltsOk, note: gpaOk && ieltsOk ? "Hồ sơ hiện tại đáp ứng điều kiện công bố." : `Còn thiếu: ${[!gpaOk ? `GPA ${s.minGpa}` : null, !ieltsOk ? `IELTS ${s.minIelts}` : null].filter(Boolean).join(", ")}` };
    })
    .sort((a, b) => Number(b.ok) - Number(a.ok))
    .slice(0, 4);

  const upcoming = applications
    .flatMap((a) =>
      a.stages
        .filter((s) => s.state === "active" && s.dueDate)
        .map((s) => ({ appId: a.id, label: `${s.name} — ${courseById(a.courseId)?.name ?? ""}`, due: s.dueDate! })),
    )
    .slice(0, 4);

  return (
    <div className="space-y-7">
      {/* Readiness */}
      <Card className="p-4">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p data-mono className="text-ink-mute">
              Hồ sơ của bạn
            </p>
            <h1 className="mt-1 text-[21px] font-semibold leading-tight">
              Đã hoàn thiện {readiness.percent}%
            </h1>
          </div>
          <Badge tone="beam">Kỳ dự kiến: {profile.timeline || "chưa chọn"}</Badge>
        </div>
        <BeamMeter percent={readiness.percent} />
        <div className="mt-3 space-y-1.5 text-[13.5px]">
          <p>
            <span className="text-ink-mute">Việc tiếp theo: </span>
            {readiness.missing[0]?.label ?? activeApp?.nextAction ?? "Chọn khoá học để tạo hồ sơ"}
          </p>
          {activeApp && (
            <p>
              <span className="text-ink-mute">Hạn gần nhất: </span>
              {activeApp.deadline.split("-").reverse().join("/")} ({daysUntil(activeApp.deadline)} ngày)
            </p>
          )}
        </div>
        <div className="mt-3">
          <LinkButton href={readiness.missing[0]?.href ?? "/my-applyboard"} full size="sm">
            Tiếp tục hoàn thiện hồ sơ <ArrowRight className="h-4 w-4" aria-hidden />
          </LinkButton>
        </div>
      </Card>

      {/* Study plan snapshot */}
      <section>
        <SectionHeader eyebrow="Lộ trình" title="Bạn đang ở bước nào" />
        <Card className="p-4">
          <ol className="space-y-0">
            {PLAN.map((p, i) => {
              const state = i < Math.max(1, stagePos) ? "done" : i === Math.max(1, stagePos) ? "active" : "todo";
              return (
                <li key={p} className="flex items-start gap-3 py-1.5">
                  <span
                    className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full font-mono text-[11px] ${
                      state === "done" ? "bg-verify text-white" : state === "active" ? "bg-beam text-white" : "bg-sand-deep text-ink-mute"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className={`text-[14px] ${state === "active" ? "font-semibold" : state === "todo" ? "text-ink-mute" : ""}`}>
                    {p}
                    {state === "active" && <span className="ml-2 text-[12px] font-normal text-beam-700">đang làm</span>}
                  </span>
                </li>
              );
            })}
          </ol>
        </Card>
      </section>

      {/* Recommended */}
      <section>
        <SectionHeader
          eyebrow="Cá nhân hoá"
          title="Đề xuất cho bạn"
          hint={`Dựa trên GPA ${profile.gpa ?? "—"}, IELTS ${profile.englishScore ?? "—"} và ngân sách ${profile.tuitionBudget?.toLocaleString("vi-VN") ?? "—"}/năm.`}
          action={
            <Link href="/explore" className="text-[13.5px] font-medium text-beam-700 underline">
              Xem tất cả
            </Link>
          }
        />
        <ScrollRow label="Khoá học đề xuất">
          {recommended.map(({ course, match }) => (
            <CourseCard key={course.id} course={course} match={match} compact />
          ))}
        </ScrollRow>
      </section>

      {/* Featured universities */}
      <section>
        <SectionHeader eyebrow="Trường học" title="Trường phù hợp lựa chọn của bạn" hint={`Ưu tiên ${profile.countries.map(countryName).join(", ") || "mọi quốc gia"}.`} />
        <ScrollRow label="Trường nổi bật">
          {featuredUnis.map((u) => (
            <UniversityCard key={u.id} uni={u} compact />
          ))}
        </ScrollRow>
      </section>

      {/* Verified agents */}
      <section>
        <SectionHeader
          eyebrow="Trung tâm tư vấn"
          title="Trung tâm đã được xác minh"
          hint="Chỉ hiển thị đơn vị đã qua ít nhất bước xác minh danh tính."
          action={
            <Link href="/agents" className="text-[13.5px] font-medium text-beam-700 underline">
              Tất cả
            </Link>
          }
        />
        <ScrollRow label="Trung tâm đã xác minh">
          {verified.map(({ agent, match }) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              match={match}
              compact
              reason={match.criteria.find((c) => c.verdict === "match")?.detail}
            />
          ))}
        </ScrollRow>
      </section>

      {/* Scholarships */}
      <section>
        <SectionHeader eyebrow="Học bổng" title="Học bổng bạn có thể ứng tuyển" />
        <ul className="space-y-3">
          {eligible.map(({ s, ok, note }) => (
            <li key={s.id}>
              <ScholarshipCard s={s} qualify={{ ok, note }} />
            </li>
          ))}
        </ul>
      </section>

      {/* Compare your options */}
      <section>
        <SectionHeader eyebrow="So sánh" title="So sánh các lựa chọn" hint="Dựa trên những gì bạn vừa xem." />
        <Card className="p-4">
          {recent.length === 0 ? (
            <p className="text-[14px] text-ink-mute">
              Bạn chưa xem chi tiết mục nào. Mở một khoá học hoặc trung tâm, chúng tôi sẽ gợi ý so sánh tại đây.
            </p>
          ) : (
            <ul className="space-y-2">
              {recent.slice(0, 3).map((r) => {
                const label =
                  r.kind === "course" ? courseById(r.refId)?.name : r.kind === "university" ? universityById(r.refId)?.name : agentById(r.refId)?.name;
                const href = r.kind === "course" ? `/courses/${r.refId}` : r.kind === "university" ? `/universities/${r.refId}` : `/agents/${r.refId}`;
                return (
                  <li key={`${r.kind}-${r.refId}`} className="flex items-center justify-between gap-3">
                    <Link href={href} className="text-[14px] font-medium underline decoration-line-strong">
                      {label}
                    </Link>
                    <Badge tone="neutral">{r.kind === "course" ? "Khoá học" : r.kind === "university" ? "Trường" : "Trung tâm"}</Badge>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="mt-3">
            <LinkButton href="/compare/agents" variant="secondary" size="sm" full>
              <Scale className="h-4 w-4" aria-hidden /> Mở bảng so sánh trung tâm
            </LinkButton>
          </div>
        </Card>
      </section>

      {/* Trending */}
      <section>
        <SectionHeader eyebrow="Đang được quan tâm" title="Ngành nhiều người Việt chọn" />
        <div className="flex flex-wrap gap-2">
          {["Information Technology", "Data Science", "Nursing", "Logistics & Supply Chain", "Business"].map((f) => (
            <Link
              key={f}
              href={`/explore?field=${encodeURIComponent(f)}`}
              className="flex min-h-[44px] items-center gap-1.5 rounded-full border border-line-strong bg-white px-3.5 text-[14px]"
            >
              <TrendingUp className="h-4 w-4 text-beam-700" aria-hidden /> {f}
            </Link>
          ))}
        </div>
      </section>

      {/* Destinations */}
      <section>
        <SectionHeader eyebrow="Điểm đến" title="Khám phá theo quốc gia" />
        <div className="grid grid-cols-2 gap-3">
          {(["CA", "AU", "US", "UK", "NZ"] as const).map((c) => {
            const count = courses.filter((co) => universityById(co.universityId)?.country === c).length;
            return (
              <Link key={c} href={`/explore?country=${c}`}>
                <Card className="flex items-center gap-2 p-3.5">
                  <MapPinned className="h-5 w-5 text-beam-700" aria-hidden />
                  <span>
                    <span className="block text-[14.5px] font-semibold">{countryName(c)}</span>
                    <span className="block font-mono text-[11px] text-ink-mute">{count} khoá học</span>
                  </span>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Financial planning */}
      <section>
        <SectionHeader eyebrow="Tài chính" title="Ước tính chi phí năm đầu" />
        <Card className="p-4">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-caution-50 text-caution-700">
              <Coins className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="text-[14px] leading-relaxed">
                Mỗi trang khoá học có bảng dự toán gồm học phí, sinh hoạt, bảo hiểm, phí visa và khoản giảm trừ học bổng.
              </p>
              {activeCourse && (
                <Link href={`/courses/${activeCourse.id}`} className="mt-2 inline-block text-[13.5px] font-medium text-beam-700 underline">
                  Mở dự toán cho {activeCourse.name}
                </Link>
              )}
            </div>
          </div>
          <div className="mt-3">
            <Disclaimer>
              Hải Đăng không giới thiệu sản phẩm vay du học trong bản này. Nếu có, khoản đó sẽ được ghi rõ là sản phẩm tài chính của bên thứ ba.
            </Disclaimer>
          </div>
        </Card>
      </section>

      {/* Upcoming tasks */}
      <section>
        <SectionHeader eyebrow="Việc cần làm" title="Hạn sắp tới" />
        {upcoming.length === 0 ? (
          <EmptyState
            title="Chưa có việc nào đến hạn"
            body="Khi bạn tạo hồ sơ trong My ApplyBoard, các mốc hạn sẽ hiện ở đây."
            action={<LinkButton href="/explore" size="sm">Tìm khoá học</LinkButton>}
            icon={<CalendarClock className="h-5 w-5" aria-hidden />}
          />
        ) : (
          <ul className="space-y-2">
            {upcoming.map((t) => (
              <li key={`${t.appId}-${t.label}`}>
                <Card className="flex items-center justify-between gap-3 p-3.5">
                  <Link href={`/my-applyboard/${t.appId}`} className="text-[14px] font-medium">
                    {t.label}
                  </Link>
                  <Badge tone={daysUntil(t.due) < 14 ? "caution" : "neutral"}>{t.due}</Badge>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Continue */}
      {saved.length > 0 && (
        <section>
          <SectionHeader eyebrow="Tiếp tục" title="Quay lại nơi bạn dừng" />
          <ul className="space-y-2">
            {saved.slice(0, 3).map((s) => {
              const href =
                s.kind === "course" ? `/courses/${s.refId}` : s.kind === "university" ? `/universities/${s.refId}` : s.kind === "agent" ? `/agents/${s.refId}` : "/saved";
              const label =
                s.kind === "course" ? courseById(s.refId)?.name : s.kind === "university" ? universityById(s.refId)?.name : s.kind === "agent" ? agentById(s.refId)?.name : s.refId;
              return (
                <li key={s.id}>
                  <Card className="p-3.5">
                    <Link href={href} className="text-[14px] font-medium">
                      {label}
                    </Link>
                    <p className="font-mono text-[11px] text-ink-mute">Đã lưu {s.savedAt}</p>
                  </Card>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Resources */}
      <section>
        <SectionHeader eyebrow="Tài liệu hướng dẫn" title="Đọc trước khi quyết định" />
        <ul className="space-y-2">
          {articles.slice(0, 4).map((a) => (
            <li key={a.id}>
              <Link href={`/resources/${a.id}`}>
                <Card className="p-3.5">
                  <div className="mb-1 flex items-center gap-2">
                    <Badge tone={a.category === "Cảnh báo" ? "risk" : "neutral"}>{a.category}</Badge>
                    <span className="font-mono text-[11px] text-ink-mute">{a.minutes} phút đọc</span>
                  </div>
                  <p className="text-[14.5px] font-semibold leading-snug">{a.title}</p>
                  <p className="mt-0.5 text-[13px] text-ink-mute">{a.summary}</p>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <MockDataNote />
    </div>
  );
}
