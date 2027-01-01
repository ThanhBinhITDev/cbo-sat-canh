# Website CBO Sát Cánh

Website + **CMS** và **không gian làm việc nội bộ (feed)** của
**Tổ chức dựa vào cộng đồng CBO Sát Cánh** (trước đây: Câu lạc bộ Thanh Niên Trẻ Sát Cánh Cộng Đồng).

- Thành lập: 04/12/2022
- Lĩnh vực: y tế cộng đồng & thiện nguyện xã hội (chăm sóc sức khỏe, phòng chống HIV/AIDS)
- Fanpage: **CBO SÁT CÁNH** (`https://www.facebook.com/satcanhkg68`) · Hotline: **0967.206.095 – 0396.433.095**
- Email: **support@satcanh.angiang.vn** (hiển thị chính) · **contact@satcanh.angiang.vn** (trang Liên hệ)
- Website: `https://satcanh.angiang.vn`

> Toàn bộ giao diện và nội dung bằng **tiếng Việt**. Tên tổ chức là **dữ liệu do admin chỉnh**
> (`site_settings.site`), không hard-code trong component.

---

## Giới thiệu

Không chỉ là trang giới thiệu: đây là **nền tảng chạy hoàn toàn trên web** gồm 3 lớp.

**1. Trang khách (công khai)**

- `/` — Trang chủ một trang cuộn: banner slider, giới thiệu, tầm nhìn – sứ mệnh – giá trị,
  dịch vụ, tin nổi bật, đối tác, đội ngũ, form liên hệ, bản đồ, CTA.
- `/tin-tuc`, `/tin-tuc/[slug]` — tin tức & hoạt động (lọc theo danh mục, phân trang).
- `/lien-he` — form câu hỏi + thông tin liên hệ + bản đồ.
- `/dang-ky` — đăng ký thành viên (chờ admin duyệt).
- `/dang-nhap` — đăng nhập bằng **email hoặc username**.
- `/tao-the`, `/gui-the` — **đã ngừng từ 01/01/2027**: route vẫn tồn tại nhưng chỉ hiện màn
  hình thông báo "đã ngừng hoạt động"; API `/api/card-requests` trả 403. Bật lại bằng cờ
  `CARD_PUBLIC_CLOSED` trong `lib/card/config.ts`. Quản trị thẻ cũ vẫn ở `/admin/the-nhan-vien`.
- `/chinh-sach-bao-mat` — chính sách bảo mật (dữ liệu thu thập, mục đích, quyền của người dùng).
- `/dieu-khoan` — điều khoản sử dụng website. Hai trang pháp lý dùng `ClassicThemeScope`
  (bộ màu gốc xanh Sát Cánh) và không hiện trang trí Tết (`isTetExemptPath` trong `lib/tet.ts`).
- `/admin/...` — CMS quản trị.
- `/feed` — mạng xã hội nội bộ cho thành viên (xem mục dưới).

**2. CMS `/admin`** — quản trị viên sửa mọi thứ không cần đụng mã nguồn.

**3. Feed nội bộ `/feed`** (chỉ thành viên đăng nhập; khách bị chuyển về `/dang-nhap`)

- Bảng tin công khai trong nội bộ: đăng bài, ảnh, thích, bình luận.
- Hồ sơ thành viên (avatar, bio, SĐT, Facebook, Zalo, chức vụ, nhóm quyền).
- Nhiệm vụ: danh sách, nhận việc, nộp báo cáo, duyệt, tính điểm.
- Dự án và hoạt động: thành viên, lịch, điểm danh, đăng ký tham gia.
- Tài liệu nội bộ (bucket **private** `internal-docs`).
- Thông báo, bảng xếp hạng, huy chương, đóng góp, tin nội bộ.

---

## Công nghệ

