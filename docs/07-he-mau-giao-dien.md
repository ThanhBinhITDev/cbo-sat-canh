# 07 — HỆ MÀU GIAO DIỆN & GIAO DIỆN TẾT

## 7.1. Ba lớp màu

**Thứ tự ưu tiên (thấp → cao)** — đúng như dòng ghi chú trong `/admin/giao-dien`:
màu mặc định (mã nguồn) → màu admin lưu (`site_settings.theme`) → màu khách tự chọn
(`localStorage`).

| Ưu tiên | Lớp | Nơi lưu | Ai sửa | Phạm vi |
|---|---|---|---|---|
| 1 | Mặc định | `DEFAULT_THEME` trong `lib/theme.ts` | Lập trình viên | Toàn bộ |
| 2 | Toàn cục | Supabase `site_settings` key `theme` | `admin` | Mọi người |
| 3 | Cá nhân | `localStorage` key `cbosc.theme.override` | Từng khách | Riêng người đó |

Ghi chú: khách tự chỉnh màu sẽ thấy màu của mình dù admin đổi sau đó, tới khi bấm
**Khôi phục mặc định** (`ThemeSwitcher`, nút `RotateCcw`).

## 7.2. Bộ màu

`lib/theme.ts` — `THEME_VERSION = 2`.

| Biến CSS | Khoá | `DEFAULT_THEME` (Tết Đinh Mùi 2027) | `CLASSIC_THEME` (xanh gốc) |
|---|---|---|---|
| `--brand-primary` | `primary` | `#C8102E` | `#279CD7` |
| `--brand-dark` | `dark` | `#7A0818` | `#1C4592` |
| `--brand-ink` | `ink` | `#3D1C1A` | `#454C56` |
| `--brand-surface` | `surface` | `#FFFBF2` | `#FFFFFF` |
| `--brand-muted` | `muted` | `#FCEFD8` | `#F5F8FA` |
| `--brand-accent` | `accent` | `#F5B727` | `#FFB020` |
| `--brand-line` | `line` | `#EFD7B5` | `#E3EAF0` |
| `--brand-radius` | `radius` | `16` (px) | `16` |
| `--brand-font-scale` | `fontScale` | `1` | `1` |

**Vì sao `THEME_VERSION`:** bản ghi `theme` trong DB cũ (chưa có `version >= 2`) tự động
được nâng cấp sang `DEFAULT_THEME` (Tết). Khi admin lưu trong `/admin/giao-dien`, bản lưu
mang `version = THEME_VERSION` và được ưu tiên. Có thể tắt nâng cấp bằng
`normalizeTheme(input, { allowLegacy: true })`.

## 7.3. Preset có sẵn (`THEME_PRESETS`)

| Tên | Ghi chú |
|---|---|
| **Tết Đinh Mùi 2027 (mặc định)** | Đỏ – vàng – kem, `DEFAULT_THEME` |
| Xuân Hoàng Kim | Đỏ đậm + vàng, nền kem sáng |
| Nhận diện Sát Cánh (xanh gốc) | `CLASSIC_THEME` |
| Chuyên nghiệp | Xanh dương – xám |
| Sức khỏe | Xanh lá – cam |
| Ấm áp | Đỏ – vàng nhạt |

## 7.4. Luồng dữ liệu

### Server

```
app/layout.tsx
  → getSettings() → normalizeTheme(settings.theme)   (mặc định: DEFAULT_THEME)
  → themeToStyle(theme) → gán <html style="--brand-...">
  → trả HTML đúng màu ngay, không nhấp nháy
```

`public/boot/theme-boot.js` áp màu cá nhân từ `localStorage` trước khi hydrate để tránh
nháy màu với ai đã tự chọn.

### Khách tự chỉnh (`ThemeSwitcher`)

- Nút palette ở thanh trên navbar (`variant="bar"`) và trong menu trượt điện thoại
  (`variant="menu"`).
- Panel gồm: 7 ô màu, thanh bo góc, cỡ chữ, nút **Lưu**, **Khôi phục mặc định** và
  **công tắc hiệu ứng Tết 2027**.
- Ghi `localStorage` `cbosc.theme.override` dạng `{ v: THEME_VERSION, ...theme }`.
- Đổi màu bằng `document.documentElement.style.setProperty` — áp dụng ngay.

### Admin lưu

```
/admin/giao-dien → ThemeEditor
  → chọn màu / preset → xem thử
  → server action ghi site_settings(key='theme') + revalidatePath
  → khách tải lại nhận màu mới
```

## 7.5. Giao diện Tết Đinh Mùi 2027

