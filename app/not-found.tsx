import { LinkButton } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="py-10 text-center">
      <p data-mono className="mb-2 text-ink-mute">
        404
      </p>
      <h1 className="text-[22px] font-semibold">Trang này không tồn tại</h1>
      <p className="mx-auto mt-1.5 max-w-[34ch] text-[14px] text-ink-mute">
        Đường dẫn có thể đã đổi. Quay lại trang chủ để tiếp tục từ lộ trình của bạn.
      </p>
      <div className="mt-4 flex justify-center gap-2">
        <LinkButton href="/home" size="sm">
          Về trang chủ
        </LinkButton>
        <LinkButton href="/explore" size="sm" variant="secondary">
          Khám phá lựa chọn
        </LinkButton>
      </div>
    </div>
  );
}
