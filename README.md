# Hải Đăng — "Du học có bản đồ"

Bản demo web mobile-first cho nền tảng du học kết nối học sinh/sinh viên/người đi làm với
chương trình học, trường, và **trung tâm tư vấn đã xác minh**, trên nguyên tắc minh bạch và
trung lập (không xếp hạng theo tài trợ, không hứa kết quả visa/học bổng/định cư).

Đây là **prototype phía người học**, dữ liệu hoàn toàn mô phỏng, chạy hoàn toàn trên trình
duyệt (localStorage) — không có backend, không có agent/university/admin portal, không thanh
toán thật, không tư vấn pháp lý về visa.

---

## 1. Tóm tắt concept

| | |
|---|---|
| **Định vị** | "Công nghệ cao + trung tâm tư vấn đã xác minh" |
| **3 persona** | Học sinh/sinh viên mới tìm hiểu · Người đi làm cân nhắc đánh đổi & định cư · Phụ huynh kiểm soát ngân sách & theo dõi tiến độ |
| **7 nguyên tắc UX** | Tin cậy trước tiên · Cá nhân hoá không rập khuôn · Luôn giải thích gợi ý (không chỉ "85% phù hợp") · Giảm lo âu hồ sơ giấy tờ · Tiến độ luôn nhìn thấy được · So sánh trung lập (không thiên vị nhà tài trợ) · Mobile-first |
| **Ẩn dụ hình ảnh** | Ngọn hải đăng: chỉ đường, không kéo tàu. Thể hiện qua **Beam Meter** (thanh tiến độ dạng quét đèn) và **Verification Ledger** (sổ kiểm tra xác minh có leader-dot) |

## 2. Sitemap

```
/                          Welcome — định vị, 4 lợi ích, CTA bắt đầu / đăng nhập
/onboarding                11 bước hỏi đáp + Study Profile Summary
/login                     Đăng nhập mô phỏng (nạp hồ sơ mẫu "Minh")
/home                      11 khối cá nhân hoá
/explore /courses          Khám phá — 3 tab: Khoá học · Trường · Trung tâm
  /universities /agents      (4 route dùng chung <ExploreView initialTab=.../>)
/courses/[id]              Chi tiết khoá học
/universities/[id]         Chi tiết trường
/agents/[id]               Chi tiết trung tâm tư vấn (màn hình tin cậy quan trọng nhất)
/compare/agents            Bảng so sánh tối đa 3 trung tâm, 14 tiêu chí
/saved                     Đã lưu — 5 tab theo loại, ghi chú, thẻ, sắp xếp
/my-applyboard             Tổng quan hồ sơ — Kanban / List / Timeline
/my-applyboard/[id]        Chi tiết 1 hồ sơ — 11 giai đoạn, checklist tài liệu, activity log, so sánh thư mời
/documents                 Tài liệu gộp từ mọi hồ sơ
/messages                  Nhắn tin với trung tâm (mô phỏng), câu hỏi gợi ý
/notifications             10 loại thông báo, lọc theo nhóm
/profile                   Study Profile, hoạt động, quyền riêng tư, cài đặt
/resources/[id]            Bài viết (đọc từ trang chủ / kết quả tìm kiếm)
```

Điều hướng chính: **bottom nav 5 mục** — Trang chủ · Khám phá · Đã lưu · My ApplyBoard · Hồ sơ.

## 3. Luồng người dùng chính (đã kiểm thử thủ công)

```
Onboarding → Home → Chi tiết khoá học → Chi tiết trường → Chi tiết trung tâm
  → So sánh trung tâm → Chọn trung tâm → Tạo hồ sơ (Create application)
  → Tải tài liệu → Theo dõi tiến độ hồ sơ trong My ApplyBoard
```

Mọi bước trong luồng trên đều thao tác được bằng dữ liệu mô phỏng và lưu lại vào
localStorage — tải lại trang không mất tiến độ.

## 4. Design system

- **Typeface**: Bricolage Grotesque (display) · Be Vietnam Pro (nội dung, hỗ trợ tiếng Việt
  đầy đủ dấu) · JetBrains Mono (số liệu, ngày tháng, nhãn kỹ thuật). Nạp qua thẻ `<link>`
  trong `app/layout.tsx` — xem ghi chú ở mục 7.
- **Màu**: ink `#12142B` · beam (indigo) `#3B41C9` · verify (teal) `#0E9384` · caution (amber)
  `#B26A00` · risk (đỏ cam) `#D14127` · nền sand `#F6F5F2`/`#EDEBE5` · line `#E3E1DA`/`#CFCCC3`.
  Định nghĩa đầy đủ trong `tailwind.config.ts` và biến CSS trong `app/globals.css`.