| Thành phần | Lựa chọn |
| --- | --- |
| Framework | **Next.js 16** (App Router, Turbopack, React Compiler) |
| Ngôn ngữ | **TypeScript** |
| Giao diện | **Tailwind CSS v4** + biến CSS động |
| Font | **Be Vietnam Pro** |
| Database / Auth / Storage | **Supabase** (PostgreSQL, Supabase Auth, Storage) |
| Editor nội dung | **TipTap** (rich text) + **react-markdown** / **remark-gfm** cho bài cũ |
| Crop ảnh | **react-easy-crop** |
| Icon | **lucide-react** + icon thương hiệu SVG tự viết (`components/site/BrandIcons.tsx`) |
| Hộp thoại / toast | **SweetAlert2**, **react-hot-toast** |
| QR | **qrcode** |
| Hướng dẫn người dùng | **driver.js** |
| Chống spam | **Cloudflare Turnstile** + honeypot + rate limit |
| Làm sạch HTML | **sanitize-html** |
| Triển khai | **Vercel** |
| Bản đồ | Google Maps embed (iframe) |

> **Next.js 16:** `middleware` đã đổi tên thành **`proxy`** → `proxy.ts`.

---

## Kiến trúc tổng quan

### Sơ đồ kiến trúc (mermaid)

```mermaid
flowchart LR
    K["Khách truy cập"] --> V["Vercel / Next.js 16"]
    M["Thành viên"] --> V
    A["Admin"] --> V
    V --> P["proxy.ts<br/>updateSession"]
    P --> R["Trang khách<br/>/ /tin-tuc /lien-he"]
    P --> F["/feed<br/>nội bộ"]
    P --> C["/admin<br/>CMS"]
    P --> API["/api/*"]
    R --> SB[("Supabase<br/>PostgreSQL + Auth + Storage + RLS")]
    F --> SB
    C --> SB
    API --> SB
    SB --> ST["Storage<br/>site-assets / internal-docs"]
```

![Sơ đồ kiến trúc](./docs/diagrams/kien-truc-tong-quan.png)


```
        Khách truy cập ──►  Vercel (Next.js 16, SSR / dynamic)
        Thành viên    ──►    ├─ /              Trang chủ
                              ├─ /tin-tuc      Tin tức + chi tiết
                              ├─ /lien-he      Liên hệ + form + bản đồ
                              ├─ /dang-ky      Đăng ký thành viên
                              ├─ /tao-the      Tạo / gửi thẻ (đã ngừng)
                              ├─ /feed         Mạng xã hội nội bộ (chỉ thành viên)
                              ├─ /admin        CMS (bảo vệ bởi proxy.ts)
                              └─ /api/*        Route handler
                                     │
                ┌────────────────────┴────────────────────┐
                ▼                    ▼                    ▼
          Supabase             Supabase Auth        (Storage)
       PostgreSQL · Auth      phiên đăng nhập     site-assets (public)
       · Storage · RLS         (/dang-nhap)       internal-docs (private)
```

**Luồng form liên hệ:** `Form → POST /api/contact → INSERT contact_messages (Supabase)
→ trả thành công`. Không còn đồng bộ Google Sheets: dữ liệu form chỉ nằm ở Supabase.

**Luồng newsletter:** `Form → POST /api/newsletter → INSERT newsletters (Supabase)
→ trả thành công`.

**Bảo vệ /admin và /feed:** `proxy.ts` (`updateSession`) refresh phiên và chặn chưa
đăng nhập → `requireRole()` / `canManageCollab()` ở server action & page → **RLS** ở
database (3 lớp, không có component `CanAccess`).

---

## Cấu trúc thư mục

