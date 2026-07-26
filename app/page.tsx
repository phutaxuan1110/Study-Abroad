"use client";

import Link from "next/link";
import { ArrowRight, FileCheck2, ListChecks, ShieldCheck, Sparkles } from "lucide-react";
import { useApp } from "@/lib/store";
import { Logo } from "@/components/shell";
import { Badge, LinkButton } from "@/components/ui";

const points = [
  { icon: Sparkles, title: "Đề xuất theo hồ sơ của bạn", body: "Khoá học và trường được xếp theo GPA, điểm tiếng Anh và ngân sách bạn khai." },
  { icon: ShieldCheck, title: "Trung tâm đã được xác minh", body: "Mỗi nhãn xác minh ghi rõ đã kiểm tra giấy tờ gì và chưa kiểm tra gì." },
  { icon: ListChecks, title: "Checklist hồ sơ riêng", body: "Từng tài liệu có lý do cần, định dạng, file mẫu và trạng thái kiểm tra." },
  { icon: FileCheck2, title: "Sửa câu trả lời bất cứ lúc nào", body: "Study Profile là hồ sơ sống, cập nhật lại là toàn bộ đề xuất đổi theo." },
];

export default function WelcomePage() {
  const { profile, ready } = useApp();

  return (
    <div className="flex min-h-[100dvh] flex-col px-5 pad-top pad-bottom">
      <header className="flex items-center justify-between py-4">
        <Logo />
        <Badge tone="neutral">Bản demo · dữ liệu mô phỏng</Badge>
      </header>

      <div className="flex-1">
        <p data-mono className="mb-3 text-ink-mute">
          Nền tảng du học trung lập
        </p>
        <h1 className="text-[34px] font-semibold leading-[1.08]">
          Nói cho chúng tôi biết bạn muốn đi đâu.
          <span className="block text-beam-700">Chúng tôi giúp bạn tìm đường.</span>
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
          Hải Đăng không bán suất du học. Nền tảng đưa ra so sánh có căn cứ giữa các khoá học, trường và trung tâm tư vấn, và nói rõ điều gì chưa được kiểm chứng.
        </p>

        <ul className="mt-6 space-y-3">
          {points.map((p) => {
            const Icon = p.icon;
            return (
              <li key={p.title} className="flex gap-3 rounded-2xl border border-line bg-white p-3.5 shadow-card">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-beam-50 text-beam-700">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span>
                  <span className="block text-[15px] font-semibold">{p.title}</span>
                  <span className="mt-0.5 block text-[13px] text-ink-mute">{p.body}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="sticky bottom-0 space-y-2 bg-sand pb-2 pt-4">
        {ready && profile.completed ? (
          <LinkButton href="/home" full>
            Tiếp tục với hồ sơ của bạn <ArrowRight className="h-4 w-4" aria-hidden />
          </LinkButton>
        ) : (
          <LinkButton href="/onboarding" full>
            Bắt đầu <ArrowRight className="h-4 w-4" aria-hidden />
          </LinkButton>
        )}
        <LinkButton href="/login" variant="secondary" full>
          Tôi đã có tài khoản
        </LinkButton>
        <p className="pt-1 text-center text-[12px] text-ink-mute">
          Mất khoảng 4 phút. Bạn có thể lưu lại và tiếp tục sau.{" "}
          <Link href="/explore" className="underline">
            Hoặc xem trước danh sách khoá học
          </Link>
        </p>
      </div>
    </div>
  );
}
