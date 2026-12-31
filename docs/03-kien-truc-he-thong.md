# 03 — KIẾN TRÚC HỆ THỐNG

## 3.1. Sơ đồ tổng

```
                          ┌───────────────────────────────┐
      Khách truy cập ───► │  Vercel (Next.js 16)          │
      Thành viên     ───► │  - App Router, SSR            │
                          │  - /  /tin-tuc  /lien-he      │
                          │  - /dang-ky /dang-nhap        │
                          │  - /tao-the  /gui-the         │
                          │  - /feed (nội bộ)             │
                          │  - /admin (CMS)               │
                          │  - /api/*                     │
                          └───────┬──────────┬────────────┘
                                  │          │
                 đọc/ghi nội dung │          │ ghi form
                                  ▼          ▼
                     ┌────────────────┐   ┌─────────────────────┐
                     │   Supabase     │   │ Google Sheets       │
                     │  PostgreSQL    │   │ (Apps Script Web    │
                     │  Auth          │   │  App — bản sao)     │
                     │  Storage       │   └─────────────────────┘
                     │  RLS           │
                     └────────────────┘

  Admin  ──►  /admin  ──►  Supabase Auth (3 vai trò + nhóm quyền)  ──►  RLS
```

## 3.2. Stack

| Thành phần | Lựa chọn | Ghi chú |
|---|---|---|
| Framework | **Next.js 16.3.8** (App Router) | React Compiler bật (`next.config.ts`) |
| Ngôn ngữ | **TypeScript** | |
| UI | **React 19.2.8** | |
| Styling | **Tailwind CSS v4** + biến CSS động | Không có `tailwind.config.ts` (v4 dùng CSS) |
| Font | **Be Vietnam Pro** | `next/font` |
| Database | **Supabase** (PostgreSQL) | |
| Auth | **Supabase Auth** | Email/username + mật khẩu |
| Storage | **Supabase Storage** | `site-assets` (public), `internal-docs` (private) |
| Editor | **TipTap** (rich text) | Bài mới soạn HTML; `react-markdown` + `remark-gfm` cho nội dung markdown |
| Crop ảnh | **react-easy-crop** | Logo, avatar, ảnh bìa |
| Icon | **lucide-react** + SVG thương hiệu tự viết | `BrandIcons.tsx` (Facebook, Zalo…) |
| Hộp thoại / toast | **SweetAlert2**, **react-hot-toast** | |
| QR | **qrcode** | Thẻ nhân viên |
| Hướng dẫn | **driver.js** | Tour người dùng mới |
| Chống spam | **Cloudflare Turnstile** + honeypot + rate limit | |
| Làm sạch HTML | **sanitize-html** | |
| Deploy | **Vercel** | |
| Bản đồ | Google Maps embed | |

> **Next.js 16:** `middleware.ts` đã đổi tên thành **`proxy.ts`**.
> File `proxy.ts` gọi `updateSession()` trong `lib/supabase/update-session.ts`.

## 3.3. Cấu trúc thư mục