```
web/
├─ app/
│  ├─ layout.tsx                  # Font, theme server, metadata, loader
│  ├─ globals.css                 # Biến màu + CSS đặc thù (loader Tết, hoa lá, thẻ…)
│  ├─ page.tsx                    # Trang chủ (một trang cuộn)
│  ├─ tin-tuc/                    # Danh sách + chi tiết bài viết
│  ├─ lien-he/                    # Liên hệ + form + bản đồ
│  ├─ chinh-sach-bao-mat/         # Chính sách bảo mật (trang tĩnh, nội dung trong page.tsx)
│  ├─ dieu-khoan/                 # Điều khoản sử dụng (trang tĩnh)
│  ├─ dang-ky/ dang-nhap/         # Đăng ký thành viên / đăng nhập
│  ├─ tao-the/ gui-the/           # Tạo và gửi thẻ nhân viên
│  ├─ feed/                       # Mạng xã hội nội bộ
│  │  ├─ page.tsx                 # Bảng tin
│  │  ├─ ho-so/ thanh-vien/       # Hồ sơ, danh bạ thành viên
│  │  ├─ nhiem-vu/ du-an/         # Nhiệm vụ, dự án
│  │  ├─ hoat-dong/               # Hoạt động
│  │  ├─ tai-lieu/ tin-noi-bo/    # Tài liệu, tin nội bộ
│  │  ├─ thong-bao/ xep-hang/     # Thông báo, xếp hạng
│  │  ├─ huy-chuong/ thong-bao/   # Huy chương
│  │  └─ the/                     # Thẻ của tôi
│  ├─ admin/
│  │  ├─ login/                   # Đăng nhập CMS
│  │  └─ (protected)/             # 56 màn hình sau đăng nhập (xem bảng dưới)
│  └─ api/                        # contact, newsletter, newsletter-csv, search,
│                                 # og, card-requests
├─ components/
│  ├─ site/                       # Header, Hero, HeroSlider, Footer, Form,
│  │                              # TetLoader, TetDecorations, TetMascotBadge,
│  │                              # BrandIcons, GlobalLoader, FloatingContact…
│  ├─ admin/                      # ThemeEditor, LoaderSettings, BrandSettings,
│  │                              # RichTextEditor, CardCanvas, ImageCropper,
│  │                              # collab/, partners/, positions/…
│  ├─ feed/                       # FeedShell, FeedComposer, FeedPostCard…
│  ├─ card/                       # MotifSwatch (ô mẫu trang trí thẻ)
│  ├─ public/                     # PublicCardBuilder, CardBackCanvas, TurnstileWidget…
│  └─ shared/                     # FlashToast, ToastConfigSync
├─ lib/
│  ├─ supabase/                   # client, server, admin, update-session
│  ├─ admin/                      # nav.ts (menu), actions.ts…
│  ├─ feed/                       # truy vấn nội bộ
│  ├─ card/                       # màu thẻ, trang trí nền, in thẻ
│  ├─ auth.ts                     # getUser(), requireRole()
│  ├─ content.ts                  # Truy vấn nội dung + dữ liệu mặc định
│  ├─ settings.ts                 # Đọc site_settings (cache 60s)
│  ├─ theme.ts                    # Hệ màu động, THEME_PRESETS, CLASSIC_THEME
│  ├─ tet.ts                      # Bật/tắt không khí Tết (localStorage)
│  ├─ loader.ts                   # Cấu hình màn hình chờ (classic | tet)
│  ├─ brand.ts site.ts header.ts  # Logo, tên tổ chức, header
│  ├─ turnstile.ts rate-limit.ts  # Chống spam
│  ├─ drive-link.ts               # Chuẩn hoá link ảnh ngoài
│  ├─ sanitize.ts og.ts slug.ts   # Làm sạch HTML, ảnh OG, slug
│  └─ avatar.ts env.ts types.ts
├─ supabase/
│  ├─ migrations/                 # 29 file SQL (đánh số theo thời gian)
│  └─ seed.sql                    # Dữ liệu khởi tạo
├─ public/
│  ├─ images/brand/               # Logo fallback
│  ├─ images/tet-2027/            # Bộ tài nguyên Tết (linh vật, hoa lá, logo Tết)
│  └─ boot/theme-boot.js          # Áp theme trước khi hydrate (chống nháy màu)
├─ docs/                          # Tài liệu dự án (tiếng Việt)
├─ proxy.ts                       # Refresh session + bảo vệ /admin, /feed
├─ next.config.ts
└─ .env.local                     # KHÔNG commit
```

---

## CMS `/admin`

Menu theo nhóm (định nghĩa trong `lib/admin/nav.ts`), mỗi mục có danh sách vai trò được thấy.

