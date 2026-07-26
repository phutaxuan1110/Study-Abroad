"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, Check, ChevronDown, Info, X } from "lucide-react";

export type Tone = "neutral" | "beam" | "verify" | "caution" | "risk";

const toneClasses: Record<Tone, string> = {
  neutral: "bg-sand-deep text-ink-soft border-line-strong",
  beam: "bg-beam-50 text-beam-700 border-beam-200",
  verify: "bg-verify-50 text-verify-700 border-verify/30",
  caution: "bg-caution-50 text-caution-700 border-caution/30",
  risk: "bg-risk-50 text-risk-700 border-risk/30",
};

export function Badge({
  children,
  tone = "neutral",
  icon,
  className = "",
}: {
  children: React.ReactNode;
  tone?: Tone;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-[3px] text-[12px] font-medium leading-tight ${toneClasses[tone]} ${className}`}
    >
      {icon}
      {children}
    </span>
  );
}

type ButtonProps = {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
  full?: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
const variants = {
  primary: "bg-beam text-white hover:bg-beam-700",
  secondary: "bg-white text-ink border border-line-strong hover:bg-sand-deep",
  ghost: "text-beam-700 hover:bg-beam-50",
  danger: "bg-risk text-white hover:bg-risk-700",
};
const sizes = { sm: "min-h-[40px] px-4 text-[14px]", md: "min-h-[48px] px-5 text-[15px]" };

export function Button({ variant = "primary", size = "md", full, className = "", ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      className={`${buttonBase} ${variants[variant]} ${sizes[size]} ${full ? "w-full" : ""} ${className}`}
    />
  );
}

export function LinkButton({
  href,
  variant = "primary",
  size = "md",
  full,
  className = "",
  children,
}: {
  href: string;
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  full?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`${buttonBase} ${variants[variant]} ${sizes[size]} ${full ? "w-full" : ""} ${className}`}
    >
      {children}
    </Link>
  );
}

export function IconButton({
  label,
  children,
  active,
  ...rest
}: { label: string; active?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border transition-colors ${
        active ? "border-beam bg-beam-50 text-beam-700" : "border-line-strong bg-white text-ink-soft hover:bg-sand-deep"
      }`}
    >
      {children}
    </button>
  );
}

export function Card({
  children,
  className = "",
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "li" | "section" | "article";
}) {
  const Tag = as;
  return <Tag className={`rounded-2xl border border-line bg-white shadow-card ${className}`}>{children}</Tag>;
}

export function SectionHeader({
  eyebrow,
  title,
  action,
  hint,
}: {
  eyebrow?: string;
  title: string;
  action?: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        {eyebrow && (
          <div data-mono className="mb-1 text-ink-mute">
            {eyebrow}
          </div>
        )}
        <h2 className="text-[19px] font-semibold leading-tight">{title}</h2>
        {hint && <p className="mt-1 text-[13px] text-ink-mute">{hint}</p>}
      </div>
      {action}
    </div>
  );
}

export function Chip({
  children,
  selected,
  onClick,
  ...rest
}: { children: React.ReactNode; selected?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      {...rest}
      className={`min-h-[44px] rounded-full border px-4 text-[14px] transition-colors ${
        selected ? "border-beam bg-beam text-white" : "border-line-strong bg-white text-ink-soft hover:bg-sand-deep"
      }`}
    >
      {selected && <Check className="mr-1 inline h-4 w-4" aria-hidden />}
      {children}
    </button>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
  htmlFor,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  htmlFor?: string;
}) {
  return (
    <div className="mb-4">
      <label htmlFor={htmlFor} className="mb-1 block text-[14px] font-medium">
        {label}
      </label>
      {hint && <p className="mb-2 text-[12.5px] text-ink-mute">{hint}</p>}
      {children}
      {error && (
        <p className="mt-1 flex items-center gap-1 text-[12.5px] text-risk-700">
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden /> {error}
        </p>
      )}
    </div>
  );
}

const controlClass =
  "w-full min-h-[48px] rounded-xl border border-line-strong bg-white px-3.5 text-[15px] placeholder:text-ink-mute";

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${controlClass} ${props.className ?? ""}`} />;
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${controlClass} py-3 ${props.className ?? ""}`} />;
}

