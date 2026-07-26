"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Bookmark,
  Compass,
  FolderKanban,
  Home,
  Search,
  User,
  X,
} from "lucide-react";
import { useApp } from "@/lib/store";
import { courses } from "@/lib/data/courses";
import { universities } from "@/lib/data/universities";
import { agents } from "@/lib/data/agents";
import { articles, scholarships } from "@/lib/data/content";
import { Badge, IconButton } from "@/components/ui";

const NAV = [
  { href: "/home", label: "Trang chủ", icon: Home },
  { href: "/explore", label: "Tìm kiếm", icon: Compass },
  { href: "/saved", label: "Đã lưu", icon: Bookmark },
  { href: "/my-applyboard", label: "ApplyBoard", icon: FolderKanban },
  { href: "/profile", label: "Hồ sơ", icon: User },
];

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/home" className="flex items-center gap-2">
      <span className="relative grid h-8 w-8 place-items-center rounded-lg bg-ink">
        <span className="h-3.5 w-[3px] rounded-full bg-caution" />
        <span className="absolute inset-x-1 top-1.5 h-[2px] rounded-full bg-white/70" />
      </span>
      {!compact && (
        <span className="font-display text-[18px] font-semibold leading-none tracking-tight">
          Hải Đăng
        </span>
      )}
    </Link>
  );
}