| Nhóm | Mục | URL | Vai trò |
| --- | --- | --- | --- |
| Tổng quan | Dashboard | `/admin` | admin, editor, collaborator |
| Nhân sự | Chức vụ & nhóm quyền | `/admin/chuc-vu` | admin |
| | Quản lý thẻ nhân viên | `/admin/the-nhan-vien` | admin |
| | In thẻ & duyệt đơn | `/admin/the-nhan-vien/in` | admin |
| | Duyệt đăng ký | `/admin/dang-ky` | admin |
| Nội dung | Bài viết & Tin tức | `/admin/bai-viet` | admin, editor |
| | Nội dung tĩnh | `/admin/noi-dung` | admin |
| | Quản lý ảnh | `/admin/anh` | admin, editor |
| Trang chủ & hiển thị | Slider trang chủ | `/admin/slider` | admin |
| | Giao diện (màu, logo, loader, tên tổ chức) | `/admin/giao-dien` | admin |
| Dịch vụ & đối tác | Dịch vụ | `/admin/dich-vu` | admin |
| | Đội ngũ | `/admin/doi-ngu` | admin |
| | Đối tác | `/admin/doi-tac` | admin |
| Cộng tác | Quản lý nhiệm vụ | `/admin/nhiem-vu` | admin, editor (quản lý) |
| Thành tích | Ghi nhận đóng góp | `/admin/dong-gop` | admin, editor, collaborator (quản lý) |
| | Quản lý huy chương | `/admin/huy-chuong` | admin |
| Dự án | Quản lý dự án | `/admin/du-an` | admin, editor (quản lý) |
| Hoạt động | Quản lý hoạt động | `/admin/hoat-dong` | admin, editor (quản lý) |
| Tài liệu nội bộ | Quản lý tài liệu | `/admin/tai-lieu` | admin, editor |
| Thông báo | Quản lý thông báo | `/admin/thong-bao` | admin, editor |
| Báo cáo | Báo cáo cộng tác | `/admin/bao-cao` | admin (quản lý) |
| Liên hệ | Câu hỏi liên hệ | `/admin/cau-hoi` | admin, editor, collaborator |
| | Đăng ký nhận tin | `/admin/newsletter` | admin, collaborator |
| Hệ thống | Tài khoản | `/admin/tai-khoan` | admin |
| | Lưu trữ | `/admin/luu-tru` | admin |

Ngoài menu: `/admin/ho-so` (hồ sơ cá nhân), `/admin/trang-ca-nhan`, `/admin/viec-cua-toi`
(việc của tôi), `/admin/xep-hang`, `/admin/tin-noi-bo`, `/admin/the-nhan-vien/nhom-the`
(nhóm thẻ), `/admin/doi-tac/hang-loat` (sửa hàng loạt).

**Các cài đặt quan trọng trong `/admin/giao-dien`:**

- **Hệ màu**: chọn bộ màu có sẵn hoặc tự nhập, áp dụng toàn site.
- **Thương hiệu**: logo ngang, logo vuông, favicon sáng/tối (upload + crop, lưu Storage
  `site-assets/brand/`), tên tổ chức (thay mọi chỗ hiển thị).
- **Màn hình chờ (loader)**: bật/tắt, chọn `classic` (ảnh/GIF) hoặc `tet` (linh vật + logo
  dự án), thời gian tối thiểu, dòng chữ, hiển thị 1 lần/phiên.

---

## Cơ sở dữ liệu

Supabase PostgreSQL, bảo vệ bằng **RLS**. Bucket Storage: **`site-assets`** (public) và
**`internal-docs`** (private). Ảnh thương hiệu ở `site-assets/brand/`, avatar ở
`site-assets/avatars/<user-id>/`.

### Nhóm bảng chính (theo migration)

| Nhóm | Bảng | Mô tả |
| --- | --- | --- |
| Hệ thống | `profiles`, `audit_log` | Hồ sơ 1:1 với `auth.users`; nhật ký thao tác |
| Nội dung | `posts`, `services`, `partner_groups`, `partners`, `team_members`, `hero_slides`, `media`, `site_settings` | Bài viết, dịch vụ, đối tác, đội ngũ, slider, ảnh, cấu hình site |
| Liên hệ | `contact_messages`, `newsletters` | Câu hỏi từ form; đăng ký nhận tin |
| Nhân sự | `positions`, `position_groups`, `account_requests`, `member_cards`, `card_themes`, `card_requests` | Chức vụ & nhóm quyền, đơn đăng ký, thẻ nhân viên, mẫu thẻ, đơn tạo thẻ |
| Cộng tác | `task_categories`, `tasks`, `task_assignees`, `task_updates`, `task_attachments` | Nhiệm vụ, người nhận việc, báo cáo tiến độ, tệp đính kèm |
| | `projects`, `project_members`, `events`, `event_attendees`, `event_registrations` | Dự án, thành viên, hoạt động, điểm danh, đăng ký |
| | `contribution_ledger`, `medals`, `profile_medals` | Ghi nhận đóng góp, huy chương |
| Mạng xã hội | `member_posts`, `member_post_likes`, `member_post_comments`, `notifications` | Bảng tin nội bộ, tương tác, thông báo |

