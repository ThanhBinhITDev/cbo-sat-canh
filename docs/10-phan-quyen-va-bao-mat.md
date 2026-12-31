# 10 — PHÂN QUYỀN VÀ BẢO MẬT

## 10.1. Vai trò hệ thống

`lib/types.ts` — `Role = "admin" | "editor" | "collaborator"`,
`ROLE_LABELS`: `admin` → "Quản trị viên", `editor` → "Biên tập viên",
`collaborator` → "Cộng tác viên". Lưu ở `profiles.role`.

| Vai trò | Quyền chính |
|---|---|
| `admin` | Toàn quyền: nhân sự, tài khoản, giao diện, cấu hình, nội dung, cộng tác, xoá |
| `editor` | Nội dung (bài viết, ảnh, nội dung tĩnh), một phần cộng tác/dự án/hoạt động theo menu |
| `collaborator` | Người dùng nội bộ/xem & việc được giao, câu hỏi liên hệ, newsletter |

### Nhóm quyền (`position_groups`)

Bảng `position_groups` (migration `20261024120000_positions_and_card_sizes.sql`):

| Cột | Ý nghĩa |
|---|---|
| `key` | Mã nhóm (`dieu-hanh`, `truyen-thong-ky-thuat`, …) |
| `name`, `description` | Tên và mô tả nhóm |
| `role` | Vai trò hệ thống áp cho thành viên trong nhóm |
| `can_manage_tasks` | Được quản lý cộng tác (giao việc, duyệt nhiệm vụ) |
| `permissions text[]` | Danh sách quyền chi tiết (`content.posts`, `content.media`, `collab.tasks`, `collab.manage`, `achievements.view`, `projects.view`, `events.view`, `docs.view`, `notify.view`, `contacts.view`, `cards.manage`, …) |
| `sort_order` | Thứ tự hiển thị |

Nhóm mặc định: **Ban Điều hành** (`dieu-hanh`, role `editor`, `can_manage_tasks = true`),
**Truyền thông & Kỹ thuật** (`truyen-thong-ky-thuat`, role `editor`), … Chức vụ
(`positions`) gắn vào `profiles.position_id`; nhóm quyền là nền để tính quyền hiệu quả.

## 10.2. Ba lớp bảo vệ (theo thứ tự thực thi)

```
1. proxy.ts → updateSession()        Làm mới phiên + chặn chưa đăng nhập
2. requireRole() / canManageCollab() Kiểm vai trò/cờ ở Server Component & Server Action
3. RLS + trigger trong Supabase      Kiểm ở tầng dữ liệu, chặn cả client trực tiếp
```

Không có component `CanAccess` — việc ẩn menu chỉ là trải nghiệm (dùng `visibleNav`),
mọi kiểm quyền thật nằm ở lớp 2 và 3.

### Lớp 1 — `proxy.ts` (Next.js 16 thay cho `middleware.ts`)

`proxy.ts` gọi `updateSession(request)` trong `lib/supabase/update-session.ts`.

- `matcher` bỏ qua `_next/static`, `_next/image`, `favicon.ico`, `images/`, `sitemap.xml`,
  `robots.txt`, và mọi tệp ảnh (`svg|png|jpg|jpeg|gif|webp|ico`).
- Nếu chưa cấu hình Supabase:
  - `/api/admin/*` → 503 JSON;
  - `/admin/*` (trừ `/admin/login`) và `/feed/*` → chuyển `/dang-nhap?den=...`.
- Gọi `supabase.auth.getUser()` để làm mới token và xác thực.
- `/dang-nhap`: đã đăng nhập → chuyển tới `den` nếu là `/admin...` hoặc `/feed...` hợp lệ
  (chặn `//` và `..`), không thì `/feed`.
- `/admin/login` → chuyển về `/dang-nhap` (hoặc `/admin` nếu đã đăng nhập).
- `/admin/*` và `/feed/*` khi chưa đăng nhập → `/dang-nhap?den=<đường dẫn đầy đủ>`.
- `/api/admin/*` khi chưa đăng nhập → 401 JSON (không chuyển trang).

**Cờ dò giao diện `PROBE_NO_AUTH=1`** (`updateSession` + `lib/auth.ts` → `PROBE_USER`):
chỉ có tác dụng khi `NODE_ENV !== "production"`. Trên production bị bỏ qua hoàn toàn.
Mục đích: dò UI mà không cần đăng nhập khi phát triển. **Phải gỡ** trước khi giao hàng
nếu không còn dùng.

### Lớp 2 — Server

`lib/auth.ts`:

- `getSessionUser()` — gọi `auth.getUser()`, đọc `profiles` kèm `positions(name)`.
  Hồ sơ `is_active === false` → trả `null` (coi như chưa đăng nhập). Đồng bộ
  `profiles.email` nếu `auth.email` đổi.
- `requireRole(roles: Role[])` — không có người dùng/hồ sơ → `AuthError("unauthenticated")`;
  vai trò không thuộc danh sách → `AuthError("forbidden")`.
