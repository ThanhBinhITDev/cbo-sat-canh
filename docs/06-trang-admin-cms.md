# 06 — TRANG QUẢN TRỊ `/ADMIN`

## 6.1. Đăng nhập

- `/admin/login` chuyển hướng về `/dang-nhap` (trang đăng nhập dùng chung với `/feed`).
- Ô **Email hoặc username** + **Mật khẩu** → Supabase Auth.
- Sai thông tin → thông báo chung *"Email hoặc mật khẩu không đúng"*.
- Sau khi đăng nhập, `updateSession()` (chạy trong `proxy.ts`) kiểm tra phiên; layout
  `(protected)` kiểm tra `profiles` + `is_active`.
- Tài khoản chưa có hồ sơ → *"Tài khoản chưa được cấp quyền"*.
- Quên mật khẩu qua Supabase Auth.

## 6.2. Bố cục sau đăng nhập

```
┌──────────────────────┬──────────────────────────────────────────────┐
│ [Logo] Tên tổ chức   │  Breadcrumb        [Thông báo] [Avatar · Tên] │
├──────────────────────┼──────────────────────────────────────────────┤
│ TỔNG QUAN            │                                              │
│  · Dashboard         │                                              │
│ NHÂN SỰ              │                                              │
│  · Chức vụ & nhóm quyền                                             │
│  · Quản lý thẻ nhân viên                                            │
│  · In thẻ & duyệt đơn                                               │
│  · Duyệt đăng ký     │            Nội dung màn hình                │
│ NỘI DUNG             │                                              │
│  · Bài viết & Tin tức│                                              │
│  · Nội dung tĩnh     │                                              │
│  · Quản lý ảnh       │                                              │
│ TRANG CHỦ & HIỂN THỊ │                                              │
│  · Slider trang chủ  │                                              │
│  · Giao diện         │                                              │
│ DỊCH VỤ & ĐỐI TÁC    │                                              │
│  · Dịch vụ · Đội ngũ · Đối tác                                      │
│ CỘNG TÁC             │                                              │
│  · Quản lý nhiệm vụ  │                                              │
│ THÀNH TÍCH           │                                              │
│  · Ghi nhận đóng góp · Quản lý huy chương                           │
│ DỰ ÁN · HOẠT ĐỘNG    │                                              │
│ TÀI LIỆU NỘI BỘ      │                                              │
│ THÔNG BÁO            │                                              │
│ BÁO CÁO              │                                              │
│ LIÊN HỆ              │                                              │
│  · Câu hỏi liên hệ · Đăng ký nhận tin                               │
│ HỆ THỐNG             │                                              │
│  · Tài khoản · Lưu trữ                                              │
└──────────────────────┴──────────────────────────────────────────────┘
```

- Menu sinh từ `ADMIN_NAV` trong `lib/admin/nav.ts`, lọc theo vai trò
  (`visibleNav(role, { canManage })`) và cờ `manageOnly`.
- Cờ `manageOnly`: chỉ hiện khi `canManageCollab(profile)` đúng
  (`role === "admin"` hoặc `can_manage_tasks`).
- Có banner cảnh báo hạn mức dung lượng (`QuotaBanner`) khi gần đầy.
- Mobile: sidebar ẩn, mở bằng nút ☰.

## 6.3. Menu hiện tại (14 nhóm, 26 mục)

| Nhóm | Mục | URL | Vai trò | Quản lý cộng tác |
|---|---|---|---|---|
| Tổng quan | Dashboard | `/admin` | admin, editor, collaborator | — |
| Nhân sự | Chức vụ & nhóm quyền | `/admin/chuc-vu` | admin | |
| | Quản lý thẻ nhân viên | `/admin/the-nhan-vien` | admin | |
| | In thẻ & duyệt đơn | `/admin/the-nhan-vien/in` | admin | |
| | Duyệt đăng ký | `/admin/dang-ky` | admin | |
| Nội dung | Bài viết & Tin tức | `/admin/bai-viet` | admin, editor | |
| | Nội dung tĩnh | `/admin/noi-dung` | admin | |
| | Quản lý ảnh | `/admin/anh` | admin, editor | |
| Trang chủ & hiển thị | Slider trang chủ | `/admin/slider` | admin | |
| | Giao diện | `/admin/giao-dien` | admin | |
| Dịch vụ & đối tác | Dịch vụ | `/admin/dich-vu` | admin | |
| | Đội ngũ | `/admin/doi-ngu` | admin | |
| | Đối tác | `/admin/doi-tac` | admin | |
| Cộng tác | Quản lý nhiệm vụ | `/admin/nhiem-vu` | admin, editor | ✅ bắt buộc |
| Thành tích | Ghi nhận đóng góp | `/admin/dong-gop` | admin, editor, collaborator | ✅ bắt buộc |
| | Quản lý huy chương | `/admin/huy-chuong` | admin | |
| Dự án | Quản lý dự án | `/admin/du-an` | admin, editor | ✅ bắt buộc |
| Hoạt động | Quản lý hoạt động | `/admin/hoat-dong` | admin, editor | ✅ bắt buộc |
| Tài liệu nội bộ | Quản lý tài liệu | `/admin/tai-lieu` | admin, editor | |
| Thông báo | Quản lý thông báo | `/admin/thong-bao` | admin, editor | |
| Báo cáo | Báo cáo cộng tác | `/admin/bao-cao` | admin | ✅ bắt buộc |
| Liên hệ | Câu hỏi liên hệ | `/admin/cau-hoi` | admin, editor, collaborator | |
| | Đăng ký nhận tin | `/admin/newsletter` | admin, collaborator | |
| Hệ thống | Tài khoản | `/admin/tai-khoan` | admin | |
| | Lưu trữ | `/admin/luu-tru` | admin | |