Chi tiết cột/xem chi tiết trong [`docs/04-co-so-du-lieu.md`](./docs/04-co-so-du-lieu.md).

### Sơ đồ quan hệ (ERD)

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

![ERD cơ sở dữ liệu](./docs/diagrams/erd-co-so-du-lieu.png)

> `auth.users` do Supabase Auth quản lý; `profiles` là bản hồ sơ 1:1 mở rộng.
> `storage.objects` (bucket `site-assets`, `internal-docs`) lưu tệp ảnh/tài liệu.
> `partners.group` trỏ tới `partner_groups.key` (không ràng buộc khóa ngoại cứng).

## 4.2. Nhóm bảng


### `site_settings` (key / jsonb)

| Khoá | Nội dung |
| --- | --- |
| `theme` | Hệ màu toàn site |
| `site` | Tên tổ chức |
| `brand` | `logoWide`, `logoSquare`, `faviconLight`, `faviconDark` |
| `header` | Thông tin header (địa chỉ…) |
| `hero`, `about`, `vision`, `mission`, `values` | Nội dung trang chủ |
| `contact`, `map`, `footer`, `seo` | Liên hệ, bản đồ, footer, SEO |
| `loader` | Màn hình chờ: `variant`, `enabled`, `imageUrl`, `background`, `minDurationMs`, `oncePerSession`, `showText`, `text` |

Truy vấn nội dung có **cache 60 giây** (`lib/settings.ts`).

### Hàm & view

| Đối tượng | Mô tả |
| --- | --- |
| `app_role()`, `is_admin()`, `is_editor()`, `is_staff()` | Kiểm tra vai trò hiện tại |
| `can_manage_tasks()` | Người được quản lý cộng tác |
| `handle_new_user()` | Tạo `profiles` khi có user mới (`is_active = false`) |
| `resolve_login_identifier()` | Cho đăng nhập bằng username |
| `set_updated_at()` | Tự cập nhật `updated_at` |
| `task_action(...)` | Nhận việc / nộp / duyệt nhiệm vụ, cộng điểm (xem migration) |
| `admin_usage_stats()`, `quota_status()` | Thống kê dung lượng, hạn mức |
| `v_unread_messages` | Số câu hỏi chưa trả lời |

### Danh sách migration (29 file)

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

---

## Giao diện Tết Đinh Mùi 2027

Bộ giao diện Tết được nhúng trong code và bật mặc định (`THEME_VERSION = 2`):

- **Bộ màu Tết** `DEFAULT_THEME`: đỏ `#C8102E`, đỏ đậm `#7A0818`, vàng `#F5B727`,
  kem `#FFFBF2`, chữ `#3D1C1A`. Bộ màu xanh nhận diện cũ giữ ở `CLASSIC_THEME` —
  admin chọn lại trong `/admin/giao-dien`.
- **Trang trí**: hoa mai/đào rơi (`TetDecorations`), linh vật chúc Tết
  (`TetMascotBadge`), pháo hoa, pattern sóng vàng; tắt/bật theo từng khách
  (`lib/tet.ts`, `localStorage`).
- **Loader Tết** (`TetLoader`): nền đỏ nhung – vàng, linh vật 3D xoay vòng, logo dự án
  bản chữ kem, thanh tiến trình và dòng "Đang tải…". Admin chọn `classic`/`tet` trong
  `/admin/giao-dien` → Màn hình chờ.