- **Màu**: là `DEFAULT_THEME` ở trên.
- **Trang trí**: `TetDecorations` (hoa mai/đào rơi, pháo hoa, sóng vàng), `TetMascotBadge`
  (linh vật chúc Tết ngẫu nhiên), CSS trong `app/globals.css`.
- **Linh vật** (`components/site/TetMascotBadge.tsx`, `TET_MASCOTS`): Bé Dê Lì Xì, Bé Dê Hoa
  Mai, Bé Lân Xuân, Ông Thần Tài, Bé Dê Câu Đối, Mèo Thần Tài, Dê Vàng 2027, Rồng Xuân 3D,
  Lân May Mắn, Mèo Chiêu Tài — file trong `public/images/tet-2027/mascots/`.
- **Lời chúc**: `TET_WISHES` bật lời chúc ngẫu nhiên theo thời điểm.
- **Bật/tắt**: mặc định bật; khách tắt bằng công tắc trong `ThemeSwitcher` hoặc
  `localStorage` khoá `cbosc.tet2027.enabled = "0"` (`lib/tet.ts`, sự kiện
  `cbosc:tet2027:change`). Trang chủ **không** còn nút "Tết 2027" riêng.
- **Mobile**: `@media (max-width: 767px)` thu gọn/ẩn bớt hoa lá để không che nội dung.
- **Logo Tết**: 6 biến thể SVG (ngang/vuông/biểu tượng, chữ kem/trắng) tạo từ
  `/Users/thanhbinh/Documents/CBO SAT CANH/logo-tet/`, bản web nằm ở
  `public/images/tet-2027/logo-tet-ngang-trang.svg` (loader) và Storage
  `site-assets/brand/` (bản đang dùng trong header).

### Sau Tết, muốn trả lại giao diện thường

1. `/admin/giao-dien` → `ThemeEditor` → chọn preset **Nhận diện Sát Cánh (xanh gốc)** → Lưu.
2. `BrandSettings` → upload logo cũ (hoặc giữ logo hiện tại nếu muốn).
3. `LoaderSettings` → chuyển loader về **classic** (hoặc tắt).
4. Tắt trang trí Tết: khách tự tắt bằng công tắc; muốn tắt toàn bộ thì bỏ
   `<TetDecorations />` / `<TetMascotBadge />` trong layout/site components (việc của
   lập trình viên — hiện chưa có công tắc toàn cục trong admin).

## 7.6. Màn hình chờ (loader)

`lib/loader.ts`:

| Trường | Kiểu | Mặc định | Ý nghĩa |
|---|---|---|---|
| `enabled` | boolean | `false` | Bật màn hình chờ |
| `variant` | `"classic" \| "tet"` | `"classic"` | `tet` = loader Tết, `classic` = ảnh/GIF |
| `imageUrl` | string \| null | `null` | Ảnh/GIF cho classic |
| `background` | string \| null | `null` | Màu nền hex 6 ký tự |
| `minDurationMs` | number | `600` | Thời gian tối thiểu |
| `oncePerSession` | boolean | `false` | Chỉ hiện 1 lần/phiên |
| `showText` | boolean | `true` | Hiện dòng chữ |
| `text` | string | `"Đang tải…"` | Nội dung (≤ 120 ký tự) |

- Giới hạn upload: ảnh 5 MB, GIF 8 MB; chấp nhận PNG/JPEG/WebP/GIF/AVIF.
- **Loader Tết** (`components/site/TetLoader.tsx`): nền đỏ nhung – vàng, linh vật 3D xoay
  vòng, logo dự án `logo-tet-ngang-trang.svg` (`.tet-loader-logo`), thanh tiến trình,
  dòng chữ "Đang tải…". Không còn tiêu đề "Xuân Đinh Mùi 2027" trang trí.
- **Classic**: `GlobalLoader` hiển thị ảnh/GIF đã cấu hình.
- Cấu hình ở `/admin/giao-dien` → `LoaderSettings` (radio chọn loader thường/Tết).

## 7.7. Thương hiệu

`lib/brand.ts`: `Brand` gồm `logoWide`, `logoSquare`, `faviconLight`, `faviconDark`;
fallback `FALLBACK_LOGO_WIDE = "/images/brand/logo-cau.png"`,
`FALLBACK_LOGO_SQUARE = "/images/brand/logo-vong-tron.png"`.
Upload + crop ảnh quanh (`react-easy-crop`) → `site-assets/brand/`.

## 7.8. Quy tắc triển khai

1. Không hard-code màu trong component — dùng biến `--brand-*` / class Tailwind.
2. Logo giữ nguyên màu; ảnh không đổi màu theo theme.
3. Nội dung rich text làm sạch bằng `sanitize-html` trước khi hiển thị.
4. Mọi thay đổi theme phải đi qua `normalizeTheme()` để lọc giá trị hỏng.
