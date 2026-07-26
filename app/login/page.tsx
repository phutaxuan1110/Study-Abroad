"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { Logo } from "@/components/shell";
import { Button, Disclaimer, Field, Input, LinkButton } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const { loadDemoProfile, login } = useApp();
  const [email, setEmail] = useState("minh@example.com");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState("");

  const submit = () => {
    if (!email.includes("@")) {
      setError("Email cần có dấu @. Ví dụ: ten@example.com");
      return;
    }
    if (password.length < 6) {
      setError("Mật khẩu cần ít nhất 6 ký tự.");
      return;
    }
    setError("");
    login();
    loadDemoProfile();
    router.push("/home");
  };

  return (
    <div className="flex min-h-[100dvh] flex-col px-5 pad-top pad-bottom">
      <header className="py-4">
        <Logo />
      </header>
      <div className="flex-1">
        <h1 className="text-[26px] font-semibold leading-tight">Đăng nhập</h1>
        <p className="mt-1.5 text-[14px] text-ink-mute">
          Đây là đăng nhập mô phỏng. Không có dữ liệu nào được gửi ra ngoài thiết bị của bạn.
        </p>

        <div className="mt-6">
          <Field label="Email" htmlFor="email" error={error && error.includes("Email") ? error : undefined}>
            <Input id="email" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="Mật khẩu" htmlFor="password" error={error && error.includes("Mật khẩu") ? error : undefined}>
            <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <Button full onClick={submit}>
            Đăng nhập và nạp hồ sơ mẫu
          </Button>
          <div className="mt-3">
            <Disclaimer>
              Hồ sơ mẫu thuộc về “Minh”, 3 năm kinh nghiệm IT, GPA 7.1, IELTS 6.0, ngân sách 25.000/năm. Bạn có thể sửa mọi câu trả lời trong phần Hồ sơ.
            </Disclaimer>
          </div>
        </div>
      </div>
      <div className="space-y-2 pt-4">
        <LinkButton href="/onboarding" variant="secondary" full>
          Tôi chưa có hồ sơ, bắt đầu từ đầu
        </LinkButton>
        <p className="text-center text-[12px] text-ink-mute">
          <Link href="/" className="underline">
            Quay lại trang giới thiệu
          </Link>
        </p>
      </div>
    </div>
  );
}
