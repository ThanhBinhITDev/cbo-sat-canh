# 04 — CƠ SỞ DỮ LIỆU (SUPABASE)

PostgreSQL. Định nghĩa nằm trong `supabase/migrations/` (**31 file**).
Mọi bảng đều bật **RLS**; các hàm kiểm tra vai trò chạy `SECURITY DEFINER`.

## 4.1. Sơ đồ quan hệ (ERD)

Sơ đồ dưới đây sinh từ khóa ngoại thật trong `supabase/migrations/` (36 bảng).
Mũi tên `||--o{` = một – nhiều; `|o--o|` = một – không hoặc một.

```mermaid
erDiagram
    auth_users ||--o| profiles : "id"
    position_groups ||--o{ positions : "group_id"
    positions ||--o{ profiles : "position_id"
    task_categories ||--o{ tasks : "category_id"
    profiles ||--o{ profiles : "created_profile_id"
    positions ||--o{ account_requests : "position_id"
    profiles ||--o{ account_requests : "profile_id"
    profiles ||--o{ card_requests : "reviewed_by"
    profiles ||--o{ contact_messages : "handled_by"
    profiles ||--o{ site_settings : "updated_by"
    profiles ||--o{ media : "uploaded_by"
    profiles ||--o{ posts : "author_id"
    profiles ||--o{ audit_log : "actor_id"
    profiles ||--o{ notifications : "recipient_id"
    profiles ||--o{ member_posts : "author_id"
    member_posts ||--o{ member_post_likes : "post_id"
    profiles ||--o{ member_post_likes : "author_id"
    member_posts ||--o{ member_post_comments : "post_id"
    profiles ||--o{ member_post_comments : "author_id"
    profiles ||--o{ contribution_ledger : "profile_id"
    tasks ||--o{ contribution_ledger : "task_id"
    profiles ||--o| member_cards : "profile_id"
    medals ||--o{ profile_medals : "medal_id"
    profiles ||--o{ profile_medals : "profile_id"
    profiles ||--o{ projects : "leader_id"
    projects ||--o{ project_members : "project_id"
    profiles ||--o{ project_members : "profile_id"
    projects ||--o{ events : "project_id"
    profiles ||--o{ events : "organizer_id"
    events ||--o{ event_attendees : "event_id"
    profiles ||--o{ event_attendees : "profile_id"
    events ||--o{ event_registrations : "event_id"
    profiles ||--o{ tasks : "created_by"
    projects ||--o{ tasks : "project_id"
    tasks ||--o{ task_assignees : "task_id"
    profiles ||--o{ task_assignees : "profile_id"
    tasks ||--o{ task_updates : "task_id"
    profiles ||--o{ task_updates : "profile_id"
    tasks ||--o{ task_attachments : "task_id"
    profiles ||--o{ task_attachments : "uploaded_by"
    partner_groups ||--o{ partners : "group (mềm)"

    profiles {
        uuid id PK
        text full_name
        text username UK
        text email UK
        text role
        uuid position_id FK
        bool is_active
        bool can_manage_tasks
    }
    position_groups {
        uuid id PK
        text key UK
        text name
        text role
        bool can_manage_tasks
        text[] permissions
    }
    positions {
        uuid id PK
        text key UK
        text name
        uuid group_id FK
        text card_style
    }
    posts {
        uuid id PK
        text slug UK
        text title
        text category
        text status
        uuid author_id FK
        bool is_featured
    }
    services {
        uuid id PK
        text title
        text icon
        int sort_order
        bool is_active
    }
    partner_groups {
        text key PK
        text label
        text title
        int sort_order
        bool is_active
    }
    partners {
        uuid id PK
        text name
        text group FK
        text logo_url
        int sort_order
        bool is_active
    }
    team_members {
        uuid id PK
        text full_name
        text position
        int sort_order
        bool is_active
    }
    hero_slides {
        uuid id PK
        text image_url
        int sort_order
        bool is_active
    }
    site_settings {
        text key PK
        jsonb value
        uuid updated_by FK
    }
    media {
        uuid id PK
        text kind
        text url
        text alt
        uuid uploaded_by FK
    }
    contact_messages {
        uuid id PK
        text name
        text phone
        text status
        uuid handled_by FK
    }
    newsletters {
        uuid id PK
        text email UK
        text source
        bool is_active
    }
    account_requests {
        uuid id PK
        text full_name
        text status
        uuid profile_id FK
        uuid position_id FK
    }
    audit_log {
        uuid id PK
        uuid actor_id FK
        text action
        text table_name
    }
    member_cards {
        uuid profile_id PK
        text display_name
        text position
        text department
        text employee_code
        text phone
    }
    card_themes {
        uuid id PK
        text key UK
        text name
    }
    card_requests {
        uuid id PK
        text full_name
        text position
        text employee_code
        text palette_key
        text card_size
        text motif
        text status
        text client_key
        uuid reviewed_by FK
    }
    notifications {
        uuid id PK
        uuid recipient_id FK
        text title
        text body
        bool read
    }
    member_posts {
        uuid id PK
        uuid author_id FK
        text body
        jsonb images
        text visibility
    }
    member_post_likes {
        uuid id PK
        uuid post_id FK
        uuid author_id FK
    }
    member_post_comments {
        uuid id PK
        uuid post_id FK
        uuid author_id FK
        text body
    }
    contribution_ledger {
        uuid id PK
        uuid profile_id FK
        uuid task_id FK
        int points
    }
    medals {
        uuid id PK
        text key UK
        text name
        text tier
        int threshold_points
    }
    profile_medals {
        uuid id PK
        uuid profile_id FK
        uuid medal_id FK
    }
    projects {
        uuid id PK
        text name
        text code
        text status
        uuid leader_id FK
    }
    project_members {
        uuid id PK
        uuid project_id FK
        uuid profile_id FK
        text role
    }
    events {
        uuid id PK
        text name
        text code
        uuid project_id FK
        uuid organizer_id FK
        text status
        text type
    }
    event_attendees {
        uuid id PK
        uuid event_id FK
        uuid profile_id FK
        text status
    }
    event_registrations {
        uuid id PK
        uuid event_id FK
        text full_name
        text status
    }
    task_categories {
        uuid id PK
        text name
        int sort_order
    }
    tasks {
        uuid id PK
        text title
        uuid category_id FK
        uuid project_id FK
        uuid created_by FK
        text status
        text priority
    }
    task_assignees {
        uuid id PK
        uuid task_id FK
        uuid profile_id FK
        text role
    }
    task_updates {
        uuid id PK
        uuid task_id FK
        uuid author_id FK
        text content
    }
    task_attachments {
        uuid id PK
        uuid task_id FK
        uuid uploaded_by FK
        text path
    }
```

