"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, LifeBuoy, Lock, ShieldOff, Trash2 } from "lucide-react";
import { agentById } from "@/lib/data/agents";
import { courseById } from "@/lib/data/courses";
import { useApp } from "@/lib/store";
import { profileReadiness } from "@/lib/matching";
import { BeamMeter, Badge, Button, Card, Disclaimer, Field, Input, LedgerRow, LinkButton, SectionHeader, Select, Tabs } from "@/components/ui";

export default function ProfilePage() {
  const { profile, setProfile, saved, applications, conversations, resetDemo, toast } = useApp();
  const [tab, setTab] = useState("profile");
  const [revoked, setRevoked] = useState<string[]>([]);
  const [notif, setNotif] = useState({ deadline: true, docs: true, messages: true, scholarship: false });
  const [confirmDelete, setConfirmDelete] = useState(false);
  const readiness = profileReadiness(profile);

  const sharedWith = Array.from(new Set(applications.filter((a) => a.agentId).map((a) => a.agentId!)));

  const download = () => {
    try {
      const blob = new Blob([JSON.stringify({ profile, saved, applications, conversations }, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "hai-dang-du-lieu-cua-toi.json";
      a.click();
      URL.revokeObjectURL(url);
      toast("Đã tải bản sao dữ liệu của bạn", "success");
    } catch {
      toast("Thiết bị không cho phép tải tệp", "warn");
    }
  };

  return (
    <div>
      <SectionHeader eyebrow="Hồ sơ" title={profile.name ? profile.name : "Hồ sơ của bạn"} hint={profile.completed ? `Cập nhật ${profile.updatedAt}` : "Chưa hoàn thành onboarding"} />

      <Card className="mb-4 p-4">
        <BeamMeter percent={readiness.percent} label="Mức hoàn thiện hồ sơ" />
        {readiness.missing.length > 0 && (
          <ul className="mt-3 space-y-1 text-[13.5px] text-ink-soft">
            {readiness.missing.slice(0, 3).map((m) => (
              <li key={m.label}>
                • {m.label} —{" "}
                <Link href={m.href} className="font-medium text-beam-700 underline">
                  bổ sung
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="mb-3">
        <Tabs
          idPrefix="prof"
          value={tab}
          onChange={setTab}
          tabs={[
            { key: "profile", label: "Study Profile" },
            { key: "activity", label: "Hoạt động" },
            { key: "privacy", label: "Quyền riêng tư" },
            { key: "settings", label: "Cài đặt" },
          ]}
        />
      </div>

      {tab === "profile" && (
        <div className="space-y-3">
          <Card className="p-4">
            <h2 className="mb-3 text-[16px] font-semibold">Thông tin cá nhân</h2>
            <Field label="Tên" htmlFor="p-name">
              <Input id="p-name" value={profile.name} onChange={(e) => setProfile({ name: e.target.value })} />
            </Field>
            <Field label="Bạn là" htmlFor="p-role">
              <Select id="p-role" value={profile.role} onChange={(e) => setProfile({ role: e.target.value, forChild: e.target.value.startsWith("Phụ huynh") })}>
                <option value="">Chưa chọn</option>
                {["Học sinh THPT", "Sinh viên", "Người đã tốt nghiệp", "Người đang đi làm", "Phụ huynh tìm hiểu cho con", "Khác"].map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </Select>
            </Field>
          </Card>

          <Card className="p-4">
            <h2 className="mb-3 text-[16px] font-semibold">Học thuật và tiếng Anh</h2>
            <div className="grid grid-cols-2 gap-3">
              <Field label="GPA (thang 10)" htmlFor="p-gpa">
                <Input
                  id="p-gpa"
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={profile.gpa ?? ""}
                  onChange={(e) => setProfile({ gpa: e.target.value === "" ? null : Number(e.target.value) })}
                />
              </Field>
              <Field label="Điểm tiếng Anh" htmlFor="p-eng">
                <Input
                  id="p-eng"
                  type="number"
                  step="0.5"
                  value={profile.englishScore ?? ""}
                  onChange={(e) => setProfile({ englishScore: e.target.value === "" ? null : Number(e.target.value) })}
                />
              </Field>
            </div>
            <Field label="Trường đã/đang học" htmlFor="p-school">
              <Input id="p-school" value={profile.school} onChange={(e) => setProfile({ school: e.target.value })} />
            </Field>
            <Field label="Số năm kinh nghiệm" htmlFor="p-work">
              <Input id="p-work" type="number" min="0" value={profile.workYears} onChange={(e) => setProfile({ workYears: Number(e.target.value) })} />
            </Field>
          </Card>

          <Card className="p-4">
            <h2 className="mb-3 text-[16px] font-semibold">Ngân sách</h2>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Học phí/năm" htmlFor="p-tui">
                <Input
                  id="p-tui"
                  type="number"
                  value={profile.tuitionBudget ?? ""}
                  onChange={(e) => setProfile({ tuitionBudget: e.target.value === "" ? null : Number(e.target.value) })}
                />
              </Field>
              <Field label="Tổng ngân sách" htmlFor="p-tot">
                <Input
                  id="p-tot"
                  type="number"
                  value={profile.totalBudget ?? ""}
                  onChange={(e) => setProfile({ totalBudget: e.target.value === "" ? null : Number(e.target.value) })}
                />
              </Field>
            </div>
            <Field label="Nguồn tài chính" htmlFor="p-fund">
              <Select id="p-fund" value={profile.fundingSource} onChange={(e) => setProfile({ fundingSource: e.target.value })}>
                <option value="">Chưa chọn</option>
                {["Gia đình hỗ trợ", "Tiết kiệm cá nhân", "Vay ngân hàng", "Tài trợ/học bổng", "Chưa xác định"].map((x) => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
              </Select>
            </Field>
          </Card>

          <LinkButton href="/onboarding" variant="secondary" full size="sm">
            Trả lời lại toàn bộ câu hỏi onboarding
          </LinkButton>
        </div>
      )}

      {tab === "activity" && (
        <div className="space-y-3">
          <Card className="p-4">
            <h2 className="mb-2 text-[16px] font-semibold">Tóm tắt</h2>
            <div className="-mx-1">
              <LedgerRow label="Mục đã lưu" value={String(saved.length)} tone="beam" />
              <LedgerRow label="Hồ sơ đang theo dõi" value={String(applications.length)} tone="beam" />
              <LedgerRow label="Cuộc trò chuyện" value={String(conversations.length)} />
              <LedgerRow label="Lịch hẹn đã đặt" value={String(conversations.filter((c) => c.meeting).length)} />
            </div>
          </Card>
          <Card className="p-4">
            <h2 className="mb-2 text-[16px] font-semibold">Hồ sơ của bạn</h2>
            <ul className="space-y-1.5">
              {applications.map((a) => (
                <li key={a.id}>
                  <Link href={`/my-applyboard/${a.id}`} className="text-[14px] font-medium underline decoration-line-strong">
                    {courseById(a.courseId)?.name}
                  </Link>
                </li>
              ))}
              {applications.length === 0 && <li className="text-[14px] text-ink-mute">Chưa có hồ sơ nào.</li>}
            </ul>
          </Card>
          <div className="grid grid-cols-2 gap-2">
            <LinkButton href="/saved" variant="secondary" size="sm">
              Mục đã lưu
            </LinkButton>
            <LinkButton href="/documents" variant="secondary" size="sm">
              Tài liệu
            </LinkButton>
          </div>
        </div>
      )}

      {tab === "privacy" && (
        <div className="space-y-3">
          <Card className="p-4">
            <h2 className="mb-1 text-[16px] font-semibold">Ai đang xem dữ liệu của bạn</h2>
            <p className="mb-3 text-[13px] text-ink-mute">Chỉ trung tâm gắn với hồ sơ mới thấy tài liệu của hồ sơ đó.</p>
            {sharedWith.length === 0 ? (
              <p className="text-[14px] text-ink-mute">Chưa chia sẻ dữ liệu với trung tâm nào.</p>
            ) : (
              <ul className="space-y-2">
                {sharedWith.map((id) => {
                  const agent = agentById(id)!;
                  const off = revoked.includes(id);
                  return (
                    <li key={id} className="flex items-center justify-between gap-2 rounded-xl border border-line px-3 py-2.5">
                      <div>
                        <p className="text-[14px] font-medium">{agent.name}</p>
                        <p className="font-mono text-[11px] text-ink-mute">
                          {off ? "quyền truy cập đã thu hồi" : "xem được tài liệu của hồ sơ liên quan"}
                        </p>
                      </div>
                      <Button
                        variant={off ? "secondary" : "danger"}
                        size="sm"
                        onClick={() => {
                          setRevoked((r) => (off ? r.filter((x) => x !== id) : [...r, id]));
                          toast(off ? `Đã cấp lại quyền cho ${agent.name}` : `Đã thu hồi quyền của ${agent.name}`, off ? "success" : "warn");
                        }}
                      >
                        <ShieldOff className="h-4 w-4" aria-hidden /> {off ? "Cấp lại" : "Thu hồi"}
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card className="p-4">
            <h2 className="mb-2 text-[16px] font-semibold">Dữ liệu của bạn</h2>
            <div className="space-y-2">
              <Button variant="secondary" size="sm" full onClick={download}>
                <Download className="h-4 w-4" aria-hidden /> Tải xuống dữ liệu (JSON)
              </Button>
              <Button
                variant={confirmDelete ? "danger" : "secondary"}
                size="sm"
                full
                onClick={() => (confirmDelete ? (resetDemo(), setConfirmDelete(false)) : setConfirmDelete(true))}
              >
                <Trash2 className="h-4 w-4" aria-hidden /> {confirmDelete ? "Nhấn lần nữa để xoá toàn bộ" : "Xoá tài khoản và dữ liệu demo"}
              </Button>
              {confirmDelete && (
                <p className="text-[12.5px] text-risk-700">
                  Hành động này xoá Study Profile, mục đã lưu và hồ sơ khỏi bộ nhớ của thiết bị. Không thể hoàn tác.
                </p>
              )}
            </div>
            <div className="mt-3">
              <Disclaimer>
                Bản demo lưu toàn bộ dữ liệu trong localStorage của trình duyệt. Không có dữ liệu nào được gửi tới máy chủ.
              </Disclaimer>
            </div>
          </Card>

          <Card className="p-4">
            <h2 className="mb-2 flex items-center gap-2 text-[16px] font-semibold">
              <Lock className="h-4 w-4" aria-hidden /> Bảo mật
            </h2>
            <div className="-mx-1">
              <LedgerRow label="Đăng nhập hai bước" value="Chưa bật (mô phỏng)" tone="caution" />
              <LedgerRow label="Thiết bị đang đăng nhập" value="Thiết bị này" />
            </div>
          </Card>
        </div>
      )}

      {tab === "settings" && (
        <div className="space-y-3">
          <Card className="p-4">
            <h2 className="mb-2 text-[16px] font-semibold">Thông báo</h2>
            <ul className="space-y-1">
              {(
                [
                  ["deadline", "Hạn nộp và deadline học bổng"],
                  ["docs", "Trạng thái tài liệu"],
                  ["messages", "Tin nhắn từ trung tâm"],
                  ["scholarship", "Học bổng mới phù hợp hồ sơ"],
                ] as const
              ).map(([k, label]) => (
                <li key={k}>
                  <label className="flex min-h-[48px] items-center justify-between gap-3 text-[14px]">
                    {label}
                    <input
                      type="checkbox"
                      checked={notif[k]}
                      onChange={(e) => setNotif((n) => ({ ...n, [k]: e.target.checked }))}
                      className="h-5 w-5 rounded"
                    />
                  </label>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-4">
            <h2 className="mb-2 flex items-center gap-2 text-[16px] font-semibold">
              <LifeBuoy className="h-4 w-4" aria-hidden /> Trợ giúp
            </h2>
            <ul className="space-y-1.5 text-[14px]">
              <li>
                <Link href="/resources/ar-scam" className="font-medium text-beam-700 underline">
                  Dấu hiệu cảnh báo khi làm việc với trung tâm
                </Link>
              </li>
              <li>
                <Link href="/resources/ar-budget" className="font-medium text-beam-700 underline">
                  Cách lập ngân sách du học năm đầu
                </Link>
              </li>
            </ul>
            <Button variant="secondary" size="sm" full className="mt-3" onClick={() => toast("Đã ghi nhận báo cáo của bạn", "success")}>
              Báo lỗi hoặc nội dung sai
            </Button>
          </Card>

          <Card className="p-4">
            <h2 className="mb-2 text-[16px] font-semibold">Về bản demo</h2>
            <div className="-mx-1">
              <LedgerRow label="Phiên bản" value="1.0.0 demo" />
              <LedgerRow label="Dữ liệu" value="Mô phỏng, không phải dữ liệu chính thức" tone="caution" />
              <LedgerRow label="Phạm vi" value="Chỉ phía người học" />
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Badge tone="neutral">Không có agent portal</Badge>
              <Badge tone="neutral">Không có thanh toán thật</Badge>
              <Badge tone="neutral">Không tư vấn visa pháp lý</Badge>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
