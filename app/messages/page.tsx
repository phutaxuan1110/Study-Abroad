"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, CalendarClock, Flag, Paperclip, Send } from "lucide-react";
import { agentById } from "@/lib/data/agents";
import { SUGGESTED_QUESTIONS } from "@/lib/data/content";
import { useApp } from "@/lib/store";
import { VerificationBadge } from "@/components/cards";
import { Badge, Button, Card, Disclaimer, EmptyState, LinkButton, SectionHeader } from "@/components/ui";

export default function MessagesPage() {
  const { conversations, sendMessage, toast } = useApp();
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  const conversation = conversations.find((c) => c.id === openId);

  if (conversations.length === 0) {
    return (
      <div>
        <SectionHeader eyebrow="Tin nhắn" title="Trao đổi với trung tâm" />
        <EmptyState
          title="Chưa có cuộc trò chuyện"
          body="Đặt lịch tư vấn với một trung tâm đã xác minh để bắt đầu trao đổi."
          action={<LinkButton href="/agents" size="sm">Xem trung tâm</LinkButton>}
        />
      </div>
    );
  }

  if (!conversation) {
    return (
      <div>
        <SectionHeader eyebrow="Tin nhắn" title="Trao đổi với trung tâm" hint="Toàn bộ nội dung được lưu lại để bạn đối chiếu về sau." />
        <ul className="space-y-2">
          {conversations.map((c) => {
            const agent = agentById(c.agentId)!;
            const last = c.messages[c.messages.length - 1];
            return (
              <li key={c.id}>
                <button onClick={() => setOpenId(c.id)} className="w-full text-left">
                  <Card className="p-3.5">
                    <div className="flex items-start gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl font-display text-[16px] font-semibold text-white" style={{ background: agent.accent }} aria-hidden>
                        {agent.name.slice(0, 1)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[15px] font-semibold leading-snug">{agent.name}</p>
                        <div className="mt-1"><VerificationBadge agent={agent} withInfo={false} /></div>
                        <p className="mt-1.5 truncate text-[13px] text-ink-mute">{last.text}</p>
                        {c.meeting && (
                          <p className="mt-1 flex items-center gap-1 font-mono text-[11px] text-beam-700">
                            <CalendarClock className="h-3.5 w-3.5" aria-hidden /> hẹn {c.meeting.at}
                          </p>
                        )}
                      </div>
                    </div>
                  </Card>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-4">
          <Disclaimer>
            Trong bản demo, trung tâm không thể yêu cầu thanh toán qua nền tảng. Nếu ai đó đề nghị chuyển tiền ngoài hợp đồng, hãy dừng lại và báo cáo.
          </Disclaimer>
        </div>
      </div>
    );
  }

  const agent = agentById(conversation.agentId)!;

  return (
    <div className="pb-24">
      <button onClick={() => setOpenId(null)} className="mb-3 flex min-h-[44px] items-center gap-1.5 text-[14px] text-ink-soft">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Tất cả tin nhắn
      </button>

      <Card className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link href={`/agents/${agent.id}`} className="text-[16px] font-semibold">
              {agent.name}
            </Link>
            <div className="mt-1"><VerificationBadge agent={agent} /></div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => toast("Đã gửi báo cáo cuộc trò chuyện", "warn")} className="px-3">
            <Flag className="h-4 w-4" aria-hidden />
            <span className="sr-only">Báo cáo cuộc trò chuyện</span>
          </Button>
        </div>
        {conversation.meeting && (
          <p className="mt-2 flex items-center gap-1.5 rounded-xl bg-beam-50 px-3 py-2 text-[13px] text-beam-700">
            <CalendarClock className="h-4 w-4" aria-hidden /> Lịch hẹn: {conversation.meeting.at} · {conversation.meeting.mode}
          </p>
        )}
      </Card>

      <div className="mt-3 flex gap-2 rounded-xl bg-caution-50 px-3 py-2.5 text-[12.5px] text-caution-700">
        <AlertTriangle className="mt-[2px] h-4 w-4 shrink-0" aria-hidden />
        <span>Không chuyển tiền vào tài khoản cá nhân. Yêu cầu hợp đồng và biểu phí bằng văn bản trước khi thanh toán bất kỳ khoản nào.</span>
      </div>

      <ul className="mt-4 space-y-2">
        {conversation.messages.map((m) => (
          <li key={m.id} className={m.from === "me" ? "flex justify-end" : "flex justify-start"}>
            <div
              className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-[14px] leading-relaxed ${
                m.from === "me" ? "bg-beam text-white" : "border border-line bg-white"
              }`}
            >
              <p>{m.text}</p>
              {m.attachment && (
                <p className={`mt-1.5 flex items-center gap-1.5 text-[12.5px] ${m.from === "me" ? "text-white/80" : "text-beam-700"}`}>
                  <Paperclip className="h-3.5 w-3.5" aria-hidden /> {m.attachment}
                </p>
              )}
              <p className={`mt-1 font-mono text-[10.5px] ${m.from === "me" ? "text-white/70" : "text-ink-mute"}`}>{m.at}</p>
            </div>
          </li>
        ))}
      </ul>

      <section className="mt-5">
        <h2 data-mono className="mb-2 text-ink-mute">
          Câu hỏi nên hỏi
        </h2>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              onClick={() => setDraft(q)}
              className="min-h-[44px] rounded-full border border-line-strong bg-white px-3.5 text-left text-[13px]"
            >
              {q}
            </button>
          ))}
        </div>
      </section>

      <div className="fixed inset-x-0 z-30 mx-auto max-w-app border-t border-line bg-white px-3 py-2.5 sticky-cta-offset">
        <div className="flex items-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => toast("Chức năng gửi tệp là mô phỏng trong bản demo")} className="shrink-0 px-3">
            <Paperclip className="h-4 w-4" aria-hidden />
            <span className="sr-only">Gửi tệp</span>
          </Button>
          <label className="flex-1">
            <span className="sr-only">Nội dung tin nhắn</span>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={1}
              placeholder="Nhập tin nhắn"
              className="max-h-24 w-full resize-none rounded-xl border border-line-strong px-3 py-2.5 text-[14px]"
            />
          </label>
          <Button
            size="sm"
            className="shrink-0 px-3"
            onClick={() => {
              if (!draft.trim()) {
                toast("Nhập nội dung trước khi gửi", "warn");
                return;
              }
              sendMessage(conversation.id, draft.trim());
              setDraft("");
            }}
          >
            <Send className="h-4 w-4" aria-hidden />
            <span className="sr-only">Gửi</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