function GlobalSearch({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const results = useMemo(() => {
    if (term.length < 2) return null;
    const hit = (s: string) => s.toLowerCase().includes(term);
    return {
      courses: courses.filter((c) => hit(c.name) || hit(c.field)).slice(0, 5),
      universities: universities.filter((u) => hit(u.name) || hit(u.city)).slice(0, 5),
      agents: agents.filter((a) => hit(a.name) || hit(a.city) || a.fields.some(hit)).slice(0, 5),
      scholarships: scholarships.filter((s) => hit(s.name)).slice(0, 4),
      articles: articles.filter((a) => hit(a.title) || hit(a.summary)).slice(0, 4),
    };
  }, [term]);

  const total = results
    ? results.courses.length + results.universities.length + results.agents.length + results.scholarships.length + results.articles.length
    : 0;

  const Group = ({ title, items }: { title: string; items: { href: string; label: string; meta: string }[] }) =>
    items.length === 0 ? null : (
      <section className="mb-4">
        <h3 data-mono className="mb-1.5 text-ink-mute">
          {title}
        </h3>
        <ul className="divide-y divide-line rounded-xl border border-line bg-white">
          {items.map((it) => (
            <li key={it.href}>
              <Link href={it.href} onClick={onClose} className="block px-3.5 py-3">
                <p className="text-[15px] font-medium leading-snug">{it.label}</p>
                <p className="text-[12.5px] text-ink-mute">{it.meta}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    );

  return (
    <div className="fixed inset-0 z-50 bg-sand">
      <div className="mx-auto flex h-full max-w-app flex-col pad-top">
        <div className="flex items-center gap-2 border-b border-line bg-white px-3 py-2.5">
          <Search className="h-5 w-5 shrink-0 text-ink-mute" aria-hidden />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm khoá học, trường, trung tâm, học bổng"
            aria-label="Tìm kiếm toàn hệ thống"
            className="min-h-[44px] flex-1 bg-transparent text-[15px] outline-none"
          />
          <IconButton label="Đóng tìm kiếm" onClick={onClose}>
            <X className="h-5 w-5" aria-hidden />
          </IconButton>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {!results && (
            <div className="text-[14px] text-ink-mute">
              <p>Gõ từ 2 ký tự để tìm. Ví dụ: “data”, “Canada”, “điều dưỡng”, “Lantern”.</p>
            </div>
          )}
          {results && total === 0 && (
            <div className="rounded-2xl border border-line bg-white px-4 py-6 text-center">
              <p className="text-[15px] font-medium">Không có kết quả cho “{q}”</p>
              <p className="mt-1 text-[13px] text-ink-mute">
                Thử từ khoá ngắn hơn, hoặc mở trang Tìm kiếm để dùng bộ lọc theo quốc gia và ngân sách.
              </p>
              <Link href="/explore" onClick={onClose} className="mt-3 inline-block text-[14px] font-medium text-beam-700 underline">
                Mở trang Tìm kiếm
              </Link>
            </div>
          )}
          {results && total > 0 && (
            <>
              <Group
                title={`Khoá học (${results.courses.length})`}
                items={results.courses.map((c) => ({
                  href: `/courses/${c.id}`,
                  label: c.name,
                  meta: `${c.level} • ${c.field}`,
                }))}
              />
              <Group
                title={`Trường (${results.universities.length})`}
                items={results.universities.map((u) => ({ href: `/universities/${u.id}`, label: u.name, meta: `${u.city} • ${u.type}` }))}
              />
              <Group
                title={`Trung tâm tư vấn (${results.agents.length})`}
                items={results.agents.map((a) => ({ href: `/agents/${a.id}`, label: a.name, meta: `${a.city} • ${a.rating}/5` }))}
              />
              <Group
                title={`Học bổng (${results.scholarships.length})`}
                items={results.scholarships.map((s) => ({ href: `/universities/${s.universityId}`, label: s.name, meta: `${s.amount} • hạn ${s.deadline}` }))}
              />
              <Group
                title={`Bài viết (${results.articles.length})`}
                items={results.articles.map((a) => ({ href: `/resources/${a.id}`, label: a.title, meta: `${a.category} • ${a.minutes} phút đọc` }))}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function Toasts() {
  const { toasts } = useApp();
  if (toasts.length === 0) return null;
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 z-[60] flex flex-col items-center gap-2 px-4 sticky-cta-offset">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`w-full max-w-app rounded-xl px-4 py-3 text-[14px] shadow-lift ${
            t.tone === "success" ? "bg-verify text-white" : t.tone === "warn" ? "bg-caution text-white" : "bg-ink text-white"
          }`}
        >
          {t.text}
        </div>
      ))}
    </div>
  );
}

function OfflineBanner() {
  const [offline, setOffline] = useState(false);
  React.useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  if (!offline) return null;
  return (
    <div role="status" className="bg-caution px-4 py-2 text-center text-[13px] text-white">
      Bạn đang offline. Dữ liệu đã lưu vẫn xem được, thao tác mới sẽ được giữ trên thiết bị.
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { profile, notifications } = useApp();
  const [searchOpen, setSearchOpen] = useState(false);
  const unread = notifications.filter((n) => !n.read).length;
  const bare = pathname === "/onboarding" || pathname === "/login" || pathname === "/";

  if (bare) {
    return (
      <>
        <div className="app-min-h mx-auto max-w-app bg-sand">{children}</div>
        <Toasts />
      </>
    );
  }

  return (
    <>
      <div className="app-min-h mx-auto flex max-w-app flex-col bg-sand">
        <OfflineBanner />
        <header className="sticky top-0 z-30 border-b border-line bg-sand/95 backdrop-blur pad-top">
          <div className="flex items-center gap-2 px-4 py-2.5">
            <Logo compact />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-semibold leading-tight">
                {profile.name ? `Chào ${profile.name}` : "Chào bạn"}
              </p>
              <p className="truncate text-[12px] text-ink-mute">
                {profile.completed ? `${profile.level} • ${profile.countries.length} quốc gia đang theo dõi` : "Chưa có Study Profile"}
              </p>
            </div>
            <IconButton label="Tìm kiếm" onClick={() => setSearchOpen(true)}>
              <Search className="h-5 w-5" aria-hidden />
            </IconButton>
            <Link
              href="/notifications"
              aria-label={`Thông báo${unread ? `, ${unread} chưa đọc` : ""}`}
              className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line-strong bg-white text-ink-soft"
            >
              <Bell className="h-5 w-5" aria-hidden />
              {unread > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-[20px] place-items-center rounded-full bg-risk px-1 font-mono text-[10px] text-white">
                  {unread}
                </span>
              )}
            </Link>
            <Link
              href="/profile"
              aria-label="Hồ sơ của bạn"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink font-mono text-[13px] text-white"
            >
              {(profile.name || "B").slice(0, 1).toUpperCase()}
            </Link>
          </div>
        </header>

        <main className="page-bottom-space flex-1 px-4 py-4">{children}</main>

        <nav
          aria-label="Điều hướng chính"
          className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-app border-t border-line bg-white/95 backdrop-blur pad-bottom"
        >
          <ul className="grid grid-cols-5">
            {NAV.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-[64px] flex-col items-center justify-center gap-1 px-1 text-[11px] ${
                      active ? "text-beam-700" : "text-ink-mute"
                    }`}
                  >
                    <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.4 : 1.8} aria-hidden />
                    <span className={active ? "font-semibold" : ""}>{item.label}</span>
                    {active && <span className="sr-only">(đang xem)</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
      {searchOpen && <GlobalSearch onClose={() => setSearchOpen(false)} />}
      <Toasts />
    </>
  );
}

export function MockDataNote() {
  return (
    <div className="mt-6 flex items-center justify-center gap-2">
      <Badge tone="neutral">Toàn bộ dữ liệu trong bản demo là dữ liệu mô phỏng</Badge>
    </div>
  );
}