- **Bo góc**: 16–20px, shadow mềm, không dùng gradient rực hay dark pattern.
- **Component riêng**: `BeamMeter` (thanh tiến độ dạng quét), `LedgerRow` (dòng thông tin có
  leader-dot kiểu sổ cái), `VerificationBadge` (badge mở sheet giải thích phạm vi xác minh),
  `MatchExplanation` (giải thích gợi ý theo 3 nhóm).

## 5. Cấu trúc thư mục

```
app/                 routes (Next.js App Router)
components/
  ui.tsx             design system: Button, Card, Sheet, Tabs, BeamMeter, LedgerRow, ...
  shell.tsx           AppShell (top bar + bottom nav), GlobalSearch, Toasts
  cards.tsx           CourseCard, UniversityCard, AgentCard, VerificationBadge, MatchExplanation
  explore-view.tsx    logic tìm kiếm/lọc dùng chung cho Explore/Courses/Universities/Agents
lib/
  types.ts            toàn bộ domain types
  data/                mock data: universities, courses, agents, content (scholarships, reviews, ...)
  matching.ts          công thức tính match cho khoá học & trung tâm, mức độ liên quan
  format.ts            format tiền tệ, ngày, nhãn trạng thái
  store.tsx            AppProvider/useApp — state toàn cục + localStorage
```

## 6. Cài đặt & chạy

Yêu cầu: Node.js ≥ 18.18 (khuyến nghị 20+).

```bash
npm install
npm run dev        # http://localhost:3000
```

Build production:

```bash
npm run build
npm run start
```

Kiểm tra kiểu dữ liệu / lint:

```bash
npm run typecheck
npm run lint
```

## 7. Ghi chú kỹ thuật quan trọng

- **Font**: được nạp bằng thẻ `<link>` tới `fonts.googleapis.com` trong `app/layout.tsx`
  (không dùng `next/font/google`) vì môi trường build của tôi chặn domain đó. **Trên máy/CI
  của bạn có internet bình thường, nên chuyển sang `next/font/google`** với
  `subsets: ["latin", "vietnamese"]` để tránh phụ thuộc mạng lúc runtime và giảm layout shift.
  Đây là thay đổi 1 file (`app/layout.tsx`), không ảnh hưởng phần còn lại.
- **Không có biến môi trường** nào cần thiết để chạy — toàn bộ dữ liệu là mock nội bộ.
- **Không gọi API bên ngoài** ở runtime. Toàn bộ trạng thái người dùng (Study Profile, mục đã
  lưu, hồ sơ ApplyBoard, tin nhắn, thông báo) lưu trong `localStorage` dưới khoá `haidang.v1`.
- **PWA cơ bản**: có `app/manifest.ts`, `viewport` với `viewportFit: cover`, icon SVG tại
  `public/icon.svg`.
- Ngày "hiện tại" trong toàn bộ tính toán hạn nộp/deadline được cố định là `2026-07-26`
  (hằng số `TODAY` trong `lib/data/content.ts`) để demo luôn nhất quán — đổi hằng số này nếu
  muốn deadline tính theo ngày thực.

## 8. Deploy lên Vercel (qua GitHub)

1. Đẩy thư mục này lên một repository GitHub mới:
   ```bash
   git init
   git add .
   git commit -m "Hải Đăng — study-abroad demo"
   git branch -M main
   git remote add origin <URL repo của bạn>
   git push -u origin main
   ```
2. Vào [vercel.com](https://vercel.com) → **Add New → Project** → chọn repo vừa tạo.
3. Framework Preset: Vercel tự nhận diện **Next.js**. Không cần khai báo Environment
   Variables. Build Command mặc định `next build`, Output mặc định — giữ nguyên.
4. Deploy. Không cần cấu hình gì thêm vì không có backend/API key nào.

## 9. Giới hạn phạm vi (chủ đích, theo yêu cầu đề bài)

- Chỉ phía người học — không có portal cho trung tâm tư vấn, trường, hay quản trị viên.
- Không có thanh toán thật, không tích hợp API trường/trung tâm thật.
- Không đưa ra tư vấn visa/định cư mang tính pháp lý hay cam kết kết quả.
- Toàn bộ trường, trung tâm, học bổng, đánh giá là dữ liệu **hư cấu**, được gắn nhãn "dữ liệu
  mô phỏng" ở nhiều nơi trong ứng dụng.
