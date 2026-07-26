"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Share2, X } from "lucide-react";
import type { Agent } from "@/lib/types";
import { agents, VERIFICATION_LABEL } from "@/lib/data/agents";
import { universityById } from "@/lib/data/universities";
import { countryName } from "@/lib/matching";
import { useApp } from "@/lib/store";
import { Badge, Button, Card, Disclaimer, EmptyState, Field, LinkButton, SectionHeader, Select, Sheet } from "@/components/ui";

type Row = { label: string; get: (a: Agent) => string };

const ROWS: Row[] = [
  { label: "Trạng thái xác minh", get: (a) => VERIFICATION_LABEL[a.verification] },
  { label: "Đối tác chính thức của trường", get: (a) => (a.officialPartnerOf.length ? a.officialPartnerOf.map((x) => universityById(x)?.shortName ?? x).join(", ") : "Không có") },
  { label: "Quốc gia hỗ trợ", get: (a) => a.countries.map(countryName).join(", ") },
  { label: "Ngành chuyên môn", get: (a) => a.fields.join(", ") },
  { label: "Số năm hoạt động", get: (a) => `${a.yearsActive} năm` },
  { label: "Đánh giá có hồ sơ xác minh", get: (a) => `${Math.round(a.reviewCount * a.verifiedReviewShare)}/${a.reviewCount}` },
  { label: "Điểm đánh giá", get: (a) => `${a.rating}/5` },
  { label: "Phạm vi dịch vụ", get: (a) => a.serviceType.join(", ") },
  {
    label: "Phí dịch vụ",
    get: (a) =>
      a.feeFrom == null
        ? "Chưa công bố"
        : `${(a.feeFrom / 1_000_000).toFixed(0)}–${((a.feeTo ?? a.feeFrom) / 1_000_000).toFixed(0)} triệu${a.feeVerified ? " (đã đối chiếu)" : " (tự khai)"}`,
  },
  { label: "Chính sách hoàn phí", get: (a) => a.services[1]?.refund ?? "—" },
  { label: "Thời gian phản hồi", get: (a) => `~${a.responseHours} giờ` },
  { label: "Tư vấn trực tuyến", get: (a) => (a.consultationModes.includes("Online") ? "Có" : "Không") },
  { label: "Văn phòng", get: (a) => a.offices.join(", ") },
  { label: "Hồ sơ đã hỗ trợ", get: (a) => a.applicationsSupported.toLocaleString("vi-VN") },
];