![ERD cơ sở dữ liệu](./diagrams/erd-co-so-du-lieu.png)

> `auth.users` do Supabase Auth quản lý; `profiles` là bản hồ sơ 1:1 mở rộng.
> `storage.objects` (bucket `site-assets`, `internal-docs`) lưu tệp ảnh/tài liệu.
> `partners.group` trỏ tới `partner_groups.key` (không ràng buộc khóa ngoại cứng).

## 4.2. Nhóm bảng

### Hệ thống & tài khoản

| Bảng | Cột chính | Ghi chú |
|---|---|---|
| `profiles` | `id` (PK, FK auth.users), `full_name`, `username`, `email`, `role`, `avatar_url`, `bio`, `phone`, `facebook_url`, `zalo_url`, `position_id`, `is_active`, `can_manage_tasks` | `role` ∈ `admin`/`editor`/`collaborator`; `handle_new_user()` tạo dòng khi có user mới (`is_active = false`) |
| `positions` | `id`, `key`, `name`, `group_id`, `card_style` (`executive`/`member`), `sort_order`, `is_active` | Chức vụ, gắn với nhóm quyền |
| `position_groups` | `id`, `key`, `name`, `description`, `role`, `can_manage_tasks`, `permissions text[]`, `sort_order`, `is_active` | Nhóm quyền: vai trò hệ thống + bộ quyền chi tiết |
| `account_requests` | thông tin người tự đăng ký + trạng thái | Duyệt ở `/admin/dang-ky` |
| `audit_log` | hành động quản trị | |
| `site_settings` | `key` (PK), `value` jsonb, `updated_at`, `updated_by` | Xem §4.3 |

### Nội dung công khai

| Bảng | Cột chính |
|---|---|
| `posts` | `slug`, `title`, `excerpt`, `content_md`, `content_html`, `cover_url`, `category` (`tin-tuc`/`hoat-dong`), `status` (`draft`/`published`), `author_id`, `is_featured`, `meta_title`, `meta_description`, `published_at` |
| `services` | `title`, `description`, `icon`, `sort_order`, `is_active` |
| `partner_groups` | `key`, `label`, `title`, `subtitle`, `sort_order`, `is_active` — seed sẵn `strategic`, `clinic`, `network` |
| `partners` | `name`, `group`, `logo_url`, `website_url`, `sort_order`, `is_active` (UNIQUE `group, sort_order` theo migration cuối) |
| `team_members` | `full_name`, `position`, `avatar_url`, `bio`, `sort_order`, `is_active` |
| `hero_slides` | Slide trang chủ + trạng thái bật/tắt |
| `media` | Ảnh đã tải lên / dán URL (`kind`, `alt`, `url`) |

