import type { ApplicationStatus, DocumentStatus } from "@/lib/types";

export const money = (n: number, currency = "") =>
  `${n.toLocaleString("vi-VN")}${currency ? ` ${currency}` : ""}`;

export const vnd = (n: number) => `${(n / 1_000_000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} triệu đồng`;

export const monthsToText = (m: number) => (m % 12 === 0 ? `${m / 12} năm` : `${m} tháng`);

export const STATUS_LABEL: Record<ApplicationStatus, string> = {
  draft: "Nháp",
  documents: "Đang chuẩn bị tài liệu",
  ready: "Sẵn sàng nộp",
  submitted: "Đã nộp",
  review: "Trường đang xét",
  "info-requested": "Cần bổ sung thông tin",
  offer: "Đã có thư mời",
  unsuccessful: "Không thành công",
  withdrawn: "Đã rút hồ sơ",
};

export const STATUS_ORDER: ApplicationStatus[] = [
  "draft",
  "documents",
  "ready",
  "submitted",
  "review",
  "info-requested",
  "offer",
  "unsuccessful",
  "withdrawn",
];

export const STATUS_TONE: Record<ApplicationStatus, "neutral" | "beam" | "verify" | "caution" | "risk"> = {
  draft: "neutral",
  documents: "caution",
  ready: "beam",
  submitted: "beam",
  review: "beam",
  "info-requested": "caution",
  offer: "verify",
  unsuccessful: "risk",
  withdrawn: "neutral",
};

export const DOC_STATUS_LABEL: Record<DocumentStatus, string> = {
  "not-started": "Chưa bắt đầu",
  uploaded: "Đã tải lên",
  checking: "Đang kiểm tra",
  accepted: "Đã chấp nhận",
  revision: "Cần chỉnh sửa",
  expired: "Đã hết hiệu lực",
};

export const DOC_STATUS_TONE: Record<DocumentStatus, "neutral" | "beam" | "verify" | "caution" | "risk"> = {
  "not-started": "neutral",
  uploaded: "beam",
  checking: "beam",
  accepted: "verify",
  revision: "caution",
  expired: "risk",
};

export const daysUntil = (isoOrDmy: string) => {
  const d = isoOrDmy.includes("-") ? new Date(isoOrDmy) : parseDmy(isoOrDmy);
  const now = new Date("2026-07-26T00:00:00");
  return Math.round((d.getTime() - now.getTime()) / 86400000);
};

export function parseDmy(s: string) {
  const [d, m, y] = s.split("/").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export const dmy = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
};