- **Logo Tết**: 6 biến thể (ngang/vuông/chỉ biểu tượng, bản kem/trong suốt/chữ trắng) tạo
  trong `/Users/thanhbinh/Documents/CBO SAT CANH/logo-tet/` và lưu trên Storage
  `site-assets/brand/`; repo chỉ chứa bản dùng trong loader
  `public/images/tet-2027/logo-tet-ngang-trang.svg`.
- Sau Tết: đổi bộ màu về `CLASSIC_THEME`, thay logo cũ (hoặc upload trong
  `/admin/giao-dien` → Thương hiệu), chuyển loader về `classic`.

Tài nguyên gốc để tạo lại: `/Users/thanhbinh/Documents/CBO SAT CANH/logo-tet/` và
`.../tai nguyen ngay tet/`.

---

## Bắt đầu

### 1. Yêu cầu

- Node.js **20+** (khuyến nghị 24 LTS)
- Một project **Supabase**
- (Tuỳ chọn) Cloudflare Turnstile để chống spam form thẻ

### 2. Cài đặt

```bash
npm install
```

### 3. Biến môi trường

Sao chép `.env.example` → `.env.local` rồi điền:

| Biến | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | `anon` public key (an toàn nhờ RLS) |
| `SUPABASE_SECRET_KEY` | ✅ | Secret key — **chỉ dùng phía server** |
| `NEXT_PUBLIC_SITE_URL` | ✅ | Dev `http://localhost:3000`, thật `https://satcanh.angiang.vn` |
| `NEXT_PUBLIC_SITE_NAME` | ❌ | Mặc định "Tổ chức dựa vào cộng đồng CBO Sát Cánh" |
| `NEXT_PUBLIC_DEFAULT_HOTLINE` | ❌ | Hotline mặc định |
| `TURNSTILE_SITE_KEY` | ❌ | Site key Turnstile (chống spam thẻ) |
| `TURNSTILE_SECRET_KEY` | ❌ | Secret key Turnstile |

> `.env.local` nằm trong `.gitignore`. Secret key không bao giờ lộ ra trình duyệt.

### 4. Cơ sở dữ liệu

```bash
npm i -g supabase
supabase login
supabase link --project-ref <PROJECT_REF>
supabase db push
```

Sau đó chắc chắn có 2 bucket: **`site-assets`** (public) và **`internal-docs`** (private).

### 5. Chạy

```bash
npm run dev
```

Mở http://localhost:3000. Trang quản trị: `/admin` (chưa đăng nhập sẽ chuyển về
`/dang-nhap`).

---

## Phân quyền

Ba vai trò gán trong `/admin/tai-khoan`, cộng thêm **nhóm quyền/chức vụ**
(`position_groups`) có cờ `can_manage_tasks` để mở khóa quản lý cộng tác.

| Vai trò | Quyền |
| --- | --- |
| `admin` | Toàn quyền: nội dung, thiết lập, tài khoản, thẻ, tài liệu |
| `editor` | Bài viết, ảnh, nội dung tĩnh; cộng tác, dự án, hoạt động, tài liệu, thông báo (theo `can_manage_tasks`) |
| `collaborator` | Xem câu hỏi, newsletter; dùng `/feed` |

Bảo vệ theo **3 lớp**: `proxy.ts` → `requireRole()` / `canManageCollab()` ở server → **RLS**.

Người chưa có tài khoản tự đăng ký ở `/dang-ky`; admin duyệt ở `/admin/dang-ky`.

---

## Lệnh npm

```bash
npm run dev      # Môi trường phát triển (Turbopack)
npm run build    # Build production
npm run start    # Chạy bản đã build
npm run lint     # ESLint
npx tsc --noEmit # Kiểm tra kiểu TypeScript
```

---

## Triển khai (Vercel)