export default function CompareAgentsPage() {
  const router = useRouter();
  const { compare, toggleCompare, clearCompare, saveComparison, toast, profile } = useApp();
  const [diffOnly, setDiffOnly] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [pick, setPick] = useState("");

  const selected = useMemo(() => compare.map((id) => agents.find((a) => a.id === id)!).filter(Boolean), [compare]);

  const rows = useMemo(() => {
    if (!diffOnly || selected.length < 2) return ROWS;
    return ROWS.filter((r) => new Set(selected.map(r.get)).size > 1);
  }, [diffOnly, selected]);

  const labels = useMemo(() => {
    if (selected.length < 2) return [];
    const out: { agentId: string; label: string; why: string }[] = [];
    const destFit = selected.filter((a) => a.countries.some((c) => profile.countries.includes(c)));
    if (destFit.length === 1) out.push({ agentId: destFit[0].id, label: "Khớp quốc gia bạn chọn", why: "Là đơn vị duy nhất trong bảng có kinh nghiệm ở toàn bộ quốc gia bạn đã chọn trong Study Profile." });
    const transparent = [...selected].sort((a, b) => Number(b.feeVerified) - Number(a.feeVerified) || (a.feeFrom ?? Infinity) - (b.feeFrom ?? Infinity))[0];
    if (transparent.feeVerified) out.push({ agentId: transparent.id, label: "Phí minh bạch nhất", why: "Biểu phí đã được đối chiếu với hợp đồng mẫu, và ghi rõ khoản nào thuộc bên thứ ba." });
    const fastest = [...selected].sort((a, b) => a.responseHours - b.responseHours)[0];
    out.push({ agentId: fastest.id, label: "Phản hồi nhanh nhất", why: "Thời gian phản hồi trung bình thấp nhất theo dữ liệu tin nhắn 90 ngày trên nền tảng." });
    const mostReviewed = [...selected].sort((a, b) => b.reviewCount - a.reviewCount)[0];
    out.push({ agentId: mostReviewed.id, label: "Nhiều đánh giá nhất", why: "Có số lượng đánh giá lớn nhất trong bảng. Số lượng không đồng nghĩa với chất lượng." });
    return out;
  }, [selected, profile]);

  if (selected.length === 0) {
    return (
      <div>
        <SectionHeader eyebrow="So sánh" title="Bảng so sánh trung tâm" />
        <EmptyState
          title="Bảng so sánh đang trống"
          body="Thêm tối đa 3 trung tâm từ danh sách hoặc trang chi tiết để đặt cạnh nhau."
          action={<LinkButton href="/agents" size="sm">Chọn trung tâm</LinkButton>}
        />
      </div>
    );
  }

  return (
    <div>
      <SectionHeader
        eyebrow="So sánh"
        title={`${selected.length}/3 trung tâm`}
        hint="Ô có giá trị khác nhau được làm đậm để bạn thấy ngay điểm khác biệt."
        action={
          <Button variant="ghost" size="sm" onClick={() => setDiffOnly((v) => !v)}>
            {diffOnly ? "Xem tất cả" : "Chỉ khác biệt"}
          </Button>
        }
      />

      <div className="mb-3 flex flex-wrap gap-2">
        {labels.map((l) => (
          <details key={`${l.agentId}-${l.label}`} className="rounded-full">
            <summary className="cursor-pointer list-none">
              <Badge tone="beam">
                {l.label}: {agents.find((a) => a.id === l.agentId)?.name}
              </Badge>
            </summary>
            <p className="mt-1 max-w-[40ch] rounded-xl bg-white px-3 py-2 text-[12.5px] text-ink-soft shadow-card">{l.why}</p>
          </details>
        ))}
      </div>

      <div className="-mx-4 overflow-x-auto px-4">
        <table className="w-full min-w-[520px] border-collapse text-[13px]">
          <caption className="sr-only">Bảng so sánh các trung tâm tư vấn du học</caption>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 w-[128px] bg-sand p-2 text-left align-bottom font-mono text-[11px] uppercase tracking-[0.12em] text-ink-mute">
                Tiêu chí
              </th>
              {selected.map((a) => (
                <th key={a.id} scope="col" className="min-w-[150px] p-2 align-bottom text-left">
                  <div className="rounded-xl border border-line bg-white p-2.5">
                    <div className="flex items-start justify-between gap-1">
                      <Link href={`/agents/${a.id}`} className="text-[13.5px] font-semibold leading-snug">
                        {a.name}
                      </Link>
                      <button onClick={() => toggleCompare(a.id)} aria-label={`Bỏ ${a.name} khỏi bảng`} className="grid h-7 w-7 place-items-center rounded-full bg-sand-deep">
                        <X className="h-3.5 w-3.5" aria-hidden />
                      </button>
                    </div>
                    <p className="mt-0.5 font-mono text-[10.5px] font-normal text-ink-mute">{a.city}</p>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const values = selected.map(r.get);
              const differs = new Set(values).size > 1;
              return (
                <tr key={r.label} className="border-t border-line align-top">
                  <th scope="row" className="sticky left-0 z-10 bg-sand p-2 text-left text-[12.5px] font-medium text-ink-soft">
                    {r.label}
                  </th>
                  {values.map((v, i) => (
                    <td key={`${r.label}-${selected[i].id}`} className={`p-2 ${differs ? "font-semibold text-ink" : "text-ink-soft"}`}>
                      {v}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {rows.length === 0 && (
        <p className="mt-3 text-[14px] text-ink-mute">Các trung tâm đang chọn giống nhau ở mọi tiêu chí trong bảng.</p>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="secondary" size="sm" onClick={() => setAddOpen(true)} disabled={selected.length >= 3}>
          <Plus className="h-4 w-4" aria-hidden /> Thêm trung tâm
        </Button>
        <Button variant="secondary" size="sm" onClick={saveComparison}>
          Lưu bảng so sánh
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            const text = `So sánh: ${selected.map((a) => a.name).join(" · ")}`;
            if (typeof navigator !== "undefined" && navigator.clipboard) {
              navigator.clipboard.writeText(text).then(
                () => toast("Đã copy nội dung bảng so sánh", "success"),
                () => toast("Thiết bị không cho phép copy", "warn"),
              );
            } else {
              toast("Thiết bị không hỗ trợ chia sẻ nhanh", "warn");
            }
          }}
        >
          <Share2 className="h-4 w-4" aria-hidden /> Chia sẻ
        </Button>
        <Button variant="secondary" size="sm" onClick={clearCompare}>
          Xoá bảng
        </Button>
      </div>

      <div className="mt-3 space-y-2">
        {selected.map((a) => (
          <Card key={a.id} className="flex items-center justify-between gap-2 p-3">
            <span className="text-[14px] font-medium">{a.name}</span>
            <div className="flex gap-2">
              <LinkButton href={`/agents/${a.id}`} variant="secondary" size="sm">
                Chi tiết
              </LinkButton>
              <Button
                size="sm"
                onClick={() => {
                  toast(`Đã chọn ${a.name}. Hãy tạo hồ sơ từ khoá học bạn muốn nộp.`, "success");
                  router.push("/courses");
                }}
              >
                Chọn đơn vị này
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-4">
        <Disclaimer>
          Nền tảng không gắn nhãn “trung tâm tốt nhất”. Các nhãn ở trên chỉ mô tả một tiêu chí cụ thể và luôn kèm cách tính. Quyết định cuối cùng là của bạn.
        </Disclaimer>
      </div>

      <Sheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Thêm trung tâm vào bảng"
        footer={
          <Button
            size="sm"
            full
            onClick={() => {
              if (!pick) {
                toast("Chọn một trung tâm trước", "warn");
                return;
              }
              toggleCompare(pick);
              setPick("");
              setAddOpen(false);
            }}
          >
            Thêm vào bảng
          </Button>
        }
      >
        <Field label="Trung tâm" htmlFor="cmp-pick">
          <Select id="cmp-pick" value={pick} onChange={(e) => setPick(e.target.value)}>
            <option value="">Chọn trung tâm</option>
            {agents
              .filter((a) => !compare.includes(a.id))
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} — {a.city}
                </option>
              ))}
          </Select>
        </Field>
      </Sheet>
    </div>
  );
}