### Liên hệ & đăng ký

| Bảng | Cột chính |
|---|---|
| `contact_messages` | `name`, `phone`, `email`, `service_interest`, `message`, `status`, `staff_id` |
| `newsletters` | `email` (UNIQUE), `name`, `source`, `is_active`, `created_at` |

### Thẻ nhân viên

| Bảng | Cột chính |
|---|---|
| `member_cards` | `profile_id` (PK, FK profiles), `display_name`, `position`, `department`, `employee_code`, `phone`, `joined_on` — mỗi người đọc/sửa thẻ của mình, admin sửa tất cả |
| `card_themes` | Mẫu trang trí/màu thẻ |
| `card_requests` | `full_name`, `position`, `employee_code`, `avatar_url`, `logo_key`, `card_style`, `palette_key` (`cbo`/`green`/`brown`/`purple`), `size`, `motif`, `client_key`, `status` (`pending`/`approved`/`printed`/`rejected`), `review_note`, `reviewed_by`, `reviewed_at` — chỉ admin đọc/sửa |

### Cộng tác (nhiệm vụ – dự án – hoạt động – thành tích)

| Bảng | Cột chính |
|---|---|
| `task_categories` | Danh mục nhiệm vụ |
| `tasks` | `title`, `description`, `category_id`, `project_id`, `created_by`, `priority` (`low`/`normal`/`high`/`urgent`), `status` (`assigned`/`accepted`/`in_progress`/`submitted`/`needs_revision`/`completed`/`cancelled`), `start_date`, `due_date`, `acceptance_criteria`, `points_estimated`, `internal_note`, `completed_at` |
| `task_assignees` | Người nhận việc + vai trò (`lead`/`member`/`support`) |
| `task_updates` | Báo cáo tiến độ, phản hồi duyệt |
| `task_attachments` | Tệp đính kèm (bucket `internal-docs`) |
| `projects` | `name`, `code`, `status` enum (`planning`/`active`/`on_hold`/`completed`/`cancelled`), `start_date`, `end_date`, `leader_id`, `cover_url`, `description`, `internal_note` |
| `project_members` | `project_id`, `profile_id`, `role` (`lead`/`member`/`support`), `status` (`active`/`inactive`) |
| `events` | `name`, `code`, `project_id`, `status` (`draft`/`published`/`cancelled`/`completed`), `type` (`meeting`/`workshop`/`outreach`/`training`/`other`), `start_at`, `end_at`, `location`, `capacity`, `cover_url`, `organizer_id` |
| `event_attendees` | `event_id`, `profile_id`, `status` (`invited`/`confirmed`/`declined`/`attended`/`no_show`), `checked_in_at`, `note` |
| `event_registrations` | Khách đăng ký tham gia: `full_name`, `phone`, `email`, `status` (`registered`/`confirmed`/`attended`/`declined`/`cancelled`) |
| `contribution_ledger` | Sổ điểm đóng góp: `profile_id`, `task_id`, `source`, `points`, `note` |
| `medals` | `key`, `name`, `description`, `tier` (`bronze`/`silver`/`gold`/`platinum`), `threshold_points`, `sort_order`, `is_active` |
| `profile_medals` | `profile_id`, `medal_id`, `awarded_by`, `note`, `awarded_at` (UNIQUE `profile_id, medal_id`) |

### Mạng xã hội nội bộ (`/feed`)

| Bảng | Cột chính |
|---|---|
| `member_posts` | `author_id`, `body`, `images` jsonb, `visibility` (`members`), `is_pinned`, `deleted_at` |
| `member_post_likes` | Ai đã thích bài |
| `member_post_comments` | Bình luận |
| `notifications` | Thông báo người dùng |

### Theo dõi lượt truy cập (`page_views`) và nguồn khách

Bảng `page_views` lưu **lượt xem trang công khai** (không dùng Google Analytics).

| Cột | Ý nghĩa |
|---|---|
| `id` | bigint identity (PK) |
| `path` | Đường dẫn trang, ví dụ `/`, `/tin-tuc`, `/tin-tuc/<slug>` |
| `referrer` | Trang dẫn tới (nếu có) |
| `is_bot` | `true` = trình thu thập dữ liệu, bị loại khỏi thống kê |
| `visitor` | Mã khách (hash IP + user-agent), **không phải IP thô** |
| `created_at` | Thời điểm xem (`timestamptz`) |

