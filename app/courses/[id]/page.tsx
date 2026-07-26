"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CalendarClock, Clock, GraduationCap, MapPin, Scale } from "lucide-react";
import { courseById } from "@/lib/data/courses";
import { universityById } from "@/lib/data/universities";
import { scholarshipById } from "@/lib/data/content";
import { partnerAgents, courseMatch, relatedCourses, countryName } from "@/lib/matching";
import { useApp } from "@/lib/store";
import { money, monthsToText } from "@/lib/format";
import { CourseCard, MatchExplanation, MatchPill, SaveButton, StickyBar } from "@/components/cards";
import {
  Badge,
  Button,
  Card,
  Disclaimer,
  EmptyState,
  Field,
  LedgerRow,
  LinkButton,
  Select,
  SectionHeader,
  Sheet,
} from "@/components/ui";

export default function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { profile, toggleCompare, compare, trackRecent, createApplication, toast } = useApp();
  const course = courseById(id);
  const [eligibilityOpen, setEligibilityOpen] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);
  const [intake, setIntake] = useState(course?.intakes[0] ?? "");
  const [mode, setMode] = useState<"self" | "agent">("agent");
  const [agentId, setAgentId] = useState("");
  const [scholarshipPick, setScholarshipPick] = useState("0");

  useEffect(() => {
    if (course) trackRecent("course", course.id);
  }, [course, trackRecent]);

  if (!course) {
    return (
      <EmptyState
        title="Không tìm thấy khoá học"
        body="Khoá học này không có trong dữ liệu demo. Hãy quay lại danh sách để chọn khoá khác."
        action={<LinkButton href="/courses" size="sm">Về danh sách khoá học</LinkButton>}
      />
    );
  }

  const uni = universityById(course.universityId)!;
  const match = courseMatch(course, profile);
  const related = relatedCourses(course, profile);
  const uniAgents = partnerAgents(uni.id);
  const totalTuition = Math.round((course.tuitionPerYear * course.durationMonths) / 12);
  const feeSum = course.otherFees.reduce((s, f) => s + f.amount, 0);
  const scholarshipValue = Number(scholarshipPick);
  const firstYear = course.tuitionPerYear + course.livingCostPerYear + feeSum - scholarshipValue;

  const availableScholarships = course.scholarshipIds.map(scholarshipById).filter(Boolean);

  return (
    <div className="pb-24">
      <button onClick={() => router.back()} className="mb-3 flex min-h-[44px] items-center gap-1.5 text-[14px] text-ink-soft">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Quay lại
      </button>

      {/* Hero */}
      <Card className="overflow-hidden">
        <div className="h-2 w-full" style={{ background: uni.accent }} aria-hidden />
        <div className="p-4">
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            <MatchPill match={match} />
            <Badge tone="neutral">{course.level}</Badge>
            {availableScholarships.length > 0 && <Badge tone="caution">Có học bổng</Badge>}
            {course.sponsored && <Badge tone="neutral">Được tài trợ</Badge>}
          </div>
          <h1 className="text-[23px] font-semibold leading-tight">{course.name}</h1>
          <Link href={`/universities/${uni.id}`} className="mt-1 block text-[14px] font-medium text-beam-700 underline">
            {uni.name}
          </Link>
          <p className="mt-0.5 flex items-center gap-1 text-[13px] text-ink-mute">
            <MapPin className="h-3.5 w-3.5" aria-hidden /> {uni.city}, {countryName(uni.country)}
          </p>

          <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-[13px]">
            {[
              ["Bằng cấp", course.level],
              ["Thời lượng", monthsToText(course.durationMonths)],
              ["Kỳ nhập học", course.intakes.join(" · ")],
              ["Học phí/năm", money(course.tuitionPerYear, course.currency)],
              ["Tổng học phí dự kiến", money(totalTuition, course.currency)],
              ["Hình thức", course.studyMode === "Hybrid" ? "Kết hợp" : "Tại trường"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-ink-mute">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 flex gap-2">
            <SaveButton kind="course" refId={course.id} />
            <Button variant="secondary" size="sm" onClick={() => router.push(`/universities/${uni.id}`)} className="flex-1">
              Xem trường
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setEligibilityOpen(true)} className="flex-1">
              Kiểm tra điều kiện
            </Button>
          </div>
        </div>
      </Card>

      {/* Match explanation */}
      <section className="mt-6">
        <SectionHeader eyebrow="Vì sao phù hợp" title={`Điểm phù hợp ${match.score}/100`} hint="Trọng số hiển thị bên phải mỗi dòng." />
        <MatchExplanation match={match} />
      </section>

      {/* Detail sections */}
      <section className="mt-6 space-y-3">
        <SectionHeader eyebrow="Chi tiết chương trình" title="Thông tin chương trình" />
        <Card className="p-4">
          <h3 className="mb-1.5 text-[15px] font-semibold">Tổng quan</h3>
          <p className="text-[14px] leading-relaxed text-ink-soft">{course.overview}</p>
        </Card>
        <Card className="p-4">
          <h3 className="mb-1.5 text-[15px] font-semibold">Điều kiện đầu vào</h3>
          <div className="-mx-1">
            <LedgerRow label="GPA tối thiểu" value={`${course.minGpa}/10`} tone={(profile.gpa ?? 0) >= course.minGpa ? "verify" : "caution"} />
            <LedgerRow
              label="Tiếng Anh"
              value={`IELTS ${course.minIelts} hoặc tương đương`}
              tone={(profile.englishScore ?? 0) >= course.minIelts ? "verify" : "caution"}
            />
            <LedgerRow
              label="Kinh nghiệm làm việc"
              value={course.workExperienceYears ? `${course.workExperienceYears} năm` : "Không yêu cầu"}
              tone={profile.workYears >= course.workExperienceYears ? "verify" : "caution"}
            />
            <LedgerRow label="Bậc học trước" value={course.level === "Master" ? "Cử nhân hoặc tương đương" : "Tốt nghiệp THPT hoặc tương đương"} />
          </div>
        </Card>
        <Card className="p-4">
          <h3 className="mb-1.5 text-[15px] font-semibold">Cấu trúc học phần</h3>
          <ol className="space-y-1.5 text-[14px] text-ink-soft">
            {course.curriculum.map((c, i) => (
              <li key={c} className="flex gap-2">
                <span className="font-mono text-[12px] text-ink-mute">{String(i + 1).padStart(2, "0")}</span> {c}
              </li>
            ))}
          </ol>
        </Card>
        <Card className="p-4">
          <h3 className="mb-1.5 text-[15px] font-semibold">Học phí và các khoản khác</h3>
          <div className="-mx-1">
            <LedgerRow label="Học phí mỗi năm" value={money(course.tuitionPerYear, course.currency)} tone="beam" />
            {course.otherFees.map((f) => (
              <LedgerRow key={f.label} label={f.label} value={money(f.amount, course.currency)} />
            ))}
            <LedgerRow label="Sinh hoạt ước tính/năm" value={money(course.livingCostPerYear, course.currency)} />
          </div>
        </Card>
        <Card className="p-4">
          <h3 className="mb-1.5 text-[15px] font-semibold">Học bổng của chương trình</h3>
          {availableScholarships.length === 0 ? (
            <p className="text-[14px] text-ink-mute">Chương trình này chưa có học bổng riêng trong dữ liệu demo. Xem học bổng chung của trường.</p>
          ) : (
            <ul className="space-y-2">
              {availableScholarships.map((s) => (
                <li key={s!.id} className="rounded-xl border border-line px-3 py-2.5">
                  <p className="text-[14px] font-medium">{s!.name}</p>
                  <p className="text-[13px] text-ink-mute">
                    {s!.amount} • hạn {s!.deadline}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="p-4">
          <h3 className="mb-1.5 text-[15px] font-semibold">Cơ hội nghề nghiệp</h3>
          <ul className="flex flex-wrap gap-1.5">
            {course.careers.map((c) => (
              <li key={c}>
                <Badge tone="beam">{c}</Badge>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[13.5px] leading-relaxed text-ink-soft">{course.postStudy}</p>
        </Card>
        <Card className="p-4">
          <h3 className="mb-1.5 text-[15px] font-semibold">Tài liệu cần chuẩn bị</h3>
          <ul className="space-y-1 text-[14px] text-ink-soft">
            {course.requiredDocuments.map((d) => (
              <li key={d}>• {d}</li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-3 text-[13px]">
            <span className="flex items-center gap-1">
              <CalendarClock className="h-4 w-4 text-ink-mute" aria-hidden /> Hạn nộp {course.applicationDeadline}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4 text-ink-mute" aria-hidden /> Xử lý ~{course.processingWeeks} tuần
            </span>
          </div>
        </Card>
        <Card className="p-4">
          <h3 className="mb-1.5 text-[15px] font-semibold">Campus và vị trí</h3>
          <p className="text-[14px] text-ink-soft">
            {uni.campus} • {uni.city}, {countryName(uni.country)}. {uni.accommodation}
          </p>
        </Card>
        <Card className="p-4">
          <h3 className="mb-2 text-[15px] font-semibold">Câu hỏi thường gặp</h3>
          <ul className="space-y-2">
            {course.faq.map((f) => (
              <li key={f.q}>
                <details className="rounded-xl bg-sand px-3 py-2.5">
                  <summary className="cursor-pointer text-[14px] font-medium">{f.q}</summary>
                  <p className="mt-1.5 text-[13.5px] text-ink-soft">{f.a}</p>
                </details>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      {/* Cost estimator */}
      <section className="mt-6">
        <SectionHeader eyebrow="Dự toán" title="Chi phí năm đầu" hint="Con số ước tính theo dữ liệu demo, chưa gồm vé máy bay." />
        <Card className="p-4">
          <Field label="Giả định học bổng" htmlFor="sch">
            <Select id="sch" value={scholarshipPick} onChange={(e) => setScholarshipPick(e.target.value)}>
              <option value="0">Không có học bổng</option>
              {availableScholarships.map((s) => (
                <option key={s!.id} value={String(s!.amountValue)}>
                  {s!.name} — {s!.amount}
                </option>
              ))}
            </Select>
          </Field>
          <div className="-mx-1">
            <LedgerRow label="Học phí năm đầu" value={money(course.tuitionPerYear, course.currency)} tone="beam" />
            <LedgerRow label="Sinh hoạt" value={money(course.livingCostPerYear, course.currency)} />
            {course.otherFees.map((f) => (
              <LedgerRow key={f.label} label={f.label} value={money(f.amount, course.currency)} />
            ))}
            <LedgerRow label="Giảm trừ học bổng" value={scholarshipValue ? `− ${money(scholarshipValue, course.currency)}` : "—"} tone={scholarshipValue ? "verify" : "neutral"} />
          </div>
          <div className="mt-3 flex items-baseline justify-between rounded-xl bg-ink px-3.5 py-3 text-white">
            <span className="text-[14px]">Tổng năm đầu</span>
            <span className="font-mono text-[18px] font-semibold">{money(firstYear, course.currency)}</span>
          </div>
          {profile.totalBudget != null && (
            <p className={`mt-2 text-[13px] ${firstYear <= profile.totalBudget ? "text-verify-700" : "text-caution-700"}`}>
              {firstYear <= profile.totalBudget
                ? `Nằm trong tổng ngân sách ${profile.totalBudget.toLocaleString("vi-VN")} bạn đã khai.`
                : `Cao hơn tổng ngân sách ${profile.totalBudget.toLocaleString("vi-VN")} khoảng ${Math.round((firstYear / profile.totalBudget - 1) * 100)}%.`}
            </p>
          )}
        </Card>
      </section>

      {/* Related */}
      <section className="mt-6">
        <SectionHeader eyebrow="Lựa chọn khác" title="Khoá học liên quan" hint="Mỗi đề xuất kèm một dòng giải thích lý do." />
        <ul className="space-y-3">
          {related.map((r) => (
            <li key={r.course.id}>
              <CourseCard course={r.course} match={r.match} reason={r.reason} />
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-6">
        <Disclaimer>
          Toàn bộ số liệu học phí, điều kiện và học bổng ở trên là dữ liệu mô phỏng phục vụ demo, không phải thông báo chính thức của trường.
        </Disclaimer>
      </div>

      {/* Sticky CTA above bottom nav */}
      <StickyBar>
        <Button variant="secondary" size="sm" onClick={() => toggleCompare(uniAgents[0]?.id ?? "")} className="shrink-0 px-3" disabled={!uniAgents[0]}>
          <Scale className="h-4 w-4" aria-hidden />
          <span className="sr-only">Thêm trung tâm đối tác vào so sánh</span>
        </Button>
        <Button size="sm" full onClick={() => setApplyOpen(true)}>
          <GraduationCap className="h-4 w-4" aria-hidden /> Bắt đầu nộp hồ sơ
        </Button>
      </StickyBar>

      {/* Eligibility sheet */}
      <Sheet
        open={eligibilityOpen}
        onClose={() => setEligibilityOpen(false)}
        title="Kiểm tra điều kiện"
        footer={
          <div className="flex gap-2">
            <LinkButton href="/messages" variant="secondary" size="sm" full>
              Hỏi trung tâm về kết quả
            </LinkButton>
            <Button size="sm" full onClick={() => { setEligibilityOpen(false); setApplyOpen(true); }}>
              Tạo hồ sơ
            </Button>
          </div>
        }
      >
        <p className="mb-3 text-[14px] text-ink-soft">
          So sánh Study Profile của bạn với điều kiện công bố của {course.name}.
        </p>
        <MatchExplanation match={match} />
        <h3 className="mb-1.5 mt-4 text-[15px] font-semibold">Việc cần làm</h3>
        <ul className="space-y-1.5 text-[14px] text-ink-soft">
          {match.criteria
            .filter((c) => c.verdict !== "match")
            .map((c) => (
              <li key={c.label} className="rounded-xl bg-sand px-3 py-2">
                {c.verdict === "unknown" ? `Bổ sung thông tin: ${c.label.toLowerCase()}.` : actionFor(c.label, course.minIelts, course.minGpa)}
              </li>
            ))}
          {match.criteria.every((c) => c.verdict === "match") && <li>Hồ sơ hiện tại đáp ứng toàn bộ điều kiện công bố.</li>}
        </ul>
      </Sheet>

      {/* Create application sheet */}
      <Sheet
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        title="Tạo hồ sơ mới"
        footer={
          <Button
            full
            size="sm"
            onClick={() => {
              if (mode === "agent" && !agentId) {
                toast("Chọn một trung tâm hoặc chuyển sang tự nộp", "warn");
                return;
              }
              const newId = createApplication({ courseId: course.id, intake, mode, agentId: mode === "agent" ? agentId : undefined });
              setApplyOpen(false);
              router.push(`/my-applyboard/${newId}`);
            }}
          >
            Tạo hồ sơ
          </Button>
        }
      >
        <Field label="Khoá học" htmlFor="ap-course">
          <input id="ap-course" readOnly value={course.name} className="min-h-[48px] w-full rounded-xl border border-line bg-sand px-3.5 text-[15px]" />
        </Field>
        <Field label="Kỳ nhập học" htmlFor="ap-intake">
          <Select id="ap-intake" value={intake} onChange={(e) => setIntake(e.target.value)}>
            {course.intakes.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Cách nộp hồ sơ" htmlFor="ap-mode">
          <Select id="ap-mode" value={mode} onChange={(e) => setMode(e.target.value as "self" | "agent")}>
            <option value="agent">Nộp cùng trung tâm đã xác minh</option>
            <option value="self">Tự nộp hồ sơ</option>
          </Select>
        </Field>
        {mode === "agent" && (
          <Field label="Chọn trung tâm" htmlFor="ap-agent" hint={`${uniAgents.length} trung tâm trong dữ liệu demo có hỗ trợ ${uni.shortName}.`}>
            <Select id="ap-agent" value={agentId} onChange={(e) => setAgentId(e.target.value)}>
              <option value="">Chọn trung tâm</option>
              {uniAgents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} — {a.verification === "official-partner" ? "đối tác chính thức" : a.verification === "platform-verified" ? "đã xác minh" : "xác minh danh tính"}
                </option>
              ))}
            </Select>
          </Field>
        )}
        <h3 className="mb-1.5 mt-2 text-[15px] font-semibold">Checklist sẽ được tạo</h3>
        <ul className="mb-3 space-y-1 text-[13.5px] text-ink-soft">
          {course.requiredDocuments.map((d) => (
            <li key={d}>• {d}</li>
          ))}
        </ul>
        <Disclaimer>Bạn kiểm soát việc chia sẻ từng tài liệu. Có thể thu hồi quyền truy cập của trung tâm bất cứ lúc nào trong phần Hồ sơ.</Disclaimer>
      </Sheet>
    </div>
  );
}

function actionFor(label: string, minIelts: number, minGpa: number) {
  if (label.includes("tiếng Anh")) return `Nâng điểm tiếng Anh lên tối thiểu IELTS ${minIelts}.`;
  if (label.includes("học thuật")) return `Bổ sung bảng điểm mới nhất, hoặc chọn chương trình có yêu cầu GPA thấp hơn ${minGpa}/10.`;
  if (label.includes("Ngân sách")) return "Xem lại ngân sách, hoặc lọc khoá học có học bổng để giảm chi phí.";
  if (label.includes("Ngành")) return "Nếu bạn thực sự muốn ngành này, hãy thêm nó vào Study Profile để đề xuất chính xác hơn.";
  if (label.includes("Quốc gia")) return "Thêm quốc gia này vào Study Profile nếu bạn đang cân nhắc.";
  return `Xem lại: ${label.toLowerCase()}.`;
}
