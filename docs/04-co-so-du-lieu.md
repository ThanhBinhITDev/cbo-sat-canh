# 04 — CƠ SỞ DỮ LIỆU (SUPABASE)

PostgreSQL. Định nghĩa nằm trong `supabase/migrations/` (**29 file**).
Mọi bảng đều bật **RLS**; các hàm kiểm tra vai trò chạy `SECURITY DEFINER`.

## 4.1. Sơ đồ quan hệ (rút gọn)

```
auth.users ──1:1──► profiles ──many:1──► positions ──many:1──► position_groups
                       │
                       ├──1:1──► member_cards
                       ├──1:n──► member_posts ──► member_post_likes
                       │                    └──► member_post_comments
                       ├──1:n──► notifications
                       ├──1:n──► contribution_ledger
                       ├──1:n──► profile_medals ──► medals
                       ├──1:n──► task_assignees ──► tasks ──► task_updates
                       │                              ├──► task_attachments
                       │                              └──► task_categories
                       ├──1:n──► project_members ──► projects
                       └──1:n──► event_attendees ──► events ──► event_registrations

posts            (author_id → profiles)
site_settings    (key/value jsonb, updated_by → profiles)
services · partner_groups ← partners · team_members · hero_slides · media
contact_messages (staff_id → profiles) · newsletters
account_requests · card_requests · card_themes · audit_log
```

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
| `v_unread_messages` | Số câu hỏi liên hệ chưa xử lý |
| `public_authors` | View tối thiểu (id, tên, avatar) cho bài viết |
| ~~`public_positions`~~ | View cũ đã xoá ở migration `20261025120000` |

## 4.6. Migration (29 file, theo thứ tự)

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
```

Chạy migration:

```bash
supabase link --project-ref <PROJECT_REF>
supabase db push
```

> `supabase/seed.sql` chứa dữ liệu khởi tạo (nhóm đối tác, dịch vụ mẫu…).