```
web/
├─ app/
│  ├─ layout.tsx                    # font, theme server, metadata, loader
│  ├─ globals.css                   # biến màu + CSS đặc thù (Tết, loader, thẻ…)
│  ├─ not-found.tsx
│  ├─ page.tsx                      # Trang chủ (một trang cuộn)
│  ├─ tin-tuc/
│  │  ├─ page.tsx                   # Danh sách bài
│  │  └─ [slug]/page.tsx            # Chi tiết bài
│  ├─ lien-he/page.tsx              # Liên hệ + form + bản đồ
│  ├─ dang-ky/page.tsx              # Đăng ký thành viên
│  ├─ dang-nhap/page.tsx            # Đăng nhập (dùng chung admin + feed)
│  ├─ tao-the/page.tsx              # Tạo thẻ nhân viên
│  ├─ gui-the/page.tsx              # Gửi đơn tạo thẻ
│  ├─ feed/                         # Mạng xã hội nội bộ
│  │  ├─ layout.tsx  page.tsx       # Bảng tin
│  │  ├─ ho-so/  thanh-vien/        # Hồ sơ, danh bạ
│  │  ├─ nhiem-vu/  du-an/          # Nhiệm vụ, dự án
│  │  ├─ hoat-dong/                 # Hoạt động
│  │  ├─ tai-lieu/  tin-noi-bo/     # Tài liệu, tin nội bộ
│  │  ├─ thong-bao/  xep-hang/      # Thông báo, xếp hạng
│  │  ├─ huy-chuong/                # Huy chương
│  │  ├─ the/                       # Thẻ của tôi
│  │  └─ viec-cua-toi/              # Việc của tôi
│  ├─ admin/
│  │  ├─ layout.tsx  actions.ts
│  │  ├─ login/                     # Chuyển hướng về /dang-nhap
│  │  └─ (protected)/               # 56 trang sau đăng nhập
│  └─ api/
│     ├─ contact/route.ts           # POST form liên hệ
│     ├─ newsletter/route.ts        # POST đăng ký nhận tin
│     ├─ search/route.ts            # GET tìm bài (command palette)
│     ├─ og/route.tsx               # GET ảnh OG động (next/og)
│     ├─ card-requests/route.ts     # POST gửi đơn tạo thẻ
│     └─ admin/newsletter-csv/route.ts  # GET xuất CSV (admin, collaborator)
├─ components/
│  ├─ site/                         # Header, Hero, HeroSlider, Footer, Form,
│  │                                # TetLoader, TetDecorations, TetMascotBadge,
│  │                                # BrandIcons, GlobalLoader, FloatingContact,
│  │                                # SearchModal, ThemeSwitcher, NewsletterForm…
│  ├─ admin/                        # ThemeEditor, LoaderSettings, BrandSettings,
│  │                                # RichTextEditor, CardCanvas, ImageCropper,
│  │                                # collab/, partners/, positions/, account-requests/…
│  ├─ feed/                         # Thành phần bảng tin nội bộ
│  ├─ card/                         # Mẫu trang trí thẻ
│  ├─ public/                       # Tạo thẻ công khai, Turnstile
│  └─ shared/                       # FlashToast, ToastConfigSync
├─ lib/
│  ├─ supabase/                     # client.ts, server.ts, admin.ts, update-session.ts
│  ├─ admin/                        # nav.ts (menu), data.ts, actions…
│  ├─ feed/                         # Truy vấn nội bộ
│  ├─ card/                         # config, model, render, request-utils…
│  ├─ auth.ts                       # getSessionUser(), requireRole()
│  ├─ content.ts                    # Truy vấn nội dung + dữ liệu mặc định
│  ├─ settings.ts                   # Đọc site_settings (cache 60s)
│  ├─ theme.ts                      # Hệ màu động, THEME_PRESETS, CLASSIC_THEME
│  ├─ tet.ts                        # Bật/tắt không khí Tết (localStorage)
│  ├─ loader.ts                     # Cấu hình màn hình chờ (classic | tet)
│  ├─ brand.ts  site.ts  header.ts  # Logo, tên tổ chức, header
│  ├─ turnstile.ts  rate-limit.ts   # Chống spam
│  ├─ sheets.ts                     # Gửi Apps Script
│  ├─ drive-link.ts                 # Chuẩn hoá link ảnh ngoài
│  ├─ sanitize.ts  og.ts  slug.ts   # Làm sạch HTML, OG, slug
│  ├─ collab.ts                     # canManageCollab(), nhãn trạng thái nhiệm vụ
│  ├─ internal-news.ts  account.ts  # Tin nội bộ, tài khoản
│  ├─ avatar.ts  env.ts  types.ts   # Avatar, biến môi trường, kiểu dùng chung
│  └─ …                             # format, swal, toast, loading, header…
├─ supabase/
│  ├─ migrations/                   # 29 file SQL
│  └─ seed.sql
├─ public/
│  ├─ boot/theme-boot.js            # Áp theme trước hydrate (chống nháy màu)
│  ├─ images/brand/                 # Logo fallback
│  ├─ images/partners/              # Logo đối tác
│  └─ images/tet-2027/              # Bộ tài nguyên Tết (linh vật, hoa lá, logo Tết)
├─ assets/fonts/                    # Font cho ảnh OG
├─ docs/                            # Tài liệu này
├─ proxy.ts                         # Next.js 16 — thay middleware.ts
├─ next.config.ts
└─ .env.local                       # KHÔNG commit
```