1. [vercel.com/new](https://vercel.com/new) → chọn repo GitHub → Framework **Next.js**.
2. `Settings → Environment Variables`: nhập toàn bộ biến cho Production/Preview/Development.
3. Deploy.
4. Cập nhật `NEXT_PUBLIC_SITE_URL` đúng domain và thêm domain vào
   **Supabase → Authentication → URL Configuration**.

Quy trình: `chỉnh mã → npm run lint → npm run build → commit → push → Vercel Preview → main`.
(Chưa có script `typecheck` riêng; kiểm kiểu nằm trong `npm run build`.)

---

## Bảo mật

- Mọi thao tác ghi đi qua server action/API có kiểm tra phiên + vai trò; anon key không ghi trực tiếp.
- **RLS** là lớp bảo vệ cuối ở database.
- CSRF: Server Action của Next.js (same-origin); route API admin kiểm phiên bằng
  `requireRole`; chống spam bằng honeypot + rate limit theo IP + Turnstile (form thẻ).
- Nội dung rich text đi qua `sanitize-html`; ảnh upload giới hạn 5MB (avatar 10MB,
  GIF loader 8MB).
- Bucket `internal-docs` private, chỉ người có quyền quản lý mới đọc được.

---

## Tài liệu

Tài liệu đầy đủ trong [`docs/`](./docs/README.md):

| # | File | Nội dung |
| --- | --- | --- |
| 1 | [01-tong-quan-du-an.md](./docs/01-tong-quan-du-an.md) | Tổng quan, mục tiêu, phạm vi |
| 2 | [02-yeu-cau-chi-tiet.md](./docs/02-yeu-cau-chi-tiet.md) | Yêu cầu chi tiết |
| 3 | [03-kien-truc-he-thong.md](./docs/03-kien-truc-he-thong.md) | Kiến trúc hệ thống |
| 4 | [04-co-so-du-lieu.md](./docs/04-co-so-du-lieu.md) | Cơ sở dữ liệu |
| 5 | [05-trang-khach.md](./docs/05-trang-khach.md) | Trang khách & feed |
| 6 | [06-trang-admin-cms.md](./docs/06-trang-admin-cms.md) | Trang quản trị |
| 7 | [07-he-mau-giao-dien.md](./docs/07-he-mau-giao-dien.md) | Hệ màu & giao diện Tết |
| 8 | [08-anh-va-noi-dung.md](./docs/08-anh-va-noi-dung.md) | Ảnh & nội dung |
| 9 | [09-api-form-va-tin.md](./docs/09-api-form-va-tin.md) | API, form & tin tức |
| 10 | [10-phan-quyen-va-bao-mat.md](./docs/10-phan-quyen-va-bao-mat.md) | Phân quyền & bảo mật |
| 11 | [11-deploy-va-moi-truong.md](./docs/11-deploy-va-moi-truong.md) | Deploy & môi trường |
| 12 | [12-kenh-lam-viec-roadmap.md](./docs/12-kenh-lam-viec-roadmap.md) | Roadmap & trạng thái |
| 13 | [13-danh-sach-can-cung-cap.md](./docs/13-danh-sach-can-cung-cap.md) | Danh sách cần cung cấp |

---

## Lịch sử gần đây

- **Giao diện Tết 2027**: bộ màu đỏ – vàng, hoa lá rơi, linh vật chúc Tết, slider Tết,
  logo Tết 6 biến thể (commit `95fa5cb`).
- **Loader Tết**: thêm lựa chọn loader (commit `6885723`), thay chữ trang trí bằng logo
  dự án và dòng "Đang tải…" (`f0bf2d6`).
- **Icon Fanpage**: thay ký tự `𝐅` bằng SVG Facebook chuẩn (`e7b92d3`).
- Thẻ nhân viên (nhiều bộ màu, kiểu nền, in ấn, đơn gửi công khai), chức vụ & nhóm quyền,
  đối tác sửa hàng loạt, feed nội bộ, nhiệm vụ – dự án – hoạt động – huy chương.
- Đổi tên tổ chức sang **Tổ chức dựa vào cộng đồng CBO Sát Cánh** (qua admin).

---

## Contributors

- **ThanhBinhITDev** — tác giả, thiết kế & phát triển
- Các trợ lý AI đã tham gia: OpenCode, Claude, ChatGPT, Gemini, GitHub Copilot, OpenClaw

Chi tiết: [CONTRIBUTORS.md](./CONTRIBUTORS.md).

---

<p align="center">Made with ❤️ vì cộng đồng — <strong>CBO Sát Cánh</strong></p>