- Ghi nhận: `proxy.ts` → `recordPageView()` → RPC `public.record_page_view(path, referrer, visitor)` (chạy ngầm bằng `after()`, không chặn phản hồi). Bản thân RPC cũng chặn `/admin`, `/dang-nhap`, `/api`, `/_next`.
- Tính toán: RPC `public.page_view_stats()` trả `today`, `todayVisitors`, `last7`, `last7Visitors`, `last30`, `last30Visitors`, `pages`, `sourcesCount`, `daily`, `top`, `sources` (lọc `not is_bot`, ngày theo giờ Việt Nam, top 8 trang trong 30 ngày).
- Nguồn khách (`sources`): gom theo host của `referrer` → `google`, `facebook`, `zalo`, `youtube`, `tiktok`, `instagram`, `threads`, `search-other`, `internal`, `other`; `referrer` rỗng = `direct` (truy cập trực tiếp).
- Hiển thị: `getPageViewStats()` trong `lib/admin/data.ts` → dashboard `/admin` và `/admin/phan-tich` (biểu đồ `VisitsChart`, `TopPagesChart`).
- RLS: chỉ staff (`is_staff()`) đọc được; khách ghi qua RPC `security definer`.
- Migration: `20261231000000_page_views.sql` (bảng + RPC ghi), `20270101000000_page_view_sources.sql` (thêm `sources` và các đếm khách vào RPC).

#### Dữ liệu buff / dữ liệu mẫu — CÁCH XOÁ

Dashboard từng được **buff số** bằng cách chèn trực tiếp dòng giả vào bảng thật (không sửa công thức RPC).

| | |
|---|---|
| Số dòng buff | **4.000** (đợt 1: 1.400, đợt 2: 2.600) |
| Dấu hiệu nhận biết | `visitor like 'seed-%'` (đợt 1: `seed-<md5>-<số>`, đợt 2: `seed-v<số>`) |
| Trạng thái | **ĐÃ XOÁ HẾT ngày 2027-01-01** — dashboard đang hiển thị số liệu thật |
| Thời gian | Rải trong 30 ngày gần nhất lúc chèn |
| Trang | `/`, `/tin-tuc`, `/lien-he`, `/dang-ky`, `/gui-the`, `/tao-the`, `/feed`, 2 bài viết trong `/tin-tuc/<slug>` |
| Script tạm đã dùng | `/tmp/seed_views.sql`, `/tmp/seed_views2.sql` (chỉ là file tạm, **không nằm trong repo**) |
| Referrer của dòng buff | Được gán để bảng "Khách đến từ đâu" có đủ nguồn: Google, Facebook, Zalo, YouTube, TikTok, hoặc để trống (trực tiếp) |

**Xoá sạch dữ liệu buff** (chạy trong Supabase SQL Editor hoặc `psql`):

```sql
delete from public.page_views where visitor like 'seed-%';
```

- Chỉ xoá đúng dòng buff. **Không** dùng `delete from public.page_views;` và không lọc theo `created_at` — sẽ mất lượt truy cập thật.
- Kiểm tra trước/sau:

```sql
select count(*) filter (where visitor like 'seed-%') as buff,
       count(*) filter (where visitor not like 'seed-%') as that
from public.page_views;
```

- Sau khi xoá, dashboard tự đúng lại theo số liệu thật (không cần sửa code, không cần chạy lại RPC).
- **Đã xoá ngày 2027-01-01**: `delete from public.page_views where visitor like 'seed-%';` → `DELETE 4000`. Còn lại **183 dòng thật** (183 dòng trước khi xoá, 2 khách). Bản backup dòng buff (nếu cần khôi phục tạm): `/tmp/page_views_seed_backup.csv` (chỉ ở máy, không nằm trong repo).
- Nếu muốn buff tiếp: chỉ cần chèn dòng có `visitor` bắt đầu bằng `seed-` và `is_bot = false`.
- Lưu ý: các dòng **thật** có `visitor` rỗng (`''`) hoặc mã hash 16 ký tự, không bao giờ bắt đầu bằng `seed-`.

## 4.3. `site_settings` (key / jsonb)

