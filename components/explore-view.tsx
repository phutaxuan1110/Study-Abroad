"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import type { CountryCode, StudyLevel } from "@/lib/types";
import { courses, FIELDS, LEVELS } from "@/lib/data/courses";
import { universities, universityById } from "@/lib/data/universities";
import { agents } from "@/lib/data/agents";
import { useApp } from "@/lib/store";
import { agentMatch, countryName, courseMatch } from "@/lib/matching";
import { AgentCard, CourseCard, UniversityCard } from "@/components/cards";
import { Badge, Button, Card, Chip, EmptyState, Field, Select, SectionHeader, Sheet, Tabs } from "@/components/ui";

type Tab = "courses" | "universities" | "agents";

const COUNTRY_LIST: CountryCode[] = ["CA", "AU", "US", "UK", "NZ", "KR", "JP"];

interface Filters {
  country: string;
  city: string;
  level: string;
  field: string;
  tuitionMax: string;
  intake: string;
  durationMax: string;
  mode: string;
  ieltsMax: string;
  scholarship: boolean;
  workExp: string;
  uniType: string;
  band: string;
  campus: string;
  verifiedOnly: boolean;
  serviceType: string;
  language: string;
  feeMax: string;
  ratingMin: string;
  responseMax: string;
  onlineOnly: boolean;
}

const emptyFilters: Filters = {
  country: "",
  city: "",
  level: "",
  field: "",
  tuitionMax: "",
  intake: "",
  durationMax: "",
  mode: "",
  ieltsMax: "",
  scholarship: false,
  workExp: "",
  uniType: "",
  band: "",
  campus: "",
  verifiedOnly: false,
  serviceType: "",
  language: "",
  feeMax: "",
  ratingMin: "",
  responseMax: "",
  onlineOnly: false,
};

