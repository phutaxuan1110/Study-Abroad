"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Search } from "lucide-react";
import type { CountryCode, StudyLevel, StudyProfile } from "@/lib/types";
import { useApp } from "@/lib/store";
import { rankedCourses } from "@/lib/matching";
import { Logo } from "@/components/shell";
import { CourseCard } from "@/components/cards";
import { Badge, Button, Chip, Disclaimer, Field, Input, LinkButton, Select, BeamMeter } from "@/components/ui";

const COUNTRIES: { code: CountryCode; label: string }[] = [
  { code: "CA", label: "Canada" },
  { code: "AU", label: "Australia" },
  { code: "US", label: "Hoa Kỳ" },
  { code: "UK", label: "Vương quốc Anh" },
  { code: "NZ", label: "New Zealand" },
  { code: "KR", label: "Hàn Quốc" },
  { code: "JP", label: "Nhật Bản" },
];

const LEVELS: (StudyLevel | "Chưa quyết định")[] = [
  "High School",
  "Pathway/Foundation",
  "College",
  "Bachelor",
  "Postgraduate Diploma",
  "Master",
  "PhD",
  "English Language",
  "Chưa quyết định",
];

const GOALS = [
  "Nâng cao chuyên môn",
  "Chuyển ngành",
  "Tìm cơ hội việc làm quốc tế",
  "Tìm cơ hội ở lại làm việc sau tốt nghiệp",
  "Theo đuổi nghiên cứu",
  "Trải nghiệm môi trường quốc tế",
  "Mục tiêu khác",
];

const FIELDS = [
  "Business",
  "Information Technology",
  "Engineering",
  "Healthcare",
  "Nursing",
  "Logistics & Supply Chain",
  "Marketing & Communication",
  "Data Science",
  "Education",
  "Hospitality",
  "Design",
  "Social Sciences",
  "Other",
  "Chưa quyết định",
];

const ROLES = ["Học sinh THPT", "Sinh viên", "Người đã tốt nghiệp", "Người đang đi làm", "Phụ huynh tìm hiểu cho con", "Khác"];

const TIMELINES = ["Trong 3 tháng", "3–6 tháng", "6–12 tháng", "Trên 12 tháng", "Chưa quyết định"];

const SUPPORT = [
  "Tôi muốn tự tìm hiểu và tự nộp hồ sơ",
  "Tôi cần agent kiểm tra hồ sơ",
  "Tôi muốn agent đồng hành toàn bộ quy trình",
  "Tôi chưa biết mình cần mức hỗ trợ nào",
];

const TUITION_BANDS = [
  { label: "Dưới 15.000", value: 14000 },
  { label: "15.000 – 25.000", value: 22000 },
  { label: "25.000 – 35.000", value: 30000 },
  { label: "Trên 35.000", value: 42000 },
];

const TOTAL_BANDS = [
  { label: "Dưới 30.000", value: 28000 },
  { label: "30.000 – 50.000", value: 45000 },
  { label: "50.000 – 80.000", value: 65000 },
  { label: "Trên 80.000", value: 95000 },
];

const STEP_TITLES = [
  "Bạn là ai",
  "Quốc gia",
  "Bậc học",
  "Mục tiêu",
  "Ngành học",
  "Học thuật",
  "Tiếng Anh",
  "Tài chính",
  "Thời gian",
  "Mức hỗ trợ",
  "Kết quả",
];