## 3.4. Luồng dữ liệu chính

Sơ đồ mermaid bên dưới là 6 luồng chính (khớp với mô tả ASCII ngắn ngay sau mỗi sơ đồ).
GitHub, VS Code, Notion và nhiều trình xem Markdown hiển thị trực tiếp khối `mermaid`.

### A. Khách đọc trang

```mermaid
flowchart TD
    A["Khách truy cập"] --> B["proxy.ts<br/>updateSession"]
    B --> C["layout.tsx<br/>đọc site_settings cache 60s + theme"]
    C --> D["Server Component render HTML"]
    D --> E["theme-boot.js<br/>áp màu localStorage trước hydrate"]
    E --> F["Trang hiển thị"]
    B -->|chưa đăng nhập, vào /admin hoặc /feed| G["Chuyển /dang-nhap"]
```

![Sơ đồ Khách đọc trang](./diagrams/luong-a-khach-doc-trang.png)

```
Request → proxy.ts (updateSession: refresh phiên, bảo vệ /admin, /feed)
        → layout đọc site_settings (cache 60s) + theme
        → trả HTML với CSS variables
        → theme-boot.js áp màu cá nhân (localStorage) trước khi hydrate
```

### B. Khách gửi form liên hệ

```mermaid
flowchart TD
    A["Form liên hệ"] --> B["POST /api/contact"]
    B --> C{"honeypot?"}
    C -->|"có mật ong"| Z["Trả ok giả, bỏ qua"]
    C -->|sạch| D{"rate limit 3 lần/10 phút/IP"}
    D -->|"vượt"| E["429 quá nhiều yêu cầu"]
    D -->|"đạt"| F["Validate dữ liệu"]
    F -->|"lỗi"| G["400 báo lỗi"]
    F -->|"hợp lệ"| H[("INSERT contact_messages<br/>Supabase - bản chính")]
    H --> I["sendContactToSheet<br/>Apps Script - bản sao, lỗi không chặn"]
    I --> J["Trả ok: true"]
    J --> K["Giao diện: Đã gửi, chúng tôi sẽ liên hệ lại"]
```

![Sơ đồ Form liên hệ](./diagrams/luong-b-form-lien-he.png)

```
Form submit
  → POST /api/contact   (honeypot + rate limit 3 lần/10 phút/IP + validate)
  → INSERT contact_messages   (Supabase — bản chính)
  → sendContactToSheet()      (Apps Script — bản sao, lỗi không chặn)
  → trả { ok: true }
  → giao diện hiện "Đã gửi, chúng tôi sẽ liên hệ lại"
```

### C. Khách gửi đơn tạo thẻ

```mermaid
flowchart TD
    A["/tao-the/ xem trước"] --> B["/gui-the/"]
    B --> C["POST /api/card-requests"]
    C --> D["Turnstile + rate limit + validate"]
    D -->|"lỗi"| E["Trả lỗi"]
    D -->|"đạt"| F["Upload avatar nếu có<br/>Storage site-assets"]
    F --> G[("INSERT card_requests<br/>status = pending")]
    G --> H["Admin duyệt<br/>/admin/the-nhan-vien/in"]
    H -->|"approve"| I["status = approved / printed"]
    H -->|"reject"| J["status = rejected + review_note"]
```