**Trang ngoài menu** (vẫn vào bằng URL, có trong breadcrumb):

| Đường dẫn | Nội dung |
|---|---|
| `/admin/chuc-vu/[id]`, `/admin/chuc-vu/nhom/[id]` | Sửa chức vụ / nhóm quyền |
| `/admin/the-nhan-vien/[id]`, `/admin/the-nhan-vien/nhom-the` | Sửa thẻ / nhóm thẻ |
| `/admin/the-nhan-vien/in/[id]` | Chi tiết đơn in |
| `/admin/doi-tac/[id]`, `/admin/doi-tac/moi`, `/admin/doi-tac/hang-loat`, `/admin/doi-tac/nhom/[key]` | CRUD & sửa hàng loạt đối tác |
| `/admin/bai-viet/[id]`, `/admin/bai-viet/moi` | Sửa / thêm bài |
| `/admin/du-an/[id]`, `/admin/du-an/[id]/sua`, `/admin/du-an/moi` | CRUD dự án |
| `/admin/hoat-dong/[id]`, `/admin/hoat-dong/[id]/sua`, `/admin/hoat-dong/moi` | CRUD hoạt động |
| `/admin/nhiem-vu/[id]`, `/admin/nhiem-vu/[id]/sua`, `/admin/nhiem-vu/moi` | CRUD nhiệm vụ |
| `/admin/huy-chuong/[id]/sua`, `/admin/huy-chuong/moi` | CRUD huy chương |
| `/admin/tai-lieu/[id]`, `/admin/tai-lieu/moi` | CRUD tài liệu |
| `/admin/tai-khoan/[id]` | Sửa tài khoản |
| `/admin/tin-noi-bo`, `/admin/tin-noi-bo/[slug]` | Tin nội bộ |
| `/admin/ho-so`, `/admin/trang-ca-nhan` | Hồ sơ cá nhân |
| `/admin/viec-cua-toi` | Việc của tôi |
| `/admin/xep-hang` | Bảng xếp hạng |

## 6.4. Chi tiết các màn hình chính

### `/admin` — Dashboard

- Số liệu: câu hỏi mới, bài đã xuất bản, bài nháp, người đăng ký nhận tin, liên kết
  nhanh, biểu đồ câu hỏi theo ngày.
- Dung lượng Supabase (`admin_usage_stats`, `quota_status`) và banner hạn mức.
- Danh sách câu hỏi mới nhất.

### `/admin/bai-viet` — Bài viết & Tin tức

- Bảng: tiêu đề, danh mục, trạng thái, tác giả, ngày cập nhật, thao tác.
- Lọc theo danh mục/trạng thái, tìm kiếm theo tiêu đề.
- Trình soạn thảo (`PostEditor` / `RichTextEditor` TipTap):
  tiêu đề (tự sinh slug), danh mục (`tin-tuc`/`hoat-dong`), ảnh bìa, tóm tắt, nội dung,
  nổi bật (`is_featured`), SEO title/description, trạng thái nháp/xuất bản.
- Chỉ `admin` được xoá (theo RLS và `requireRole`).

### `/admin/noi-dung` — Nội dung tĩnh

Các phần trong `components/admin/content-sections.ts`:

| Phần | Nội dung |
|---|---|
| Thanh điều hướng (`header`) | Menu, nút CTA, địa chỉ |
| Banner trang chủ (`hero`) | Tiêu đề, phụ đề, nút, ảnh |
| Giới thiệu (`about`) | 2 đoạn văn, số liệu |
| Tầm nhìn (`vision`), Sứ mệnh (`mission`) | Đoạn văn |
| Giá trị cốt lõi (`values`) | Danh sách thêm/xoá |
| Liên hệ (`contact`) | Hotline, email, Fanpage, Zalo, địa chỉ |
| Bản đồ (`map`) | Mã nhúng Google Maps |
| Footer (`footer`) | Bản quyền, menu phụ |
| SEO (`seo`) | Title, description mặc định |

