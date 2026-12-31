# 12 — TRẠNG THÁI HIỆN TẠI & VIỆC CÒN LẠI

Cập nhật theo mã nguồn nhánh `main`, commit mới nhất `e7b92d3` (2026-12-31).
Tổng cộng 82 commit từ 2026-10-06.

## 12.1. Đã xong

| Nhóm | Nội dung | Trạng thái |
|---|---|---|
| Khung dự án | Next.js 16 App Router, TypeScript, Tailwind v4, Supabase, `proxy.ts` | ✅ |
| Trang khách | `/`, `/tin-tuc`, `/tin-tuc/[slug]`, `/lien-he`, `/dang-ky`, `/dang-nhap`, `/tao-the`, `/gui-the` | ✅ |
| Trang chủ | 13 khối theo `app/page.tsx`, gồm hero, dịch vụ, tin nổi bật, đối tác, đội ngũ, bản đồ, CTA | ✅ |
| Form liên hệ | `/api/contact`: validate, honeypot, rate limit 3/10 phút, ghi Supabase + bản sao Google Sheets | ✅ |
| Newsletter | `/api/newsletter`: 5/10 phút, chống trùng email, bản sao Sheets | ✅ |
| SEO | Metadata động, `metadataBase`, ảnh OG `/api/og` | ✅ (chưa có sitemap/robots) |
| CMS `/admin` | 14 nhóm / 26 mục menu + trang ngoài menu, **56 `page.tsx`** | ✅ |
| Phân quyền | 3 vai trò, `position_groups`, `canManageCollab`, `requireRole`, RLS 92 policy | ✅ |
| Storage | `site-assets` (public), `internal-docs` (private, 10 MB) | ✅ |
| Mạng xã hội nội bộ | `/feed` và 12 trang con (bảng tin, hồ sơ, thành viên, nhiệm vụ, dự án, hoạt động, tài liệu, tin nội bộ, thông báo, xếp hạng, huy chương, thẻ, việc của tôi) | ✅ |
| Thẻ nhân viên | `/tao-the`, `/gui-the` (Turnstile), duyệt & in ở `/admin/the-nhan-vien/in`, 20 bảng màu + 15 kiểu trang trí | ✅ |
| Hệ màu động | 3 lớp, `THEME_VERSION = 2`, 6 preset, `ThemeSwitcher` + đổi màu cộng tác trong admin/feed | ✅ |
| Giao diện Tết 2027 | `DEFAULT_THEME` đỏ – vàng, hoa lá rơi, 10 linh vật, lời chúc ngẫu nhiên, logo Tết 6 biến thể | ✅ |
| Loader Tết | `TetLoader` (logo + "Đang tải…"), chọn classic/tết trong `/admin/giao-dien` | ✅ |
| Icon Facebook | SVG trong `Footer` và `/lien-he` (commit `e7b92d3`) | ✅ |
| Đối tác | Trang sửa riêng, sửa hàng loạt, upload + crop logo, thứ tự không trùng | ✅ |
| Tài liệu | Bộ `docs/01`–`13` + phụ lục, `README.md` | ✅ |

## 12.2. Đang có nhưng cần lưu ý

| Hạng mục | Ghi chú |
|---|---|
| `PROBE_NO_AUTH` / `PROBE_USER` | Còn trong mã, chỉ tác dụng ngoài production; nên gỡ khi bàn giao |
| `sitemap.xml`, `robots.txt` | Chưa có trong thư mục `public/` |
| Turnstile | Mới áp cho `/gui-the`; form liên hệ chưa bật |
| Rate limit | Trong bộ nhớ (1 instance); chưa chuyển KV |
| Trang mặc định `robots.txt` | Đang dựa vào thuộc tính mặc định của Next/Vercel |
| Ảnh SEO trên bài viết | Dùng `/api/og` theo tiêu đề; ảnh bìa thật chưa truyền qua tham số |

## 12.3. Việc còn lại

| # | Việc | Ưu tiên |
|---|---|---|
| 1 | Gỡ `PROBE_NO_AUTH` + `PROBE_USER` khỏi `lib/auth.ts` và `lib/supabase/update-session.ts` | Cao |
| 2 | Thêm `public/robots.txt` + `app/sitemap.ts` (hoặc `public/sitemap.xml`) | Trung bình |
| 3 | Cấu hình `TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` trên Vercel (và bật cho form liên hệ) | Cao |
| 4 | Thêm `GOOGLE_SHEETS_WEBHOOK` + `GOOGLE_SHEETS_SECRET` nếu muốn sao lưu Sheets | Trung bình |
| 5 | Đổi `NEXT_PUBLIC_SITE_URL` trên Vercel thành `https://satcanh.angiang.vn` | Cao |
| 6 | Chạy `supabase db push` lên project thật (nếu migration chưa đồng bộ) | Cao |
| 7 | Rà Lighthouse trang chủ (mục tiêu ≥ 85) | Trung bình |
| 8 | Ôn lại chữ ký "Tết Đinh Mùi 2027" sau Tết → trả theme xanh nếu cần | Sau Tết |
| 9 | Thêm ảnh hoạt động thực tế & chân dung ban điều hành ([13](./13-danh-sach-can-cung-cap.md)) | Trung bình |

## 12.4. Checklist nghiệm thu

- [x] Trang chủ hiển thị đủ các khối
- [x] Mobile 360px không tràn ngang, menu trượt mở được
- [x] Gọi hotline bằng nút nổi
- [x] Form liên hệ ghi vào Supabase (Sheets cần webhook)
- [x] Đăng bài → hiện ở `/tin-tuc`, có link SEO
- [x] Admin đổi màu → khách mở tab ẩn danh thấy màu mới
- [x] Khách chỉnh màu → reload vẫn giữ; "Khôi phục mặc định" về màu admin
- [x] `editor` không vào được `/admin/giao-dien`, `/admin/tai-khoan`
- [x] `collaborator` xem câu hỏi liên hệ, không sửa bài
- [x] Tải ảnh banner lên CMS → trang chủ hiển thị
- [ ] Lighthouse Performance ≥ 85 (chưa đo lại)
- [x] Không có bí mật trong mã đã commit

## 12.5. Mốc lịch sử

| Ngày | Mốc |
|---|---|
| 2026-10-06 | Scaffold Next.js 16 + tài liệu dự án đầu tiên |
| 2026-10-06 | Trang khách đầu tiên + API form & newsletter |
| 2026-10 | CMS, phân quyền 3 lớp, thẻ nhân viên, `/feed` |
| 2026-11 | Hệ màu động, đối tác, Turnstile, tối ưu thẻ |
| 2026-12 | Giao diện Tết 2027, logo Tết, loader Tết, sửa icon Facebook |
| 2026-12-31 | Cập nhật toàn bộ README + `docs/01`–`13` theo hiện trạng |