export default function OnboardingPage() {
  const router = useRouter();
  const { profile, setProfile, toast } = useApp();
  const [step, setStep] = useState(0);
  const [fieldQuery, setFieldQuery] = useState("");
  const [local, setLocal] = useState<StudyProfile>(profile);

  const set = (p: Partial<StudyProfile>) => setLocal((s) => ({ ...s, ...p }));
  const toggle = <K extends "countries" | "goals" | "fields">(key: K, value: string) =>
    setLocal((s) => {
      const arr = s[key] as string[];
      const next = arr.includes(value) ? arr.filter((x) => x !== value) : [...arr, value];
      return { ...s, [key]: next } as StudyProfile;
    });

  const total = STEP_TITLES.length;
  const percent = Math.round(((step + 1) / total) * 100);
  const you = local.forChild ? "con bạn" : "bạn";

  const finish = () => {
    setProfile({ ...local, completed: true });
    toast("Đã tạo Study Profile", "success");
    router.push("/home");
  };

  const results = useMemo(() => {
    const p = { ...local, completed: true };
    const ranked = rankedCourses(p);
    return {
      best: ranked.filter((r) => r.match.band === "best").slice(0, 3),
      consider: ranked.filter((r) => r.match.band === "consider").slice(0, 3),
      improve: ranked.filter((r) => r.match.band === "improve").slice(0, 2),
      p,
    };
  }, [local]);

  const Why = ({ children }: { children: React.ReactNode }) => (
    <p className="mb-4 text-[13px] leading-relaxed text-ink-mute">{children}</p>
  );

  const body = () => {
    switch (step) {
      case 0:
        return (
          <>
            <h1 className="mb-1 text-[24px] font-semibold leading-tight">Ai sẽ đi du học?</h1>
            <Why>Câu trả lời này quyết định cách gọi trong toàn bộ ứng dụng và những câu hỏi tiếp theo.</Why>
            <div className="flex flex-wrap gap-2">
              {ROLES.map((r) => (
                <Chip
                  key={r}
                  selected={local.role === r}
                  onClick={() => set({ role: r, forChild: r.startsWith("Phụ huynh") })}
                >
                  {r}
                </Chip>
              ))}
            </div>
            <div className="mt-5">
              <Field label={local.forChild ? "Tên con bạn (hoặc cách bạn muốn được gọi)" : "Tên bạn"} htmlFor="name" hint="Dùng để cá nhân hoá lời chào, không bắt buộc.">
                <Input id="name" value={local.name} onChange={(e) => set({ name: e.target.value })} placeholder="Ví dụ: Minh" />
              </Field>
            </div>
          </>
        );
      case 1:
        return (
          <>
            <h1 className="mb-1 text-[24px] font-semibold leading-tight">{local.forChild ? "Con bạn" : "Bạn"} muốn học ở đâu?</h1>
            <Why>Chọn nhiều quốc gia để so sánh chi phí và điều kiện đầu vào giữa các hướng.</Why>
            <div className="flex flex-wrap gap-2">
              {COUNTRIES.map((c) => (
                <Chip key={c.code} selected={local.countries.includes(c.code)} onClick={() => toggle("countries", c.code)}>
                  {c.label}
                </Chip>
              ))}
              <Chip selected={local.undecidedCountry} onClick={() => set({ undecidedCountry: !local.undecidedCountry })}>
                Chưa quyết định
              </Chip>
            </div>
          </>
        );
      case 2:
        return (
          <>
            <h1 className="mb-1 text-[24px] font-semibold leading-tight">Bậc học dự kiến</h1>
            <Why>Bậc học quyết định yêu cầu đầu vào, thời lượng và mức học phí trong phần đề xuất.</Why>
            <div className="flex flex-wrap gap-2">
              {LEVELS.map((l) => (
                <Chip key={l} selected={local.level === l} onClick={() => set({ level: l })}>
                  {l}
                </Chip>
              ))}
            </div>
          </>
        );
      case 3:
        return (
          <>
            <h1 className="mb-1 text-[24px] font-semibold leading-tight">Mục tiêu của {you}</h1>
            <Why>Mục tiêu ảnh hưởng đến cách sắp xếp khoá học và thông tin sau tốt nghiệp được hiển thị.</Why>
            <div className="flex flex-wrap gap-2">
              {GOALS.map((g) => (
                <Chip key={g} selected={local.goals.includes(g)} onClick={() => toggle("goals", g)}>
                  {g}
                </Chip>
              ))}
            </div>
            <div className="mt-4">
              <Disclaimer>
                Nền tảng cung cấp thông tin về quy định làm việc sau tốt nghiệp, nhưng không tư vấn và không cam kết khả năng định cư.
              </Disclaimer>
            </div>
          </>
        );
      case 4: {
        const filtered = FIELDS.filter((f) => f.toLowerCase().includes(fieldQuery.toLowerCase()));
        return (
          <>
            <h1 className="mb-1 text-[24px] font-semibold leading-tight">Ngành học quan tâm</h1>
            <Why>Chọn tối đa ba ngành để đề xuất không bị loãng. Bạn có thể đổi sau.</Why>
            <div className="relative mb-3">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" aria-hidden />
              <Input
                value={fieldQuery}
                onChange={(e) => setFieldQuery(e.target.value)}
                placeholder="Tìm ngành"
                aria-label="Tìm ngành học"
                className="pl-9"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {filtered.map((f) => (
                <Chip key={f} selected={local.fields.includes(f)} onClick={() => toggle("fields", f)}>
                  {f}
                </Chip>
              ))}
              {filtered.length === 0 && <p className="text-[14px] text-ink-mute">Không có ngành nào khớp “{fieldQuery}”.</p>}
            </div>
          </>
        );
      }
      case 5:
        return (
          <>
            <h1 className="mb-1 text-[24px] font-semibold leading-tight">Hồ sơ học thuật</h1>
            <Why>GPA và bậc học hiện tại là hai yếu tố nặng nhất trong đánh giá điều kiện đầu vào (25%).</Why>
            <Field label="Trình độ hiện tại" htmlFor="cur">
              <Select id="cur" value={local.currentLevel} onChange={(e) => set({ currentLevel: e.target.value })}>
                <option value="">Chọn trình độ</option>
                {["Học sinh THPT", "Tốt nghiệp THPT", "Đang học cao đẳng/đại học", "Cử nhân", "Thạc sĩ"].map((x) => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Trường đã/đang học" htmlFor="school">
              <Input id="school" value={local.school} onChange={(e) => set({ school: e.target.value })} placeholder="Ví dụ: Đại học Cần Thơ" />
            </Field>
            <Field label="GPA (thang 10)" htmlFor="gpa" hint="Nếu trường dùng thang 4, hãy nhân với 2,5 để ước lượng.">
              <Input
                id="gpa"
                type="number"
                inputMode="decimal"
                step="0.1"
                min="0"
                max="10"
                disabled={local.gpaUnknown}
                value={local.gpa ?? ""}
                onChange={(e) => set({ gpa: e.target.value === "" ? null : Number(e.target.value) })}
              />
            </Field>
            <label className="mb-4 flex min-h-[44px] items-center gap-2 text-[14px]">
              <input
                type="checkbox"
                checked={local.gpaUnknown}
                onChange={(e) => set({ gpaUnknown: e.target.checked, gpa: e.target.checked ? null : local.gpa })}
                className="h-5 w-5 rounded border-line-strong"
              />
              Tôi chưa có thông tin chính xác
            </label>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Năm tốt nghiệp" htmlFor="year">
                <Input id="year" inputMode="numeric" value={local.gradYear} onChange={(e) => set({ gradYear: e.target.value })} placeholder="2021" />
              </Field>
              <Field label="Số năm kinh nghiệm" htmlFor="work">
                <Input
                  id="work"
                  type="number"
                  min="0"
                  max="40"
                  value={local.workYears}
                  onChange={(e) => set({ workYears: Number(e.target.value) })}
                />
              </Field>
            </div>
            <Field label="Chuyên ngành chính" htmlFor="major">
              <Input id="major" value={local.major} onChange={(e) => set({ major: e.target.value })} placeholder="Ví dụ: Kỹ thuật máy tính" />
            </Field>
          </>
        );
      case 6:
        return (
          <>
            <h1 className="mb-1 text-[24px] font-semibold leading-tight">Trình độ tiếng Anh</h1>
            <Why>Chiếm 20% trong đánh giá. Chưa thi vẫn xem được đề xuất, phần thiếu sẽ hiện trong nhóm “còn thiếu thông tin”.</Why>
            <div className="mb-4 flex flex-wrap gap-2">
              {(["IELTS", "TOEFL", "PTE", "Duolingo", "Chưa thi", "Đang chuẩn bị"] as const).map((t) => (
                <Chip key={t} selected={local.englishTest === t} onClick={() => set({ englishTest: t })}>
                  {t}
                </Chip>
              ))}
            </div>
            {["IELTS", "TOEFL", "PTE", "Duolingo"].includes(local.englishTest) && (
              <div className="grid grid-cols-2 gap-3">
                <Field label="Điểm tổng" htmlFor="score" hint="Điểm sẽ được quy đổi về thang IELTS để so sánh.">
                  <Input
                    id="score"
                    type="number"
                    step="0.5"
                    inputMode="decimal"
                    value={local.englishScore ?? ""}
                    onChange={(e) => set({ englishScore: e.target.value === "" ? null : Number(e.target.value) })}
                  />
                </Field>
                <Field label="Ngày thi" htmlFor="edate">
                  <Input id="edate" value={local.englishDate} onChange={(e) => set({ englishDate: e.target.value })} placeholder="12/2025" />
                </Field>
              </div>
            )}
          </>
        );
      case 7:
        return (
          <>
            <h1 className="mb-1 text-[24px] font-semibold leading-tight">Ngân sách</h1>
            <Why>Chỉ cần chọn khoảng. Ngân sách chiếm 20% trong đánh giá và dùng để lọc khoá học vượt khả năng chi trả.</Why>
            <p className="mb-2 text-[14px] font-medium">Học phí mỗi năm (đơn vị tiền của nước đến)</p>
            <div className="mb-4 flex flex-wrap gap-2">
              {TUITION_BANDS.map((b) => (
                <Chip key={b.label} selected={local.tuitionBudget === b.value} onClick={() => set({ tuitionBudget: b.value })}>
                  {b.label}
                </Chip>
              ))}
            </div>
            <p className="mb-2 text-[14px] font-medium">Tổng ngân sách dự kiến cho toàn bộ khoá</p>
            <div className="mb-4 flex flex-wrap gap-2">
              {TOTAL_BANDS.map((b) => (
                <Chip key={b.label} selected={local.totalBudget === b.value} onClick={() => set({ totalBudget: b.value })}>
                  {b.label}
                </Chip>
              ))}
            </div>
            <label className="mb-3 flex min-h-[44px] items-center gap-2 text-[14px]">
              <input
                type="checkbox"
                checked={local.needScholarship}
                onChange={(e) => set({ needScholarship: e.target.checked })}
                className="h-5 w-5 rounded border-line-strong"
              />
              Tôi cần học bổng để đi được
            </label>
            {local.needScholarship && (
              <Field label="Mức học bổng tối thiểu mong muốn" htmlFor="minsch">
                <Input
                  id="minsch"
                  type="number"
                  inputMode="numeric"
                  value={local.minScholarship || ""}
                  onChange={(e) => set({ minScholarship: Number(e.target.value) })}
                  placeholder="4000"
                />
              </Field>
            )}
            <Field label="Nguồn tài chính" htmlFor="fund">
              <Select id="fund" value={local.fundingSource} onChange={(e) => set({ fundingSource: e.target.value })}>
                <option value="">Chọn nguồn</option>
                {["Gia đình hỗ trợ", "Tiết kiệm cá nhân", "Vay ngân hàng", "Tài trợ/học bổng", "Chưa xác định"].map((x) => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
              </Select>
            </Field>
            <Disclaimer>
              Thông tin tài chính chỉ được lưu trên thiết bị của bạn trong bản demo và dùng để tính mức phù hợp ngân sách. Bạn kiểm soát việc chia sẻ với trung tâm nào trong phần Hồ sơ.
            </Disclaimer>
          </>
        );
      case 8:
        return (
          <>
            <h1 className="mb-1 text-[24px] font-semibold leading-tight">Thời gian nhập học dự kiến</h1>
            <Why>Dùng để cảnh báo hạn nộp và xếp kỳ nhập học gần nhất lên trước.</Why>
            <div className="flex flex-wrap gap-2">
              {TIMELINES.map((t) => (
                <Chip key={t} selected={local.timeline === t} onClick={() => set({ timeline: t })}>
                  {t}
                </Chip>
              ))}
            </div>
          </>
        );
      case 9:
        return (
          <>
            <h1 className="mb-1 text-[24px] font-semibold leading-tight">Mức hỗ trợ mong muốn</h1>
            <Why>Quyết định cách nền tảng đề xuất trung tâm tư vấn, và bạn có thể tự nộp hồ sơ nếu muốn.</Why>
            <div className="flex flex-col gap-2">
              {SUPPORT.map((s) => (
                <Chip key={s} selected={local.supportLevel === s} onClick={() => set({ supportLevel: s })} className="text-left">
                  {s}
                </Chip>
              ))}
            </div>
          </>
        );
      default:
        return (
          <>
            <h1 className="mb-1 text-[24px] font-semibold leading-tight">Study Profile của {local.name || "bạn"}</h1>
            <p className="mb-4 text-[13px] text-ink-mute">Bạn có thể chỉnh mọi câu trả lời trong phần Hồ sơ.</p>
            <div className="mb-4 rounded-2xl border border-line bg-white p-4 shadow-card">
              <BeamMeter percent={Math.min(100, 40 + local.fields.length * 8 + (local.gpa ? 15 : 0) + (local.englishScore ? 15 : 0) + (local.tuitionBudget ? 10 : 0))} label="Mức sẵn sàng hồ sơ" />
              <dl className="mt-4 grid grid-cols-2 gap-3 text-[13px]">
                {[
                  ["Quốc gia ưu tiên", local.countries.length ? local.countries.join(", ") : "Chưa chọn"],
                  ["Bậc học", String(local.level)],
                  ["Ngành học", local.fields.length ? local.fields.slice(0, 2).join(", ") : "Chưa chọn"],
                  ["Ngân sách/năm", local.tuitionBudget ? local.tuitionBudget.toLocaleString("vi-VN") : "Chưa chọn"],
                  ["Thời gian", local.timeline || "Chưa chọn"],
                  ["Mức hỗ trợ", local.supportLevel || "Chưa chọn"],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-ink-mute">{k}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {[
              { title: "Phù hợp nhất", items: results.best, tone: "verify" as const },
              { title: "Đáng xem xét", items: results.consider, tone: "beam" as const },
              { title: "Cần cải thiện hồ sơ", items: results.improve, tone: "caution" as const },
            ].map((g) => (
              <section key={g.title} className="mb-5">
                <div className="mb-2 flex items-center gap-2">
                  <h2 className="text-[17px] font-semibold">{g.title}</h2>
                  <Badge tone={g.tone}>{g.items.length}</Badge>
                </div>
                {g.items.length === 0 ? (
                  <p className="text-[13.5px] text-ink-mute">Chưa có khoá học nào trong nhóm này với dữ liệu hiện tại.</p>
                ) : (
                  <ul className="space-y-3">
                    {g.items.map(({ course, match }) => (
                      <li key={course.id}>
                        <CourseCard course={course} match={match} />
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </>
        );
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col pad-top">
      <header className="sticky top-0 z-20 border-b border-line bg-sand/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between">
          <Logo compact />
          <span data-mono className="text-ink-mute">
            Bước {step + 1}/{total} · {STEP_TITLES[step]}
          </span>
          <Link href="/home" className="text-[13px] font-medium text-beam-700 underline">
            Lưu và tiếp tục sau
          </Link>
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-sand-deep">
          <div
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Tiến độ onboarding"
            className="h-full rounded-full bg-beam transition-[width] duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      </header>

      <div className="flex-1 px-5 py-5">{body()}</div>

      <div className="sticky bottom-0 border-t border-line bg-white px-4 py-3 pad-bottom">
        {step < total - 1 ? (
          <div className="flex gap-2">
            <Button variant="secondary" size="md" onClick={() => (step === 0 ? router.push("/") : setStep(step - 1))} className="px-4">
              <ArrowLeft className="h-4 w-4" aria-hidden />
              <span className="sr-only">Quay lại</span>
            </Button>
            <Button variant="ghost" onClick={() => setStep(step + 1)}>
              Bỏ qua
            </Button>
            <Button full onClick={() => setStep(step + 1)}>
              Tiếp tục <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <Button full onClick={finish}>
              Xem lộ trình của tôi
            </Button>
            <div className="flex gap-2">
              <Button variant="secondary" full onClick={() => setStep(step - 1)}>
                Sửa câu trả lời
              </Button>
              <Button
                variant="secondary"
                full
                onClick={() => {
                  setProfile({ ...local, completed: true });
                  router.push("/explore");
                }}
              >
                Khám phá chương trình
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
