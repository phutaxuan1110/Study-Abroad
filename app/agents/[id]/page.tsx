"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, Check, Clock, Flag, MessageSquare, Scale, Star, ThumbsUp } from "lucide-react";
import { agentById, VERIFICATION_LABEL, VERIFICATION_MEANS } from "@/lib/data/agents";
import { universityById } from "@/lib/data/universities";
import { reviewsByAgent } from "@/lib/data/content";
import { agentMatch, countryName, relatedAgents } from "@/lib/matching";
import { useApp } from "@/lib/store";
import { MatchExplanation, SaveButton, StickyBar, VerificationBadge } from "@/components/cards";
import {
  Badge,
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

export default function AgentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { profile, compare, toggleCompare, trackRecent, bookConsultation, conversations, toast } = useApp();
  const agent = agentById(id);
  const [tab, setTab] = useState("verify");
  const [reviewSort, setReviewSort] = useState("recent");
  const [reviewCountry, setReviewCountry] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const [slot, setSlot] = useState("29/07/2026 10:00");
  const [mode, setMode] = useState("Trực tuyến (Google Meet)");
  const [reported, setReported] = useState(false);

  useEffect(() => {
    if (agent) trackRecent("agent", agent.id);
  }, [agent, trackRecent]);

  const reviews = useMemo(() => {
    if (!agent) return [];
    let list = reviewsByAgent(agent.id);
    if (reviewCountry) list = list.filter((r) => r.destination === reviewCountry);
    if (verifiedOnly) list = list.filter((r) => r.verifiedApplication);
    return [...list].sort((a, b) =>
      reviewSort === "high" ? b.rating - a.rating : reviewSort === "low" ? a.rating - b.rating : b.date.localeCompare(a.date),
    );
  }, [agent, reviewCountry, verifiedOnly, reviewSort]);

  if (!agent) {
    return (
      <EmptyState
        title="Không tìm thấy trung tâm"
        body="Đơn vị này không có trong dữ liệu demo."
        action={<LinkButton href="/agents" size="sm">Về danh sách trung tâm</LinkButton>}
      />
    );
  }

  const match = agentMatch(agent, profile);
  const inCompare = compare.includes(agent.id);
  const conversation = conversations.find((c) => c.agentId === agent.id);

  return (
    <div className="pb-24">
      <button onClick={() => router.back()} className="mb-3 flex min-h-[44px] items-center gap-1.5 text-[14px] text-ink-soft">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Quay lại
      </button>

      <Card className="p-4">
        <div className="flex items-start gap-3">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl font-display text-[22px] font-semibold text-white" style={{ background: agent.accent }} aria-hidden>
            {agent.name.slice(0, 1)}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-[21px] font-semibold leading-tight">{agent.name}</h1>
            <p className="mt-0.5 text-[13.5px] text-ink-mute">{agent.tagline}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <VerificationBadge agent={agent} />
              <Badge tone="neutral" icon={<Star className="h-3.5 w-3.5" aria-hidden />}>
                {agent.rating}/5 · {agent.reviewCount} đánh giá
              </Badge>
              <Badge tone={agent.responseHours <= 8 ? "verify" : "caution"} icon={<Clock className="h-3.5 w-3.5" aria-hidden />}>
                ~{agent.responseHours} giờ
              </Badge>
            </div>
          </div>
          <SaveButton kind="agent" refId={agent.id} />
        </div>

        <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[13px]">
          <div>
            <dt className="text-ink-mute">Địa điểm</dt>
            <dd className="font-medium">{agent.offices.join(", ")}</dd>
          </div>
          <div>
            <dt className="text-ink-mute">Hình thức tư vấn</dt>
            <dd className="font-medium">{agent.consultationModes.join(", ")}</dd>
          </div>
        </dl>

        {agent.verification === "unverified" && (
          <div className="mt-3 flex gap-2 rounded-xl bg-risk-50 px-3 py-2.5 text-[13px] text-risk-700">
            <AlertTriangle className="mt-[2px] h-4 w-4 shrink-0" aria-hidden />
            <span>Thông tin của đơn vị này chưa được nền tảng đối chiếu, kể cả mức phí. Hãy yêu cầu hợp đồng và biểu phí bằng văn bản trước khi chuyển bất kỳ khoản nào.</span>
          </div>
        )}

        <div className="mt-4 flex gap-2">
          <Button variant="secondary" size="sm" className="flex-1" onClick={() => setBookOpen(true)}>
            Đặt lịch tư vấn
          </Button>
          <LinkButton href="/messages" variant="secondary" size="sm" className="flex-1">
            <MessageSquare className="h-4 w-4" aria-hidden /> Nhắn tin
          </LinkButton>
          <Button variant={inCompare ? "primary" : "secondary"} size="sm" onClick={() => toggleCompare(agent.id)} className="px-3">
            <Scale className="h-4 w-4" aria-hidden />
            <span className="sr-only">{inCompare ? "Bỏ khỏi so sánh" : "Thêm vào so sánh"}</span>
          </Button>
        </div>
      </Card>

      <div className="mt-5">
        <Tabs
          idPrefix="agent"
          value={tab}
          onChange={setTab}
          tabs={[
            { key: "verify", label: "Xác minh" },
            { key: "services", label: "Dịch vụ & phí" },
            { key: "reviews", label: "Đánh giá", count: agent.reviewCount },
            { key: "info", label: "Thông tin" },
          ]}
        />
      </div>

      <div id={`agent-panel-${tab}`} role="tabpanel" aria-labelledby={`agent-tab-${tab}`} className="mt-4">
        {tab === "verify" && (
          <div className="space-y-3">
            <Card className="p-4">
              <div className="mb-1 flex items-center justify-between">
                <h2 className="text-[17px] font-semibold">Trung tâm xác minh</h2>
                <span className="font-mono text-[11px] text-ink-mute">Cập nhật {agent.lastVerified}</span>
              </div>
              <p className="mb-2 text-[13px] text-ink-mute">Từng mục được kiểm tra riêng. Nhấn vào một dòng để xem mục đó xác nhận và không xác nhận điều gì.</p>
              <div className="-mx-1">
                {agent.verificationChecks.map((c) => (
                  <details key={c.label}>
                    <summary className="cursor-pointer list-none">
                      <LedgerRow
                        label={c.label}
                        value={c.state === "verified" ? "Đã đối chiếu" : c.state === "pending" ? "Chưa đối chiếu" : "Không cung cấp"}
                        tone={c.state === "verified" ? "verify" : c.state === "pending" ? "caution" : "risk"}
                        meta={c.date}
                      />
                    </summary>
                    <p className="mb-2 ml-4 rounded-xl bg-sand px-3 py-2 text-[13px] text-ink-soft">{c.explains}</p>
                  </details>
                ))}
              </div>
              <div className="mt-3">
                <Disclaimer>{VERIFICATION_MEANS[agent.verification]}</Disclaimer>
              </div>
              <Button
                variant="secondary"
                size="sm"
                full
                className="mt-3"
                onClick={() => {
                  setReported(true);
                  toast("Đã ghi nhận báo cáo. Nhóm xác minh sẽ đối chiếu lại.", "success");
                }}
              >
                <Flag className="h-4 w-4" aria-hidden /> {reported ? "Đã gửi báo cáo" : "Báo thông tin không chính xác"}
              </Button>
            </Card>

            <Card className="p-4">
              <h2 className="mb-1 text-[17px] font-semibold">Số liệu hoạt động</h2>
              <p className="mb-2 text-[13px] text-ink-mute">Chỉ hiển thị chỉ số có nguồn dữ liệu. Nền tảng không công bố “tỉ lệ đậu visa” vì dữ liệu không đầy đủ và dễ gây hiểu nhầm.</p>
              <div className="-mx-1">
                {agent.insights.map((i) => (
                  <LedgerRow key={i.label} label={i.label} value={i.value} meta="" tone="beam" />
                ))}
              </div>
              <ul className="mt-2 space-y-0.5 text-[12px] text-ink-mute">
                {agent.insights.map((i) => (
                  <li key={i.label}>
                    {i.label}: nguồn — {i.source}
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="p-4">
              <h2 className="mb-2 text-[17px] font-semibold">Vì sao đơn vị này được đề xuất cho bạn</h2>
              <MatchExplanation match={match} showDisclaimer={false} />
            </Card>
          </div>
        )}

        {tab === "services" && (
          <div className="space-y-3">
            <Card className="p-4">
              <h2 className="mb-1 text-[17px] font-semibold">Dịch vụ và phí</h2>
              <p className="mb-3 text-[13px] text-ink-mute">
                {agent.feeVerified
                  ? "Biểu phí đã được đối chiếu với hợp đồng mẫu do đơn vị cung cấp."
                  : "Thông tin phí do đơn vị tự khai, nền tảng chưa đối chiếu chứng từ."}
              </p>
              <ul className="space-y-2">
                {agent.services.map((s) => (
                  <li key={s.name} className="rounded-xl border border-line px-3 py-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[14.5px] font-medium">{s.name}</p>
                      <Badge tone={s.included ? "verify" : "neutral"}>{s.included ? "Đã bao gồm" : "Tính riêng"}</Badge>
                    </div>
                    <div className="mt-1.5 -mx-1">
                      <LedgerRow label="Giá" value={s.price} />
                      <LedgerRow label="Thời điểm thu" value={s.paymentTiming} />
                      <LedgerRow label="Hoàn phí" value={s.refund} />
                      {s.note && <LedgerRow label="Lưu ý" value={s.note} tone="caution" />}
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-3">
                <Disclaimer>
                  Nền tảng không thu hộ và không xử lý thanh toán trong bản demo. Mọi khoản chuyển ngoài hợp đồng đều là rủi ro của bạn.
                </Disclaimer>
              </div>
            </Card>
          </div>
        )}

        {tab === "reviews" && (
          <div className="space-y-3">
            <Card className="p-3.5">
              <div className="grid grid-cols-2 gap-2">
                <Field label="Sắp xếp" htmlFor="rv-sort">
                  <Select id="rv-sort" value={reviewSort} onChange={(e) => setReviewSort(e.target.value)}>
                    <option value="recent">Mới nhất</option>
                    <option value="high">Điểm cao nhất</option>
                    <option value="low">Điểm thấp nhất</option>
                  </Select>
                </Field>
                <Field label="Quốc gia" htmlFor="rv-country">
                  <Select id="rv-country" value={reviewCountry} onChange={(e) => setReviewCountry(e.target.value)}>
                    <option value="">Tất cả</option>
                    {Array.from(new Set(reviewsByAgent(agent.id).map((r) => r.destination))).map((c) => (
                      <option key={c} value={c}>
                        {countryName(c)}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              <label className="flex min-h-[44px] items-center gap-2 text-[14px]">
                <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} className="h-5 w-5 rounded" />
                Chỉ đánh giá gắn với hồ sơ đã xác minh
              </label>
              <p className="text-[12.5px] text-ink-mute">
                Không có đánh giá hoàn toàn ẩn danh. Người viết có thể ẩn tên hiển thị, nhưng danh tính đã được nền tảng đối chiếu.
              </p>
            </Card>

            {reviews.length === 0 ? (
              <EmptyState
                title="Không có đánh giá khớp bộ lọc"
                body="Bỏ một điều kiện để xem thêm đánh giá."
                action={<Button size="sm" onClick={() => { setReviewCountry(""); setVerifiedOnly(false); }}>Xoá bộ lọc</Button>}
              />
            ) : (
              <ul className="space-y-3">
                {reviews.map((r) => (
                  <li key={r.id}>
                    <Card className="p-3.5">
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1" aria-label={`${r.rating} trên 5`}>
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={`h-4 w-4 ${i < r.rating ? "text-caution" : "text-line-strong"}`} fill={i < r.rating ? "currentColor" : "none"} aria-hidden />
                          ))}
                          <span className="ml-1 font-mono text-[12px] text-ink-mute">{r.date}</span>
                        </div>
                        {r.verifiedApplication ? (
                          <Badge tone="verify" icon={<Check className="h-3.5 w-3.5" aria-hidden />}>
                            Hồ sơ đã xác minh
                          </Badge>
                        ) : (
                          <Badge tone="neutral">Chưa gắn hồ sơ</Badge>
                        )}
                      </div>
                      <p className="text-[14px] leading-relaxed text-ink-soft">{r.text}</p>
                      <p className="mt-1.5 font-mono text-[11px] text-ink-mute">
                        {r.authorMasked} · {countryName(r.destination)} · {r.serviceUsed} · danh tính đã xác minh
                      </p>
                      <div className="mt-2 flex gap-2">
                        <button onClick={() => toast("Cảm ơn bạn đã đánh dấu hữu ích")} className="flex min-h-[40px] items-center gap-1.5 rounded-full border border-line-strong px-3 text-[13px]">
                          <ThumbsUp className="h-3.5 w-3.5" aria-hidden /> Hữu ích ({r.helpful})
                        </button>
                        <button onClick={() => toast("Đã gửi báo cáo đánh giá này", "warn")} className="flex min-h-[40px] items-center gap-1.5 rounded-full border border-line-strong px-3 text-[13px]">
                          <Flag className="h-3.5 w-3.5" aria-hidden /> Báo cáo
                        </button>
                      </div>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {tab === "info" && (
          <div className="space-y-3">
            <Card className="p-4">
              <h2 className="mb-1.5 text-[17px] font-semibold">Giới thiệu</h2>
              <p className="text-[14px] leading-relaxed text-ink-soft">{agent.about}</p>
              <div className="mt-3 -mx-1">
                <LedgerRow label="Quốc gia hỗ trợ" value={agent.countries.map(countryName).join(", ")} />
                <LedgerRow label="Bậc học hỗ trợ" value={agent.levels.join(", ")} />
                <LedgerRow label="Ngành chuyên môn" value={agent.fields.join(", ")} />
                <LedgerRow label="Ngôn ngữ" value={agent.languages.join(", ")} />
                <LedgerRow label="Số năm hoạt động" value={`${agent.yearsActive} năm`} />
                <LedgerRow label="Số tư vấn viên" value={String(agent.counsellors)} />
                <LedgerRow label="Hồ sơ đã hỗ trợ" value={agent.applicationsSupported.toLocaleString("vi-VN")} />
                <LedgerRow label="Văn phòng" value={agent.offices.join(", ")} />
              </div>
            </Card>
            <Card className="p-4">
              <h2 className="mb-1.5 text-[17px] font-semibold">Trường đại diện</h2>
              <ul className="space-y-1.5">
                {agent.universityIds.map((uid) => {
                  const u = universityById(uid);
                  if (!u) return null;
                  const official = agent.officialPartnerOf.includes(uid);
                  return (
                    <li key={uid} className="flex items-center justify-between gap-2">
                      <Link href={`/universities/${uid}`} className="text-[14px] font-medium underline decoration-line-strong">
                        {u.name}
                      </Link>
                      <Badge tone={official ? "verify" : "caution"}>{official ? "Đối tác chính thức" : "Chưa đối chiếu văn bản"}</Badge>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </div>
        )}
      </div>

      <section className="mt-6">
        <SectionHeader eyebrow="Lựa chọn khác" title="Trung tâm tương tự" hint="Cùng quốc gia, ngành, mức phí hoặc địa điểm." />
        <ul className="space-y-2">
          {relatedAgents(agent).map((a) => (
            <li key={a.id}>
              <Card className="flex items-center justify-between gap-3 p-3.5">
                <div className="min-w-0">
                  <Link href={`/agents/${a.id}`} className="text-[14.5px] font-medium">
                    {a.name}
                  </Link>
                  <p className="font-mono text-[11px] text-ink-mute">
                    {a.city} · {a.rating}/5 · {a.countries.map(countryName).join(", ")}
                  </p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => toggleCompare(a.id)} className="shrink-0 px-3">
                  <Scale className="h-4 w-4" aria-hidden />
                  <span className="sr-only">Thêm {a.name} vào so sánh</span>
                </Button>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <StickyBar>
        <LinkButton href="/compare/agents" variant="secondary" size="sm" className="shrink-0 px-3">
          So sánh ({compare.length})
        </LinkButton>
        <Button size="sm" full onClick={() => setBookOpen(true)}>
          Đặt lịch tư vấn
        </Button>
      </StickyBar>

      <Sheet
        open={bookOpen}
        onClose={() => setBookOpen(false)}
        title="Đặt lịch tư vấn"
        footer={
          <Button
            size="sm"
            full
            onClick={() => {
              bookConsultation(agent.id, slot, mode);
              setBookOpen(false);
              router.push("/messages");
            }}
          >
            Xác nhận lịch hẹn
          </Button>
        }
      >
        <Field label="Khung giờ" htmlFor="bk-slot">
          <Select id="bk-slot" value={slot} onChange={(e) => setSlot(e.target.value)}>
            {["29/07/2026 10:00", "29/07/2026 15:30", "30/07/2026 09:00", "31/07/2026 19:30"].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Hình thức" htmlFor="bk-mode">
          <Select id="bk-mode" value={mode} onChange={(e) => setMode(e.target.value)}>
            {agent.consultationModes.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>
        </Field>
        <h3 className="mb-1.5 text-[15px] font-semibold">Nên hỏi gì trong buổi đầu</h3>
        <ul className="mb-3 space-y-1 text-[13.5px] text-ink-soft">
          <li>• Tổng chi phí dịch vụ và khoản nào thuộc bên thứ ba?</li>
          <li>• Ai trực tiếp xử lý hồ sơ của tôi?</li>
          <li>• Chính sách hoàn phí ở từng giai đoạn?</li>
        </ul>
        {conversation && <p className="text-[13px] text-ink-mute">Bạn đã có cuộc trò chuyện với đơn vị này. Lịch hẹn mới sẽ được cập nhật vào đó.</p>}
      </Sheet>
    </div>
  );
}