### `/admin/giao-dien` — Giao diện & thương hiệu

Gồm các khối (theo thứ tự trong trang):

| Khối | Chức năng |
|---|---|
| `BrandSettings` | Logo ngang, logo vuông, favicon sáng/tối — upload + crop, lưu `site-assets/brand/` |
| `SiteSettings` | Tên tổ chức (áp dụng toàn site) |
| `CardPublicSettings` | Bật/tắt trang tạo thẻ công khai (`card_public_enabled`) |
| `CardPrintSettings` | Khổ in, lề, khoảng cách thẻ |
| `LoaderSettings` | Bật/tắt màn hình chờ, chọn **classic** (ảnh/GIF) hoặc **tet** (loader Tết), thời gian tối thiểu, 1 lần/phiên, dòng chữ |
| `ToastSettings` | Cấu hình thông báo nổi |
| `ThemeEditor` | 6 ô màu, bo góc, cỡ chữ, chọn preset (Tết mặc định, Xuân Hoàng Kim, Nhận diện Sát Cánh, Chuyên nghiệp, Sức khỏe, Ấm áp), "Khôi phục màu nhận diện", "Lưu áp dụng toàn trang" |

Thứ tự ưu tiên màu: mặc định (mã nguồn) → màu admin lưu → màu khách tự chọn (localStorage).
Chi tiết: [07-he-mau-giao-dien.md](./07-he-mau-giao-dien.md).

### `/admin/anh` — Quản lý ảnh

- Lưới thumbnail, lọc theo loại.
- **Tải lên** (kéo-thả) → bucket `site-assets` → ghi `media`.
- **Thêm URL** (Google Drive, ImgBB…), chuẩn hoá qua `lib/drive-link.ts`.
- Hộp thoại ảnh: xem trước, `alt`, copy URL.
- `admin` đổi loại ảnh / xoá; `editor` sửa `alt` ảnh mình tải lên.

### Nhân sự

| Màn hình | Việc làm |
|---|---|
| `/admin/chuc-vu` | Chức vụ (`positions`) + nhóm quyền (`position_groups`): vai trò hệ thống, `can_manage_tasks`, bộ quyền |
| `/admin/the-nhan-vien` | Thẻ của từng thành viên (`member_cards`), nhóm thẻ, xuất ảnh/PDF |
| `/admin/the-nhan-vien/in` | Duyệt đơn tạo thẻ (`card_requests`), in hàng loạt, đánh dấu đã in |
| `/admin/dang-ky` | Duyệt/từ chối đơn tự đăng ký (`account_requests`) |

### Cộng tác

| Màn hình | Việc làm |
|---|---|
| `/admin/nhiem-vu` | Nhiệm vụ, người nhận, hạn, điểm, trạng thái, báo cáo |
| `/admin/du-an` | Dự án + thành viên + trạng thái |
| `/admin/hoat-dong` | Hoạt động, người tham gia, điểm danh, đăng ký |
| `/admin/dong-gop` | Sổ điểm đóng góp (`contribution_ledger`) |
| `/admin/huy-chuong` | Huy chương (`medals`), cấp huy chương |
| `/admin/bao-cao` | Tổng hợp báo cáo cộng tác |
| `/admin/tai-lieu` | Tài liệu nội bộ (bucket `internal-docs`) |
| `/admin/thong-bao` | Gửi thông báo cho thành viên |

### Liên hệ

- `/admin/cau-hoi`: danh sách câu hỏi từ form, lọc, đổi trạng thái, ghi chú, gọi/nhắn Zalo.
- `/admin/newsletter`: danh sách đăng ký, bật/tắt, **xuất CSV** (`/api/admin/newsletter-csv`).

### Hệ thống

- `/admin/tai-khoan`: tài khoản, vai trò (`admin`/`editor`/`collaborator`), trạng thái,
  gán chức vụ, `can_manage_tasks`.
- `/admin/luu-tru`: dữ liệu lưu trữ, dọn dẹp, xem dung lượng.

## 6.5. Hành vi chung

| Hạng mục | Quy tắc |
|---|---|
| Chưa đăng nhập | `proxy.ts` chuyển về `/dang-nhap?den=...` |
| Vai trò không đủ | `requireRole()` chặn ở server (server action / page) |
| Hành động nguy hiểm | Hộp thoại xác nhận (SweetAlert2 / `ConfirmSubmit`) |
| Toast | react-hot-toast, cấu hình từ `site_settings.toast` |
| Nút nộp | Hiện trạng thái đang tải, chống bấm hai lần |
| Hướng dẫn | `GuideBanner` + tour driver.js |
