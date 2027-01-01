# 05 — TRANG KHÁCH & MẠNG XÃ HỘI NỘI BỘ

Toàn bộ chữ hiển thị lấy từ `site_settings` và các bảng dữ liệu (cache 60 giây).
Sửa trong CMS → người dùng tải lại là thấy.

## 5.1. Danh sách trang hiện có

| Trang | Đường dẫn | Ai xem được |
|---|---|---|
| Trang chủ | `/` | Công khai |
| Danh sách tin | `/tin-tuc` | Công khai |
| Chi tiết bài | `/tin-tuc/[slug]` | Công khai |
| Liên hệ | `/lien-he` | Công khai |
| Đăng ký thành viên | `/dang-ky` | Công khai |
| Đăng nhập | `/dang-nhap` | Công khai |
| Chính sách bảo mật | `/chinh-sach-bao-mat` | Công khai — **giữ theme gốc, không áp dụng theme Tết** |
| Điều khoản sử dụng | `/dieu-khoan` | Công khai — **giữ theme gốc, không áp dụng theme Tết** |
| Tạo thẻ | `/tao-the` | **Đã ngừng** (`CARD_PUBLIC_CLOSED`) — chỉ hiện thông báo |
| Gửi đơn tạo thẻ | `/gui-the` | **Đã ngừng** — chuyển hướng về `/tao-the` |
| Mạng xã hội nội bộ | `/feed` và trang con | Thành viên đã đăng nhập |

Không còn `/admin/login` riêng: đường dẫn này chuyển về `/dang-nhap`
(đăng nhập dùng chung cho admin và thành viên).

## 5.2. Header

Menu lấy từ `lib/header.ts` (admin chỉnh được trong `/admin/giao-dien` → Header):

```
[Logo]    Trang chủ · Giới thiệu (#gioi-thieu) · Dịch vụ (#dich-vu) ·
          Tin tức (/tin-tuc) · Đội ngũ (#doi-ngu) · Đối tác (#doi-tac) · Liên hệ (/lien-he)
                                                [Ô tìm kiếm ⌘K] [Nút CTA]
```

| Breakpoint | Hành vi |
|---|---|
| ≥ 1024px | Menu ngang đầy đủ + ô tìm kiếm |
| < 1024px | Nút hamburger → menu trượt |

- Logo lấy từ `settings.brand.logoWide` (fallback `public/images/brand/`).
- Header trong suốt ở đầu trang, có nền sau khi cuộn.
- Ô tìm kiếm (`SearchModal`) gọi `GET /api/search?q=...` trả tối đa 6 bài.

## 5.3. Trang chủ `/` — một trang cuộn

Thứ tự component đúng theo `app/page.tsx`:

| # | Component | Nguồn dữ liệu | Nội dung |
|---|---|---|---|
| 1 | `Header` | `site_settings.header`, `brand` | Menu, logo, CTA |
| 2 | `Hero` / `HeroSlider` | `site_settings.hero`, bảng `hero_slides` | Banner, tiêu đề, phụ đề, nút, thanh gợi ý cuộn |
| 3 | `AboutSection` | `site_settings.about` | Giới thiệu (2 đoạn) |
| 4 | `VisionMissionValues` | `vision`, `mission`, `values` | Tầm nhìn – Sứ mệnh – Giá trị |
| 5 | `ServicesSection` | bảng `services` | Dịch vụ, thẻ có icon |
| 6 | `FeaturedPosts` | `posts` (`is_featured`), fallback 3 bài mới nhất | Tin nổi bật |
| 7 | `PartnersSection` | `partner_groups` + `partners` | Logo đối tác theo nhóm |
| 8 | `TeamSection` | `team_members` | Đội ngũ |
| 9 | `ContactFormSection` | `site_settings.contact` | Form liên hệ nhanh |
| 10 | `MapContactSection` | `site_settings.map`, `contact` | Bản đồ + thông tin liên hệ |
| 11 | `CtaSection` | `site_settings` | Lời kêu gọi hành động |
| 12 | `Footer` | `site_settings.footer`, `contact` | Logo, liên hệ, Fanpage (SVG Facebook), dòng bản quyền |
| 13 | `FloatingContact` | `site_settings.contact` | Nút nổi gọi / Zalo / Messenger / Hỏi thêm |

**Đăng ký nhận tin** (`NewsletterForm`) nằm ở footer và section CTA.

### Nút nổi liên hệ (`FloatingContact`)

- Gọi hotline (`tel:`), Zalo (`https://zalo.me/<số>`), Messenger (`fanpage_url`), và liên kết `/lien-he`.
- Icon Messenger/Facebook dùng SVG; không còn ký tự Unicode thay icon.

### Không khí Tết

- Thành phần `TetDecorations`, `TetMascotBadge`, hoa lá rơi và CSS Tết.
- Bật mặc định; từng khách tắt được — lưu ở `localStorage` khoá
  `cbosc.tet2027.enabled` (`lib/tet.ts`).
- Trang chủ **không còn** nút bật/tắt Tết riêng; điều khiển nằm ở
  `ThemeSwitcher` / `/admin/giao-dien`.

## 5.4. `/tin-tuc` — danh sách bài viết

- Lọc theo `category`: **Tất cả · Tin tức · Hoạt động** (query `?category=`).
- Ô tìm kiếm trong danh sách: `?q=`.
- Phân trang **12 bài/trang**, query `?trang=2`.
- Thẻ bài viết (`PostCard`): ảnh bìa, danh mục, ngày, tiêu đề, tóm tắt.
- Trạng thái rỗng: *"Chưa có bài viết nào."*

## 5.5. `/tin-tuc/[slug]`