![Sơ đồ Đơn tạo thẻ](./diagrams/luong-c-don-tao-the.png)

```
/tao-the → xem trước → /gui-the
  → POST /api/card-requests  (Turnstile + rate limit + validate)
  → upload avatar (nếu có) vào Storage
  → INSERT card_requests (status chờ duyệt)
  → admin duyệt ở /admin/the-nhan-vien/in
```

### D. Admin sửa giao diện

```mermaid
flowchart TD
    A["/dang-nhap/"] --> B["/admin/giao-dien/"]
    B --> C["Chọn màu / logo / loader / tên tổ chức"]
    C --> D["Server Action"]
    D --> E{"requireRole admin?"}
    E -->|"không"| F["Chặn AuthError"]
    E -->|"đúng"| G["UPDATE site_settings<br/>key = theme / brand / loader / site"]
    G --> H["revalidatePath"]
    H --> I["Khách reload nhận màu mới"]
```

![Sơ đồ Admin sửa giao diện](./diagrams/luong-d-admin-sua-giao-dien.png)

```
/dang-nhap → /admin/giao-dien → chọn màu / logo / loader / tên tổ chức
  → server action UPDATE site_settings (key = 'theme' | 'brand' | 'loader' | 'site')
  → revalidatePath
  → khách reload nhận màu mới từ server
```

### E. Admin đăng bài

```mermaid
flowchart TD
    A["/admin/bai-viet/"] --> B["Soạn tiêu đề, ảnh bìa, nội dung"]
    B --> C["TipTap rich text hoặc markdown"]
    C --> D["Lưu nháp<br/>status = draft"]
    D --> E["Xuất bản<br/>status = published, published_at = now"]
    E --> F["/tin-tuc/[slug]/"]
    E --> G["Bài nổi bật hiện ở trang chủ"]
```

![Sơ đồ Admin đăng bài](./diagrams/luong-e-admin-dang-bai.png)

```
/admin/bai-viet → soạn tiêu đề, ảnh bìa, nội dung (TipTap hoặc markdown)
  → Lưu nháp (status = draft) → Xuất bản (status = published, published_at = now)
  → /tin-tuc/[slug] hiển thị; bài nổi bật hiện ở trang chủ
```

### F. Thành viên dùng `/feed`

```mermaid
flowchart TD
    A["/dang-nhap/"] --> B["proxy kiểm tra phiên"]
    B --> C["/feed/ layout"]
    C --> D{"is_active?"}
    D -->|"không"| E["Chặn"]
    D -->|"có"| F["Đọc profiles + positions"]
    F --> G["Bảng tin member_posts + thích + bình luận"]
    F --> H["Nhiệm vụ tasks + task_updates"]
    F --> I["Dự án, hoạt động, tài liệu, thông báo"]
```

![Sơ đồ Thành viên dùng /feed](./diagrams/luong-f-thanh-vien-feed.png)

```
/dang-nhap → proxy kiểm tra phiên → /feed
  → layout đọc hồ sơ (profiles + positions), kiểm tra is_active
  → bảng tin member_posts, thích, bình luận
  → nhiệm vụ (tasks + task_updates), dự án, hoạt động, tài liệu, thông báo
```

## 3.5. Nguyên tắc thiết kế

1. **Server trước, client sau** — đọc dữ liệu trong server component.
2. **Không tin client** — mọi ghi dữ liệu qua server action / API có `requireRole()`.
3. **RLS là lớp bảo vệ cuối** — database chặn kể cả khi code quên kiểm tra.
4. **Không commit bí mật** — `.env.local` trong `.gitignore`.
5. **Ảnh qua `next/image`** — `remotePatterns` khai báo trong `next.config.ts`.
6. **Nội dung tách khỏi giao diện** — chữ hiển thị lấy từ `site_settings`/bảng dữ liệu.
7. **Tên tổ chức không hard-code** — luôn qua `normalizeSite()` / `DEFAULT_SITE_NAME`.
