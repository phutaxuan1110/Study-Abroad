"use client";

import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { articleById, articles } from "@/lib/data/content";
import { SaveButton } from "@/components/cards";
import { Badge, Card, EmptyState, LinkButton, SectionHeader } from "@/components/ui";
import Link from "next/link";

export default function ArticlePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const article = articleById(id);

  if (!article) {
    return (
      <EmptyState
        title="Không tìm thấy bài viết"
        body="Bài viết này không có trong dữ liệu demo."
        action={<LinkButton href="/home" size="sm">Về trang chủ</LinkButton>}
      />
    );
  }

  return (
    <div>
      <button onClick={() => router.back()} className="mb-3 flex min-h-[44px] items-center gap-1.5 text-[14px] text-ink-soft">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Quay lại
      </button>

      <div className="mb-2 flex items-center gap-2">
        <Badge tone={article.category === "Cảnh báo" ? "risk" : "neutral"}>{article.category}</Badge>
        <span className="font-mono text-[11px] text-ink-mute">{article.minutes} phút đọc</span>
      </div>
      <div className="flex items-start justify-between gap-3">
        <h1 className="text-[24px] font-semibold leading-tight">{article.title}</h1>
        <SaveButton kind="article" refId={article.id} />
      </div>
      <p className="mt-2 text-[14.5px] text-ink-soft">{article.summary}</p>

      <Card className="mt-4 p-4">
        <ul className="space-y-3 text-[14.5px] leading-relaxed text-ink-soft">
          {article.body.map((p, i) => (
            <li key={i} className="flex gap-3">
              <span className="font-mono text-[12px] text-ink-mute">{String(i + 1).padStart(2, "0")}</span>
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </Card>

      <section className="mt-6">
        <SectionHeader eyebrow="Đọc thêm" title="Bài viết khác" />
        <ul className="space-y-2">
          {articles
            .filter((a) => a.id !== article.id)
            .slice(0, 3)
            .map((a) => (
              <li key={a.id}>
                <Card className="p-3.5">
                  <Link href={`/resources/${a.id}`} className="text-[14.5px] font-semibold">
                    {a.title}
                  </Link>
                  <p className="mt-0.5 text-[13px] text-ink-mute">{a.summary}</p>
                </Card>
              </li>
            ))}
        </ul>
      </section>
    </div>
  );
}