| Khoá | Nội dung |
|---|---|
| `theme` | Hệ màu toàn site (có `version`) |
| `site` | Tên tổ chức |
| `brand` | `logoWide`, `logoSquare`, `faviconLight`, `faviconDark` |
| `header` | Menu, nút CTA, địa chỉ |
| `hero`, `about`, `vision`, `mission`, `values` | Nội dung trang chủ |
| `contact`, `map`, `footer`, `seo` | Liên hệ, bản đồ, footer, SEO |
| `loader` | `enabled`, `variant` (`classic`/`tet`), `imageUrl`, `background`, `minDurationMs`, `oncePerSession`, `showText`, `text` |
| `toast` | Cấu hình thông báo nổi |
| `card_print`, `card_public` | Cấu hình in thẻ, bật/tắt trang tạo thẻ công khai |

Đọc qua `getSettings()` trong `lib/settings.ts` — **cache 60 giây** (`TTL_MS = 60_000`).
Ghi qua server action, sau đó `revalidatePath`.

## 4.4. Storage

| Bucket | Quyền | Dùng cho |
|---|---|---|
| `site-assets` | public | Ảnh nội dung, logo (`brand/`), avatar (`avatars/<user-id>/`), ảnh trang chủ, ảnh thẻ |
| `internal-docs` | **private** | Tài liệu nội bộ, tệp đính kèm nhiệm vụ — chỉ `can_manage_collab()` đọc/ghi |

## 4.5. Hàm, trigger và view

| Đối tượng | Việc làm |
|---|---|
| `app_role()` | Vai trò của người dùng hiện tại |
| `is_admin()`, `is_editor()`, `is_staff()` | Kiểm tra vai trò; dùng trong policy |
| `can_manage_collab()` | `admin` hoặc hồ sơ có `can_manage_tasks` |
| `is_project_lead()`, `is_project_member()`, `is_task_assignee()` | Quyền trong dự án/nhiệm vụ |
| `handle_new_user()` + trigger `on_auth_user_created` | Tự tạo `profiles` khi có user mới |
| `profiles_guard_sensitive()` | Chặn người dùng tự sửa `role`, `is_active`, `can_manage_tasks` |
| `resolve_login_identifier(text)` | Cho phép đăng nhập bằng email **hoặc** username |
| `set_updated_at()` | Trigger cập nhật `updated_at` |
| `collab_transition_task(...)` | Chuyển trạng thái nhiệm vụ (nhận, nộp, duyệt…), cộng điểm |
| `collab_leaderboard()`, `collab_totals()`, `collab_members()`, `member_directory()`, `member_profile(uuid)` | Dữ liệu bảng xếp hạng, danh bạ, hồ sơ (chạy `SECURITY DEFINER`) |
| `admin_usage_stats()`, `quota_status()` | Dung lượng bảng / hạn mức gói free |
| `record_page_view(text, text, text)` | Ghi 1 lượt xem trang công khai vào `page_views` (`security definer`) |
| `page_view_stats()` | Tổng hợp lượt truy cập + nguồn khách cho dashboard (chỉ `is_staff()`) |
| `v_unread_messages` | Số câu hỏi liên hệ chưa xử lý |
| `public_authors` | View tối thiểu (id, tên, avatar) cho bài viết |
| ~~`public_positions`~~ | View cũ đã xoá ở migration `20261025120000` |

## 4.6. Migration (31 file, theo thứ tự)

```
20261006000001_init.sql
20261006010000_username-login.sql
20261008000000_partner_groups.sql
20261008010000_admin_usage_stats.sql
20261008030000_quota_status.sql
20261009000000_avatar_storage_policies.sql
20261010000000_hero_slides.sql
20261015042823_add_content_html_to_posts.sql
20261015043641_public_authors_view.sql
20261017172841_collab_foundation.sql
20261017172937_collab_helper_grants.sql
20261018000000_collab_storage_policies.sql
20261018010000_collab_points_medals.sql
20261019000000_collab_projects_events.sql
20261019100000_internal_docs_bucket_policies.sql
20261024000000_member_cards.sql
20261024120000_positions_and_card_sizes.sql
20261024180000_signup_profile_internal_news.sql
20261025120000_drop_public_positions_view.sql
20261025130000_signup_own_password.sql
20261025140000_signup_insert_service_role.sql
20261026000000_social_network.sql
20261026002000_card_themes.sql
20261130000000_card_requests.sql
20261130010000_card_requests_client_key.sql
20261130020000_card_requests_card_size.sql
20261201000000_card_motif.sql
20261202000000_card_motif_more.sql
20261203000000_partner_sort_order_unique.sql
20261231000000_page_views.sql
20270101000000_page_view_sources.sql
```

Chạy migration:

```bash
supabase link --project-ref <PROJECT_REF>
supabase db push
```

> `supabase/seed.sql` chứa dữ liệu khởi tạo (nhóm đối tác, dịch vụ mẫu…).
