# 01 — TỔNG QUAN DỰ ÁN

## 1.1. Chủ đầu tư

**Tổ chức dựa vào cộng đồng CBO Sát Cánh**
(trước đây: Câu lạc bộ Thanh Niên Trẻ Sát Cánh Cộng Đồng — tên ngắn CLB Thanh Niên Sát Cánh)

- Thành lập: 04/12/2022
- Lĩnh vực: y tế cộng đồng và thiện nguyện xã hội
- Trọng tâm: chăm sóc sức khỏe, phòng chống HIV/AIDS, hỗ trợ người yếu thế
- Liên hệ:
  - Fanpage: **CBO SÁT CÁNH** — `https://www.facebook.com/satcanhkg68`
  - Hotline: 0967.206.095 – 0396.433.095
  - Email: support@satcanh.angiang.vn (hiển thị chính) — contact@satcanh.angiang.vn (trang Liên hệ)
  - Website: `https://satcanh.angiang.vn`

> Tên tổ chức hiển thị lấy từ `site_settings.site`, **không hard-code** trong component.
> Admin đổi tên tại `/admin/giao-dien` → Thương hiệu.

## 1.2. Mục tiêu dự án

1. Website giới thiệu tổ chức, dịch vụ, tin tức – hoạt động trên mọi thiết bị.
2. Hệ quản trị nội dung (CMS) `/admin`: admin tự sửa mọi thứ không cần đụng code —
   bài viết, dịch vụ, đối tác, đội ngũ, slider, màu giao diện, logo, tên tổ chức,
   màn hình chờ.
3. Nhận câu hỏi từ khách qua form liên hệ: lưu Supabase (bản chính, **không** chuyển
   dữ liệu sang dịch vụ bên thứ ba).
4. Công cụ **tạo và gửi thẻ nhân viên** trực tuyến (tạo thẻ, xuất ảnh/PDF, gửi đơn
   cho admin duyệt, in hàng loạt).
5. **Không gian làm việc nội bộ** cho thành viên (`/feed`): bảng tin, hồ sơ, nhiệm vụ,
   dự án, hoạt động, tài liệu, thông báo, huy chương, xếp hạng, đóng góp.
6. Quản lý thành viên: tự đăng ký (`/dang-ky`), admin duyệt (`/admin/dang-ky`),
   phân chức vụ & nhóm quyền.
7. Hệ màu động + **giao diện Tết Đinh Mùi 2027** có thể tắt/bật, có loader riêng.
8. SEO cơ bản: metadata, ảnh OG động (`/api/og`). `sitemap.xml` / `robots.txt` là tệp tĩnh tự thêm trong `public/`; hiện chưa có sẵn trong repo.

## 1.3. Phạm vi hiện tại

**Đã có**

- Trang khách: `/`, `/tin-tuc`, `/tin-tuc/[slug]`, `/lien-he`, `/dang-ky`,
  `/dang-nhap`, `/tao-the`, `/gui-the`.
- Trang nội bộ `/feed` và các trang con (chỉ thành viên đã đăng nhập).
- CMS `/admin` với **3 vai trò** và **56 trang** (xem [06](./06-trang-admin-cms.md)).
- Hệ màu động 3 lớp, preset Tết (mặc định) + bộ xanh nhận diện cũ.
- Form liên hệ + newsletter, chống spam honeypot + rate limit.
- Tạo/gửi thẻ nhân viên có Cloudflare Turnstile.
- Giao diện Tết: màu đỏ – vàng, hoa lá rơi, linh vật chúc Tết, loader Tết, logo Tết.
- Tìm kiếm bài viết nhanh (`Ctrl/⌘ + K`, gọi `/api/search`).

**Chưa làm / để sau**

- Thanh toán trực tuyến.
- Đa ngôn ngữ (chỉ tiếng Việt).
- Ứng dụng di động riêng.
- Chatbot / AI.

> Ghi chú lịch sử: bản tài liệu đầu ghi "phiên bản đầu không có tài khoản thành viên".
> Nay đã có: thành viên tự đăng ký, đăng nhập, dùng `/feed`.

## 1.4. Các bên liên quan

| Vai trò | Người / Nhóm |
|---|---|
| Người ra yêu cầu | Ban điều hành CBO Sát Cánh |
| Người duyệt nội dung | Ban điều hành |
| Quản trị website | `admin` trong CMS |
| Người đăng bài | `editor` |
| Người theo dõi form | `collaborator` |
| Thành viên | Tài khoản `/feed` (vai trò `collaborator` trở lên) |
| Kỹ thuật | Lập trình viên triển khai dự án |

## 1.5. Tiêu chí thành công

- Hiển thị tốt trên điện thoại (phần lớn lượt truy cập).
- Trang chủ nạp dưới 3 giây trên 4G.
- Admin sửa nội dung, màu, logo, loader, tên tổ chức mà không cần lập trình viên.
- Câu hỏi từ form hiện ngay trong CMS (bảng `contact_messages`).
- Thành viên tự đăng ký – được duyệt – dùng được `/feed`.
- Website chạy công khai trên `https://satcanh.angiang.vn`, có HTTPS.

## 1.6. Rủi ro đã nhận diện

| Rủi ro | Ảnh hưởng | Cách xử lý trong hệ thống |
|---|---|---|
| Ảnh Google Drive bị đổi quyền | Ảnh vỡ | `lib/drive-link.ts` chuẩn hoá link; ưu tiên upload vào Storage |
| Lỗi khi ghi form vào Supabase | Khách tưởng đã gửi nhưng mất câu hỏi | API trả lỗi rõ ràng kèm hotline; ghi log server |
| Tài khoản chờ duyệt | Không vào được | `/admin/dang-ky` duyệt; `profiles.is_active` kiểm soát |
| Spam form / thẻ | Rác dữ liệu | Honeypot + rate limit (`lib/rate-limit.ts`) + Turnstile (thẻ) |
| XSS qua nội dung rich text | Bảo mật | `sanitize-html` (`lib/sanitize.ts`) + RLS |
| Tài liệu nội bộ lộ ra ngoài | Rò rỉ | Bucket private `internal-docs` + policy `can_manage_collab()` |