- Breadcrumb `Trang chủ / Tin tức / [Tiêu đề]`.
- Ảnh bìa, tiêu đề, ngày, tác giả (`PostAuthor` — đọc từ view `public_authors`).
- Nội dung: `content_html` (TipTap) hoặc `content_md` (markdown, `react-markdown` + `remark-gfm`).
- `CopyLinkButton` chia sẻ bài.
- SEO: metadata động, `meta_title`, `meta_description`, ảnh OG qua `/api/og`.

## 5.6. `/lien-he`

| Cột trái | Cột phải |
|---|---|
| Tiêu đề + mô tả | **Form**: Họ tên · SĐT · Email · Dịch vụ · Nội dung · ô đồng ý Chính sách bảo mật · Gửi |
| Hotline, Email, Fanpage (icon SVG Facebook), Zalo | Nút Messenger / Zalo |
| Bản đồ nhúng | |

Trạng thái form: đang gửi (khóa nút) → thành công (*"Đã gửi. Chúng tôi sẽ liên hệ
lại với bạn sớm nhất."*) / thất bại (bảng đỏ + gửi lại).

Chi tiết API: [09-api-form-va-tin.md](./09-api-form-va-tin.md).

## 5.7. `/dang-ky` — đăng ký thành viên

- Họ tên, email, username, mật khẩu, SĐT…
- Tạo `auth.users` + `account_requests` (chờ admin duyệt) — không tự động kích hoạt.
- Cooldown gửi lại; kiểm tra trùng email/username.
- Admin duyệt ở `/admin/dang-ky`.

## 5.8. `/dang-nhap`

- Đăng nhập bằng **email hoặc username** (`resolve_login_identifier`).
- Sau khi đăng nhập: quay lại `?den=` nếu hợp lệ (`/admin...` hoặc `/feed...`),
  không thì về `/feed`.
- Tài khoản chưa có hồ sơ → hiện *"Tài khoản chưa được cấp quyền"*.
- Hỗ trợ quên mật khẩu qua Supabase Auth.

## 5.9. `/tao-the` và `/gui-the` — thẻ nhân viên (ĐÃ NGỪNG 01/01/2027)

> Trạng thái hiện tại: cờ `CARD_PUBLIC_CLOSED = true` trong `lib/card/config.ts` buộc
> `cardPublicEnabled = false`; `/tao-the` chỉ render màn hình "Trang tạo thẻ đã ngừng hoạt
> động", `/gui-the` chuyển hướng về đó, `/api/card-requests` trả `403`. Mục "Thẻ nhân viên"
> đã bị gỡ khỏi menu `/feed` và chân trang. Phần mô tả dưới đây giữ lại để tham khảo khi mở lại.

- `/tao-the`: xem trước thẻ ngay trên trình duyệt — chọn kiểu thẻ (`executive`/`member`),
  kích thước, mẫu màu (`cbo`/`green`/`brown`/`purple`), kiểu trang trí (`motif`),
  logo, ảnh đại diện; hiển thị mặt trước/sau.
- `/gui-the`: gửi đơn tạo thẻ — điền họ tên, chức vụ, mã nhân viên, tải avatar,
  **Turnstile**, rồi `POST /api/card-requests`.
- Admin duyệt và in theo dõi ở `/admin/the-nhan-vien/in`.

## 5.10. `/feed` — mạng xã hội nội bộ (chỉ thành viên)

Chặn bởi `proxy.ts`: chưa đăng nhập bị chuyển về `/dang-nhap?den=/feed`.

| Trang | Đường dẫn | Nội dung |
|---|---|---|
| Bảng tin | `/feed` | Đăng bài (`member_posts`), ảnh, thích, bình luận, ghim |
| Hồ sơ | `/feed/ho-so` | Hồ sơ cá nhân, avatar, bio, SĐT, Facebook, Zalo |
| Danh bạ | `/feed/thanh-vien`, `/feed/thanh-vien/[id]` | Thành viên đang hoạt động (`member_directory`) |
| Nhiệm vụ | `/feed/nhiem-vu/[id]` | Chi tiết, nhận việc, nộp báo cáo |
| Việc của tôi | `/feed/viec-cua-toi` | Việc được giao |
| Dự án | `/feed/du-an` | Dự án đang tham gia |
| Hoạt động | `/feed/hoat-dong` | Hoạt động, đăng ký, điểm danh |
| Tài liệu | `/feed/tai-lieu` | Tài liệu nội bộ (bucket private, link ký tạm) |
| Tin nội bộ | `/feed/tin-noi-bo`, `/feed/tin-noi-bo/[slug]` | Bản tin nội bộ |
| Thông báo | `/feed/thong-bao` | `notifications` |
| Huy chương | `/feed/huy-chuong` | Huy chương cá nhân |
| Xếp hạng | `/feed/xep-hang` | Bảng xếp hạng điểm đóng góp |
| Thẻ của tôi | `/feed/the` | Đã đóng — hiện thông báo tính năng đã ngừng |

## 5.11. Yêu cầu kỹ thuật chung

| Hạng mục | Yêu cầu |
|---|---|
| Responsive | 360px, 768px, 1024px, 1280px, 1920px |
| Tốc độ | LCP < 2.5s trên 4G; ảnh bìa ≤ 300KB |
| SEO | Một H1 mỗi trang; title < 60 ký tự; description < 160 ký tự; ảnh OG động |
| Truy cập | Tương phản ≥ 4.5:1, thao tác được bằng bàn phím, ảnh có `alt` |
| Bảo mật | Form có honeypot + rate limit; không lộ lỗi nội bộ |
| Ngôn ngữ | Tiếng Việt, dấu đầy đủ |