export function Select({
  children,
  ...rest
}: React.SelectHTMLAttributes<HTMLSelectElement> & { children: React.ReactNode }) {
  return (
    <div className="relative">
      <select {...rest} className={`${controlClass} appearance-none pr-10 ${rest.className ?? ""}`}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" aria-hidden />
    </div>
  );
}

export function Tabs({
  tabs,
  value,
  onChange,
  idPrefix,
}: {
  tabs: { key: string; label: string; count?: number }[];
  value: string;
  onChange: (k: string) => void;
  idPrefix: string;
}) {
  return (
    <div role="tablist" aria-label="Bộ lọc nội dung" className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1">
      {tabs.map((t) => {
        const selected = t.key === value;
        return (
          <button
            key={t.key}
            role="tab"
            id={`${idPrefix}-tab-${t.key}`}
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel-${t.key}`}
            onClick={() => onChange(t.key)}
            className={`min-h-[44px] whitespace-nowrap rounded-full px-4 text-[14px] font-medium transition-colors ${
              selected ? "bg-ink text-white" : "bg-white text-ink-soft border border-line"
            }`}
          >
            {t.label}
            {typeof t.count === "number" && <span className="ml-1.5 opacity-70">{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function Sheet({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button aria-label="Đóng" onClick={onClose} className="absolute inset-0 bg-ink/40" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative flex max-h-[88dvh] w-full max-w-app flex-col rounded-t-3xl border border-line bg-white pad-bottom"
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="text-[17px] font-semibold">{title}</h2>
          <IconButton label="Đóng" onClick={onClose}>
            <X className="h-5 w-5" aria-hidden />
          </IconButton>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4">{children}</div>
        {footer && <div className="border-t border-line px-4 py-3">{footer}</div>}
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  body,
  action,
  icon,
}: {
  title: string;
  body: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <Card className="px-5 py-8 text-center">
      <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-sand-deep text-ink-soft">
        {icon ?? <Info className="h-5 w-5" aria-hidden />}
      </div>
      <h3 className="text-[17px] font-semibold">{title}</h3>
      <p className="mx-auto mt-1 max-w-[34ch] text-[14px] text-ink-mute">{body}</p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </Card>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-sand-deep ${className}`} />;
}

/** Signature element: a segmented beam that reads like a lighthouse sweep. */
export function BeamMeter({ percent, label }: { percent: number; label?: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span data-mono className="text-ink-mute">
          {label ?? "Mức sẵn sàng"}
        </span>
        <span className="font-mono text-[15px] font-semibold text-ink">{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Mức sẵn sàng của hồ sơ"}
        className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-sand-deep"
      >
        <div
          className="beam-ticks h-full rounded-full bg-gradient-to-r from-beam-700 to-beam transition-[width] duration-500"
          style={{ width: `${Math.max(4, percent)}%` }}
        />
      </div>
    </div>
  );
}

export function LedgerRow({
  label,
  value,
  tone = "neutral",
  meta,
}: {
  label: string;
  value: React.ReactNode;
  tone?: Tone;
  meta?: string;
}) {
  const dot: Record<Tone, string> = {
    neutral: "bg-line-strong",
    beam: "bg-beam",
    verify: "bg-verify",
    caution: "bg-caution",
    risk: "bg-risk",
  };
  return (
    <div className="flex items-baseline gap-2 py-2.5">
      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dot[tone]}`} aria-hidden />
      <span className="text-[14px] text-ink">{label}</span>
      <span className="ledger-leader h-[6px] min-w-[12px] flex-1" aria-hidden />
      <span className="text-right text-[13px] font-medium text-ink-soft">{value}</span>
      {meta && <span className="font-mono text-[11px] text-ink-mute">{meta}</span>}
    </div>
  );
}

export function Disclaimer({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex gap-2 rounded-xl bg-sand-deep px-3 py-2.5 text-[12.5px] leading-relaxed text-ink-soft">
      <Info className="mt-[2px] h-4 w-4 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

export function ScrollRow({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div aria-label={label} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1">
      {children}
    </div>
  );
}
