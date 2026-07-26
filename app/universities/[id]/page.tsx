"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, MapPin, Star } from "lucide-react";
import { universities, universityById } from "@/lib/data/universities";
import { coursesByUniversity, LEVELS } from "@/lib/data/courses";
import { scholarships } from "@/lib/data/content";
import { agentMatch, countryName, courseMatch, partnerAgents, relatedUniversities } from "@/lib/matching";
import { VERIFICATION_LABEL } from "@/lib/data/agents";
import { useApp } from "@/lib/store";
import { money } from "@/lib/format";
import { AgentCard, CourseCard, SaveButton, ScholarshipCard, StickyBar, VerificationBadge } from "@/components/cards";
import { Badge, Button, Card, Disclaimer, EmptyState, LedgerRow, LinkButton, SectionHeader, Select, Tabs } from "@/components/ui";

export default function UniversityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { profile, trackRecent } = useApp();
  const uni = universityById(id);
  const [level, setLevel] = useState("");
  const [tab, setTab] = useState("courses");

  useEffect(() => {
    if (uni) trackRecent("university", uni.id);
  }, [uni, trackRecent]);

  const related = useMemo(() => (uni ? relatedUniversities(uni, universities) : null), [uni]);

  if (!uni || !related) {
    return (
      <EmptyState
        title="Không tìm thấy trường"
        body="Trường này không có trong dữ liệu demo."
        action={<LinkButton href="/universities" size="sm">Về danh sách trường</LinkButton>}
      />
    );
  }

  const all = coursesByUniversity(uni.id);
  const list = all.filter((c) => !level || c.level === level);
  const uniScholarships = scholarships.filter((s) => s.universityId === uni.id);
  const agentsHere = partnerAgents(uni.id);

  return (
    <div className="pb-24">
      <button onClick={() => router.back()} className="mb-3 flex min-h-[44px] items-center gap-1.5 text-[14px] text-ink-soft">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Quay lại
      </button>

      <Card className="overflow-hidden">
        <div className="h-28 w-full" style={{ background: `linear-gradient(130deg, ${uni.accent}, ${uni.accent}33)` }} aria-hidden />
        <div className="p-4">
          <div className="-mt-10 mb-2 grid h-14 w-14 place-items-center rounded-2xl border border-line bg-white font-display text-[20px] font-semibold" style={{ color: uni.accent }}>
            {uni.shortName.slice(0, 2)}
          </div>
          <h1 className="text-[23px] font-semibold leading-tight">{uni.name}</h1>
          <p className="mt-1 flex items-center gap-1 text-[13.5px] text-ink-mute">
            <MapPin className="h-4 w-4" aria-hidden /> {uni.city}, {countryName(uni.country)} • {uni.type}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {uni.ranking && (
              <Badge tone="beam" icon={<Star className="h-3.5 w-3.5" aria-hidden />}>
                {uni.ranking}
              </Badge>
            )}
            <Badge tone={uni.acceptanceBand === "safer" ? "verify" : uni.acceptanceBand === "target" ? "beam" : "caution"}>
              {uni.acceptanceBand === "safer" ? "An toàn hơn so với hồ sơ của bạn" : uni.acceptanceBand === "target" ? "Ngang hồ sơ của bạn" : "Nhiều thử thách hơn"}
            </Badge>
            {uni.sponsored && <Badge tone="neutral">Được tài trợ</Badge>}
          </div>
          <div className="mt-4 flex gap-2">
            <SaveButton kind="university" refId={uni.id} />
            <Button variant="secondary" size="sm" className="flex-1" onClick={() => setTab("courses")}>
              Xem khoá học ({all.length})
            </Button>
            <Button variant="secondary" size="sm" className="flex-1" onClick={() => setTab("agents")}>
              Trung tâm đối tác ({agentsHere.length})
            </Button>
          </div>
        </div>
      </Card>

      <section className="mt-6">
        <SectionHeader eyebrow="Tổng quan" title="Về trường" />
        <Card className="p-4">
          <p className="text-[14px] leading-relaxed text-ink-soft">{uni.overview}</p>
          <div className="mt-3 -mx-1">
            {uni.keyFacts.map((k) => (
              <LedgerRow key={k.label} label={k.label} value={k.value} />
            ))}
            <LedgerRow label="Thành lập" value={String(uni.founded)} />
            <LedgerRow label="Sinh viên" value={uni.students.toLocaleString("vi-VN")} />
            <LedgerRow label="Học phí" value={`${money(uni.tuitionMin)}–${money(uni.tuitionMax)}`} tone="beam" />
            <LedgerRow label="Kỳ nhập học" value={uni.intakes.join(" · ")} />
          </div>
        </Card>
      </section>

      <div className="mt-6">
        <Tabs
          idPrefix="uni"
          value={tab}
          onChange={setTab}
          tabs={[
            { key: "courses", label: "Khoá học", count: all.length },
            { key: "agents", label: "Trung tâm đối tác", count: agentsHere.length },
            { key: "life", label: "Học bổng & đời sống" },
          ]}
        />
      </div>

      <div id={`uni-panel-${tab}`} role="tabpanel" aria-labelledby={`uni-tab-${tab}`} className="mt-4">
        {tab === "courses" && (
          <>
            <div className="mb-3">
              <Select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Lọc theo bậc học">
                <option value="">Tất cả bậc học</option>
                {LEVELS.filter((l) => all.some((c) => c.level === l)).map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </Select>
            </div>
            {list.length === 0 ? (
              <EmptyState title="Không có khoá học ở bậc này" body="Chọn bậc học khác để xem chương trình còn lại." />
            ) : (
              <ul className="space-y-3">
                {list.map((c) => (
                  <li key={c.id}>
                    <CourseCard course={c} match={courseMatch(c, profile)} />
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {tab === "agents" && (
          <>
            <Card className="mb-3 p-3.5">
              <h3 className="mb-2 text-[14.5px] font-semibold">Bốn mức xác minh khác nhau</h3>
              <div className="-mx-1">
                <LedgerRow label={VERIFICATION_LABEL["official-partner"]} value="Có văn bản hợp tác với trường" tone="verify" />
                <LedgerRow label={VERIFICATION_LABEL["platform-verified"]} value="Giấy phép, danh tính, văn phòng" tone="beam" />
                <LedgerRow label={VERIFICATION_LABEL["identity-verified"]} value="Chỉ giấy phép và danh tính" tone="caution" />
                <LedgerRow label={VERIFICATION_LABEL["unverified"]} value="Thông tin do đơn vị tự khai" tone="risk" />
              </div>
              <p className="mt-2 text-[12.5px] text-ink-mute">Bốn mức này không được gộp thành một nhãn chung.</p>
            </Card>
            {agentsHere.length === 0 ? (
              <EmptyState
                title="Chưa có trung tâm đối tác"
                body="Bạn vẫn có thể tự nộp hồ sơ, hoặc xem toàn bộ trung tâm đã xác minh."
                action={<LinkButton href="/agents" size="sm">Xem trung tâm</LinkButton>}
              />
            ) : (
              <ul className="space-y-3">
                {agentsHere.map((a) => (
                  <li key={a.id}>
                    <AgentCard
                      agent={a}
                      match={agentMatch(a, profile)}
                      reason={a.officialPartnerOf.includes(uni.id) ? `Đối tác chính thức của ${uni.shortName}, có văn bản hợp tác đã đối chiếu.` : `Hỗ trợ nộp hồ sơ vào ${uni.shortName}, chưa đối chiếu văn bản hợp tác.`}
                    />
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {tab === "life" && (
          <div className="space-y-3">
            <Card className="p-4">
              <h3 className="mb-1.5 text-[15px] font-semibold">Điều kiện tuyển sinh chung</h3>
              <p className="text-[14px] text-ink-soft">
                Yêu cầu cụ thể theo từng chương trình. Khoảng GPA phổ biến {uni.acceptanceBand === "safer" ? "5.5–6.5" : uni.acceptanceBand === "target" ? "6.5–7.2" : "7.2–8.0"} trên thang 10.
              </p>
            </Card>
            {uniScholarships.length > 0 && (
              <>
                <SectionHeader title="Học bổng" />
                <ul className="space-y-3">
                  {uniScholarships.map((s) => (
                    <li key={s.id}>
                      <ScholarshipCard s={s} />
                    </li>
                  ))}
                </ul>
              </>
            )}
            <Card className="p-4">
              <h3 className="mb-1.5 text-[15px] font-semibold">Hỗ trợ sinh viên</h3>
              <ul className="space-y-1 text-[14px] text-ink-soft">
                {uni.support.map((s) => (
                  <li key={s}>• {s}</li>
                ))}
              </ul>
            </Card>
            <Card className="p-4">
              <h3 className="mb-1.5 text-[15px] font-semibold">Nhà ở</h3>
              <p className="text-[14px] text-ink-soft">{uni.accommodation}</p>
            </Card>
            <Card className="p-4">
              <h3 className="mb-1.5 text-[15px] font-semibold">Kết quả sau tốt nghiệp</h3>
              <p className="text-[14px] text-ink-soft">{uni.graduateOutcome}</p>
            </Card>
            <Card className="p-4">
              <h3 className="mb-1.5 text-[15px] font-semibold">Sinh viên nói gì</h3>
              <p className="text-[14px] text-ink-soft">
                Dữ liệu demo chưa có đánh giá sinh viên cho trường này. Khi có, mỗi đánh giá sẽ ghi rõ kỳ học và trạng thái xác minh.
              </p>
            </Card>
            <Card className="p-4">
              <h3 className="mb-2 text-[15px] font-semibold">Câu hỏi thường gặp</h3>
              <ul className="space-y-2">
                {uni.faq.map((f) => (
                  <li key={f.q}>
                    <details className="rounded-xl bg-sand px-3 py-2.5">
                      <summary className="cursor-pointer text-[14px] font-medium">{f.q}</summary>
                      <p className="mt-1.5 text-[13.5px] text-ink-soft">{f.a}</p>
                    </details>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        )}
      </div>

      <section className="mt-6">
        <SectionHeader eyebrow="Trường liên quan" title="Ba nhóm để cân bằng danh sách" hint="Chia theo mức cạnh tranh so với hồ sơ của bạn." />
        {(
          [
            ["An toàn hơn", related.safer],
            ["Tương đương", related.similar],
            ["Nhiều thử thách", related.ambitious],
          ] as const
        ).map(([title, items]) => (
          <div key={title} className="mb-4">
            <h3 data-mono className="mb-2 text-ink-mute">
              {title}
            </h3>
            <ul className="space-y-2">
              {items.map((u) => (
                <li key={u.id}>
                  <Card className="flex items-center justify-between gap-3 p-3.5">
                    <div>
                      <a href={`/universities/${u.id}`} className="text-[14.5px] font-medium">
                        {u.name}
                      </a>
                      <p className="font-mono text-[11px] text-ink-mute">
                        {u.city} · {money(u.tuitionMin)}–{money(u.tuitionMax)}
                      </p>
                    </div>
                    <Badge tone="neutral">{countryName(u.country)}</Badge>
                  </Card>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <div className="mt-4">
        <Disclaimer>Thông tin trường trong bản demo là dữ liệu mô phỏng, không lấy từ hệ thống của trường.</Disclaimer>
      </div>

      <StickyBar>
        <Button variant="secondary" size="sm" className="flex-1" onClick={() => setTab("agents")}>
          Trung tâm đối tác
        </Button>
        <Button size="sm" className="flex-1" onClick={() => setTab("courses")}>
          Xem khoá học
        </Button>
      </StickyBar>
    </div>
  );
}