export function ExploreView({ initialTab = "courses" }: { initialTab?: Tab }) {
  const params = useSearchParams();
  const { profile } = useApp();
  const [tab, setTab] = useState<Tab>((params.get("tab") as Tab) || initialTab);
  const [q, setQ] = useState(params.get("q") ?? "");
  const [sort, setSort] = useState("match");
  const [open, setOpen] = useState(false);
  const [f, setF] = useState<Filters>({
    ...emptyFilters,
    country: params.get("country") ?? "",
    field: params.get("field") ?? "",
  });

  const set = (p: Partial<Filters>) => setF((s) => ({ ...s, ...p }));
  const activeCount = Object.entries(f).filter(([, v]) => (typeof v === "boolean" ? v : v !== "")).length;

  const term = q.trim().toLowerCase();

  const courseResults = useMemo(() => {
    const list = courses
      .filter((c) => {
        const uni = universityById(c.universityId)!;
        if (term && !`${c.name} ${c.field} ${uni.name}`.toLowerCase().includes(term)) return false;
        if (f.country && uni.country !== f.country) return false;
        if (f.city && uni.city !== f.city) return false;
        if (f.level && c.level !== f.level) return false;
        if (f.field && c.field !== f.field) return false;
        if (f.tuitionMax && c.tuitionPerYear > Number(f.tuitionMax)) return false;
        if (f.intake && !c.intakes.includes(f.intake)) return false;
        if (f.durationMax && c.durationMonths > Number(f.durationMax)) return false;
        if (f.mode && c.studyMode !== f.mode) return false;
        if (f.ieltsMax && c.minIelts > Number(f.ieltsMax)) return false;
        if (f.scholarship && c.scholarshipIds.length === 0) return false;
        if (f.workExp === "none" && c.workExperienceYears > 0) return false;
        if (f.workExp === "required" && c.workExperienceYears === 0) return false;
        return true;
      })
      .map((c) => ({ course: c, match: courseMatch(c, profile) }));
    return list.sort((a, b) =>
      sort === "tuition-asc"
        ? a.course.tuitionPerYear - b.course.tuitionPerYear
        : sort === "tuition-desc"
          ? b.course.tuitionPerYear - a.course.tuitionPerYear
          : sort === "duration"
            ? a.course.durationMonths - b.course.durationMonths
            : b.match.score - a.match.score,
    );
  }, [term, f, sort, profile]);

  const uniResults = useMemo(() => {
    const list = universities.filter((u) => {
      if (term && !`${u.name} ${u.city}`.toLowerCase().includes(term)) return false;
      if (f.country && u.country !== f.country) return false;
      if (f.city && u.city !== f.city) return false;
      if (f.uniType && u.type !== f.uniType) return false;
      if (f.tuitionMax && u.tuitionMin > Number(f.tuitionMax)) return false;
      if (f.band && u.acceptanceBand !== f.band) return false;
      if (f.campus && u.campus !== f.campus) return false;
      if (f.intake && !u.intakes.includes(f.intake)) return false;
      return true;
    });
    return list.sort((a, b) =>
      sort === "tuition-asc" ? a.tuitionMin - b.tuitionMin : sort === "tuition-desc" ? b.tuitionMax - a.tuitionMax : a.name.localeCompare(b.name),
    );
  }, [term, f, sort]);

  const agentResults = useMemo(() => {
    const list = agents
      .filter((a) => {
        if (term && !`${a.name} ${a.city} ${a.fields.join(" ")}`.toLowerCase().includes(term)) return false;
        if (f.verifiedOnly && a.verification === "unverified") return false;
        if (f.country && !a.countries.includes(f.country as CountryCode)) return false;
        if (f.level && !a.levels.includes(f.level as StudyLevel)) return false;
        if (f.field && !a.fields.includes(f.field)) return false;
        if (f.city && a.city !== f.city) return false;
        if (f.serviceType && !a.serviceType.includes(f.serviceType as (typeof a.serviceType)[number])) return false;
        if (f.language && !a.languages.includes(f.language)) return false;
        if (f.feeMax && (a.feeFrom == null || a.feeFrom > Number(f.feeMax))) return false;
        if (f.ratingMin && a.rating < Number(f.ratingMin)) return false;
        if (f.responseMax && a.responseHours > Number(f.responseMax)) return false;
        if (f.onlineOnly && !a.consultationModes.includes("Online")) return false;
        return true;
      })
      .map((a) => ({ agent: a, match: agentMatch(a, profile) }));
    return list.sort((x, y) =>
      sort === "rating"
        ? y.agent.rating - x.agent.rating
        : sort === "response"
          ? x.agent.responseHours - y.agent.responseHours
          : sort === "fee"
            ? (x.agent.feeFrom ?? Infinity) - (y.agent.feeFrom ?? Infinity)
            : y.match.score - x.match.score,
    );
  }, [term, f, sort, profile]);

  const cities = Array.from(new Set(tab === "agents" ? agents.map((a) => a.city) : universities.map((u) => u.city))).sort();
  const intakes = Array.from(new Set(courses.flatMap((c) => c.intakes))).sort();

  const sortOptions =
    tab === "agents"
      ? [
          { v: "match", l: "Mức phù hợp" },
          { v: "rating", l: "Đánh giá cao nhất" },
          { v: "response", l: "Phản hồi nhanh nhất" },
          { v: "fee", l: "Phí thấp nhất" },
        ]
      : tab === "universities"
        ? [
            { v: "name", l: "Tên A–Z" },
            { v: "tuition-asc", l: "Học phí thấp trước" },
            { v: "tuition-desc", l: "Học phí cao trước" },
          ]
        : [
            { v: "match", l: "Mức phù hợp" },
            { v: "tuition-asc", l: "Học phí thấp trước" },
            { v: "tuition-desc", l: "Học phí cao trước" },
            { v: "duration", l: "Thời lượng ngắn nhất" },
          ];

  const count = tab === "courses" ? courseResults.length : tab === "universities" ? uniResults.length : agentResults.length;

  return (
    <div>
      <SectionHeader eyebrow="Tìm kiếm" title="Khám phá lựa chọn" hint="Bộ lọc hoạt động trên toàn bộ dữ liệu mô phỏng." />

      <div className="mb-3 flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Tìm theo tên, ngành, thành phố"
          aria-label="Tìm trong danh sách"
          className="min-h-[48px] flex-1 rounded-xl border border-line-strong bg-white px-3.5 text-[15px]"
        />
        <Button variant="secondary" onClick={() => setOpen(true)} className="shrink-0 px-4">
          <SlidersHorizontal className="h-4 w-4" aria-hidden />
          Lọc {activeCount > 0 && <span className="font-mono">{activeCount}</span>}
        </Button>
      </div>

      <div className="mb-3">
        <Tabs
          idPrefix="explore"
          value={tab}
          onChange={(k) => setTab(k as Tab)}
          tabs={[
            { key: "courses", label: "Khoá học", count: courseResults.length },
            { key: "universities", label: "Trường", count: uniResults.length },
            { key: "agents", label: "Trung tâm", count: agentResults.length },
          ]}
        />
      </div>

      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-mute">{count} kết quả</p>
        <label className="flex items-center gap-2 text-[13px] text-ink-mute">
          Sắp xếp
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sắp xếp kết quả"
            className="min-h-[40px] rounded-lg border border-line-strong bg-white px-2 text-[13.5px] text-ink"
          >
            {sortOptions.map((o) => (
              <option key={o.v} value={o.v}>
                {o.l}
              </option>
            ))}
          </select>
        </label>
      </div>

      {activeCount > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {Object.entries(f)
            .filter(([, v]) => (typeof v === "boolean" ? v : v !== ""))
            .map(([k, v]) => (
              <button
                key={k}
                onClick={() => set({ [k]: typeof v === "boolean" ? false : "" } as Partial<Filters>)}
                className="flex min-h-[36px] items-center gap-1 rounded-full bg-ink px-3 text-[12.5px] text-white"
              >
                {labelFor(k)}: {typeof v === "boolean" ? "có" : displayValue(k, String(v))}
                <X className="h-3.5 w-3.5" aria-hidden />
              </button>
            ))}
          <button onClick={() => setF(emptyFilters)} className="min-h-[36px] rounded-full border border-line-strong bg-white px-3 text-[12.5px]">
            Xoá tất cả
          </button>
        </div>
      )}

      <div id={`explore-panel-${tab}`} role="tabpanel" aria-labelledby={`explore-tab-${tab}`}>
        {count === 0 ? (
          <EmptyState
            title="Không có kết quả khớp bộ lọc"
            body="Thử bỏ một điều kiện, hoặc nới ngân sách và yêu cầu tiếng Anh."
            action={<Button size="sm" onClick={() => setF(emptyFilters)}>Xoá bộ lọc</Button>}
          />
        ) : tab === "courses" ? (
          <ul className="space-y-3">
            {courseResults.map(({ course, match }) => (
              <li key={course.id}>
                <CourseCard course={course} match={match} />
              </li>
            ))}
          </ul>
        ) : tab === "universities" ? (
          <ul className="space-y-3">
            {uniResults.map((u) => (
              <li key={u.id}>
                <UniversityCard uni={u} />
              </li>
            ))}
          </ul>
        ) : (
          <ul className="space-y-3">
            {agentResults.map(({ agent, match }) => (
              <li key={agent.id}>
                <AgentCard agent={agent} match={match} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Bộ lọc"
        footer={
          <div className="flex gap-2">
            <Button variant="secondary" full onClick={() => setF(emptyFilters)}>
              Đặt lại
            </Button>
            <Button full onClick={() => setOpen(false)}>
              Xem {count} kết quả
            </Button>
          </div>
        }
      >
        <Field label="Quốc gia" htmlFor="fl-country">
          <Select id="fl-country" value={f.country} onChange={(e) => set({ country: e.target.value })}>
            <option value="">Tất cả</option>
            {COUNTRY_LIST.map((c) => (
              <option key={c} value={c}>
                {countryName(c)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Thành phố" htmlFor="fl-city">
          <Select id="fl-city" value={f.city} onChange={(e) => set({ city: e.target.value })}>
            <option value="">Tất cả</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </Field>

        {tab !== "universities" && (
          <>
            <Field label="Bậc học" htmlFor="fl-level">
              <Select id="fl-level" value={f.level} onChange={(e) => set({ level: e.target.value })}>
                <option value="">Tất cả</option>
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Ngành học" htmlFor="fl-field">
              <Select id="fl-field" value={f.field} onChange={(e) => set({ field: e.target.value })}>
                <option value="">Tất cả</option>
                {FIELDS.map((x) => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
              </Select>
            </Field>
          </>
        )}

        {tab === "courses" && (
          <>
            <Field label="Học phí tối đa mỗi năm" htmlFor="fl-tuition">
              <Select id="fl-tuition" value={f.tuitionMax} onChange={(e) => set({ tuitionMax: e.target.value })}>
                <option value="">Không giới hạn</option>
                {["15000", "20000", "25000", "30000", "40000"].map((v) => (
                  <option key={v} value={v}>
                    Đến {Number(v).toLocaleString("vi-VN")}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Kỳ nhập học" htmlFor="fl-intake">
              <Select id="fl-intake" value={f.intake} onChange={(e) => set({ intake: e.target.value })}>
                <option value="">Tất cả</option>
                {intakes.map((i) => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Thời lượng tối đa" htmlFor="fl-dur">
              <Select id="fl-dur" value={f.durationMax} onChange={(e) => set({ durationMax: e.target.value })}>
                <option value="">Tất cả</option>
                <option value="12">Đến 12 tháng</option>
                <option value="18">Đến 18 tháng</option>
                <option value="24">Đến 24 tháng</option>
                <option value="48">Đến 4 năm</option>
              </Select>
            </Field>
            <Field label="Hình thức học" htmlFor="fl-mode">
              <Select id="fl-mode" value={f.mode} onChange={(e) => set({ mode: e.target.value })}>
                <option value="">Tất cả</option>
                <option value="On campus">Tại trường</option>
                <option value="Hybrid">Kết hợp</option>
              </Select>
            </Field>
            <Field label="Yêu cầu tiếng Anh tối đa" htmlFor="fl-ielts">
              <Select id="fl-ielts" value={f.ieltsMax} onChange={(e) => set({ ieltsMax: e.target.value })}>
                <option value="">Tất cả</option>
                {["5.5", "6.0", "6.5", "7.0"].map((v) => (
                  <option key={v} value={v}>
                    IELTS đến {v}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Kinh nghiệm làm việc" htmlFor="fl-work">
              <Select id="fl-work" value={f.workExp} onChange={(e) => set({ workExp: e.target.value })}>
                <option value="">Tất cả</option>
                <option value="none">Không yêu cầu</option>
                <option value="required">Có yêu cầu</option>
              </Select>
            </Field>
            <label className="mb-4 flex min-h-[44px] items-center gap-2 text-[14px]">
              <input type="checkbox" checked={f.scholarship} onChange={(e) => set({ scholarship: e.target.checked })} className="h-5 w-5 rounded" />
              Chỉ khoá có học bổng
            </label>
          </>
        )}

        {tab === "universities" && (
          <>
            <Field label="Loại trường" htmlFor="fl-type">
              <Select id="fl-type" value={f.uniType} onChange={(e) => set({ uniType: e.target.value })}>
                <option value="">Tất cả</option>
                {["Public", "Private", "College", "Polytechnic"].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Mức cạnh tranh" htmlFor="fl-band">
              <Select id="fl-band" value={f.band} onChange={(e) => set({ band: e.target.value })}>
                <option value="">Tất cả</option>
                <option value="safer">An toàn hơn</option>
                <option value="target">Ngang hồ sơ</option>
                <option value="ambitious">Nhiều thử thách</option>
              </Select>
            </Field>
            <Field label="Kiểu campus" htmlFor="fl-campus">
              <Select id="fl-campus" value={f.campus} onChange={(e) => set({ campus: e.target.value })}>
                <option value="">Tất cả</option>
                {["Urban", "Suburban", "Multi-campus"].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Học phí khởi điểm tối đa" htmlFor="fl-utuition">
              <Select id="fl-utuition" value={f.tuitionMax} onChange={(e) => set({ tuitionMax: e.target.value })}>
                <option value="">Không giới hạn</option>
                {["16000", "20000", "25000", "30000"].map((v) => (
                  <option key={v} value={v}>
                    Đến {Number(v).toLocaleString("vi-VN")}
                  </option>
                ))}
              </Select>
            </Field>
          </>
        )}

        {tab === "agents" && (
          <>
            <label className="mb-4 flex min-h-[44px] items-center gap-2 text-[14px]">
              <input type="checkbox" checked={f.verifiedOnly} onChange={(e) => set({ verifiedOnly: e.target.checked })} className="h-5 w-5 rounded" />
              Chỉ đơn vị đã xác minh
            </label>
            <Field label="Loại dịch vụ" htmlFor="fl-service">
              <Select id="fl-service" value={f.serviceType} onChange={(e) => set({ serviceType: e.target.value })}>
                <option value="">Tất cả</option>
                {["Tư vấn chọn trường", "Nộp hồ sơ", "Hỗ trợ visa", "Luyện IELTS", "Định hướng nghề"].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Ngôn ngữ" htmlFor="fl-lang">
              <Select id="fl-lang" value={f.language} onChange={(e) => set({ language: e.target.value })}>
                <option value="">Tất cả</option>
                {["Tiếng Việt", "English"].map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Phí dịch vụ khởi điểm tối đa" htmlFor="fl-fee">
              <Select id="fl-fee" value={f.feeMax} onChange={(e) => set({ feeMax: e.target.value })}>
                <option value="">Tất cả</option>
                {["10000000", "15000000", "20000000", "25000000"].map((v) => (
                  <option key={v} value={v}>
                    Đến {(Number(v) / 1_000_000).toFixed(0)} triệu
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Đánh giá tối thiểu" htmlFor="fl-rating">
              <Select id="fl-rating" value={f.ratingMin} onChange={(e) => set({ ratingMin: e.target.value })}>
                <option value="">Tất cả</option>
                {["3.5", "4.0", "4.5"].map((v) => (
                  <option key={v} value={v}>
                    Từ {v}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Thời gian phản hồi tối đa" htmlFor="fl-resp">
              <Select id="fl-resp" value={f.responseMax} onChange={(e) => set({ responseMax: e.target.value })}>
                <option value="">Tất cả</option>
                {["4", "8", "12", "24"].map((v) => (
                  <option key={v} value={v}>
                    Trong {v} giờ
                  </option>
                ))}
              </Select>
            </Field>
            <label className="mb-2 flex min-h-[44px] items-center gap-2 text-[14px]">
              <input type="checkbox" checked={f.onlineOnly} onChange={(e) => set({ onlineOnly: e.target.checked })} className="h-5 w-5 rounded" />
              Có tư vấn trực tuyến
            </label>
          </>
        )}
      </Sheet>

      {tab === "agents" && (
        <Card className="mt-4 p-3.5">
          <p className="text-[13px] leading-relaxed text-ink-soft">
            Danh sách không được sắp xếp theo mức phí trả cho nền tảng. Mục “Được tài trợ” luôn được ghi nhãn trực tiếp trên thẻ.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(["official-partner", "platform-verified", "identity-verified", "unverified"] as const).map((v) => (
              <Badge key={v} tone={v === "official-partner" ? "verify" : v === "platform-verified" ? "beam" : v === "identity-verified" ? "caution" : "risk"}>
                {agents.filter((a) => a.verification === v).length} đơn vị
              </Badge>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

function labelFor(k: string) {
  const map: Record<string, string> = {
    country: "Quốc gia",
    city: "Thành phố",
    level: "Bậc học",
    field: "Ngành",
    tuitionMax: "Học phí tối đa",
    intake: "Kỳ nhập học",
    durationMax: "Thời lượng",
    mode: "Hình thức",
    ieltsMax: "IELTS tối đa",
    scholarship: "Có học bổng",
    workExp: "Kinh nghiệm",
    uniType: "Loại trường",
    band: "Cạnh tranh",
    campus: "Campus",
    verifiedOnly: "Đã xác minh",
    serviceType: "Dịch vụ",
    language: "Ngôn ngữ",
    feeMax: "Phí tối đa",
    ratingMin: "Đánh giá từ",
    responseMax: "Phản hồi trong",
    onlineOnly: "Trực tuyến",
  };
  return map[k] ?? k;
}

function displayValue(k: string, v: string) {
  if (k === "country") return countryName(v);
  if (k === "feeMax") return `${(Number(v) / 1_000_000).toFixed(0)} triệu`;
  if (k === "tuitionMax") return Number(v).toLocaleString("vi-VN");
  if (k === "responseMax") return `${v} giờ`;
  if (k === "durationMax") return `${v} tháng`;
  return v;
}