- `AuthError` mang mã `unauthenticated | forbidden`.
- Dùng trong Server Action và page; API admin chuyển lỗi thành 401/403.

`lib/collab.ts`:

- `canManageCollab(profile)` = `is_active` và (`role === "admin"` hoặc `can_manage_tasks`);
  phải khớp hàm SQL `public.can_manage_collab()`.
- Menu `manageOnly` và các server action cộng tác dùng hàm này.

Phân quyền theo màn hình đã liệt kê trong [06-trang-admin-cms.md](./06-trang-admin-cms.md)
(mục 6.3). Trang ngoài menu vẫn gọi `requireRole` riêng.

### Lớp 3 — Cơ sở dữ liệu

- Bật RLS cho toàn bộ bảng nghiệp vụ (92 policy trong các migration).
- Hàm phụ trợ `security definer`: `is_admin()`, `is_editor()`, `is_staff()`, `app_role()`;
  nhóm dự án `is_project_lead()`, `is_project_member()`, `is_task_assignee()`;
  `can_manage_collab()`.
- **`profiles_guard_sensitive()`** (trigger `before update` trên `profiles`): khi đang có
  phiên (`auth.uid()` khác null) và không phải admin, các cột `role`, `is_active`,
  `can_manage_tasks`, `position_id` bị giữ nguyên giá trị cũ — chống tự nâng quyền.
- View rút gọn cho khách: `public_authors` (tên tác giả công khai), `v_unread_messages`.
- Hàm RPC: `member_directory()`, `member_profile(uuid)`, `collab_transition_task(...)`,
  `collab_leaderboard()`, `collab_totals()`, `collab_members()`; `handle_new_user()` sinh
  hồ sơ khi có `auth.users` mới (trigger `on_auth_user_created`).

## 10.3. Storage

| Bucket | Công khai | Giới hạn | Chính sách |
|---|---|---|---|
| `site-assets` | Có | 5 MB (ảnh), 8 MB (GIF loader) | Đọc công khai; `staff` tải lên/sửa; xoá của mình hoặc admin; thư mục `avatars/` có policy riêng |
| `internal-docs` | Không | 10 MB | Đọc/ghi/xoá chỉ khi `public.can_manage_collab()` |

Link tài liệu nội bộ là link ký tạm thời (`createSignedUrl`), không phải URL công khai.

## 10.4. Chống spam và làm sạch dữ liệu

| Biện pháp | Áp dụng |
|---|---|
| Honeypot `website` | `/api/contact`, `/api/newsletter`, `/api/card-requests` |
| Rate limit theo IP | 3/10 phút (contact), 5/10 phút (newsletter), 4/10 phút (card-requests) |
| Cloudflare Turnstile | `/gui-the` → `/api/card-requests` |
| Làm sạch thẻ HTML | `app/api/contact` bỏ thẻ `<...>` |
| `sanitize-html` (`lib/sanitize.ts`) | `cleanPostHtml()` làm sạch `posts.content_html` trước khi lưu và khi hiển thị; cho phép thẻ an toàn, `text-align`, cỡ chữ 9–28pt, rộng ảnh 25/50/75/100%; `a` ngoài → `target="_blank" rel="noopener noreferrer nofollow"`; ảnh thêm `loading="lazy"` |
| `htmlToText()` | Kiểm tra nội dung có rỗng trước khi lưu |
| CSRF | Server Action của Next.js (same-origin) + route API không dùng cookie để ghi quyền admin |

## 10.5. Nguyên tắc bắt buộc

1. Không dùng service-role key ở phía client. Chỉ `lib/supabase/admin.ts` trên server.
2. Không tin dữ liệu từ client: luôn kiểm lại kiểu, độ dài, quyền ở server.
3. Mọi thao tác quản trị phải qua `requireRole` (hoặc `canManageCollab`).
4. Không xoá cứng dữ liệu nghiệp vụ khi chưa xác nhận; dùng trạng thái lưu trữ/xoá mềm
   nếu có.
5. Bí mật (service key, Turnstile secret, `GOOGLE_SHEETS_SECRET`) chỉ nằm trong biến môi
   trường server; không viết vào tài liệu hay mã nguồn.
6. Đăng ký mới luôn ở trạng thái chờ duyệt (`account_requests`), không tự kích hoạt.
7. Không để lộ lỗi DB trong phản hồi; ghi log phía server.

## 10.6. Việc cần rà khi bàn giao

| Hạng mục | Trạng thái |
|---|---|
| Gỡ `PROBE_NO_AUTH` / `PROBE_USER` | Còn trong mã, đã chặn ở production — nên xoá hẳn khi xong |
| Bật Turnstile cho form liên hệ | Chưa dùng (chỉ `/gui-the` dùng) |
| Đổi rate limit sang KV khi chạy nhiều instance | Chưa làm |
| Xác nhận `profiles.role` chỉ admin sửa được | Đã có `profiles_guard_sensitive()` |
| Rà lại 92 policy RLS sau khi thêm bảng mới | Mỗi migration mới phải kèm policy |
