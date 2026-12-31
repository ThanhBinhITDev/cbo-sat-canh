# 08 — ẢNH VÀ NỘI DUNG HÌNH ẢNH

## 8.1. Phân loại ảnh

| Loại | Ví dụ | Nơi lưu | Cách thêm |
|---|---|---|---|
| Logo thương hiệu | logo ngang, logo vuông, favicon | Storage `site-assets/brand/` | `/admin/giao-dien` → upload + crop |
| Ảnh nội dung | bìa bài viết, ảnh trong bài, slider | Storage `site-assets/` + `media` | `/admin/anh` hoặc dán URL |
| Avatar thành viên | ảnh đại diện | Storage `site-assets/avatars/<user-id>/` | Hồ sơ cá nhân / avatar admin |
| Ảnh thẻ nhân viên | avatar in trên thẻ | Storage (đơn tạo thẻ) | `/gui-the` |
| Logo đối tác | 10 logo | `public/images/partners/` hoặc Storage | `/admin/doi-tac` |
| Tài nguyên Tết | linh vật, hoa lá, logo Tết | `public/images/tet-2027/` | Có sẵn trong repo |
| Tài liệu nội bộ | PDF, DOCX, tệp đính kèm | Storage **private** `internal-docs` | `/admin/tai-lieu`, nhiệm vụ |

## 8.2. Giới hạn upload (đúng theo code)

| Loại | Giới hạn | Nguồn |
|---|---|---|
| Logo / thương hiệu | 5 MB | `lib/brand.ts` — `MAX_BRAND_BYTES` |
| Ảnh nội dung / bìa bài | 5 MB | `lib/admin/upload-image.ts`, `lib/admin/actions.ts` (`COVER_MAX_BYTES`) |
| Ảnh trong `/feed` | 5 MB | `lib/feed/actions.ts` |
| Avatar hồ sơ | 5 MB | `lib/avatar.ts` |
| Avatar thẻ nhân viên | 10 MB | `lib/card/request-utils.ts` (`MAX_CARD_AVATAR_BYTES`) |
| Ảnh loader (classic) | 5 MB | `lib/loader.ts` (`MAX_IMAGE_BYTES`) |
| GIF loader | 8 MB | `lib/loader.ts` (`MAX_GIF_BYTES`) |

Định dạng chấp nhận cho ảnh: PNG, JPEG, WebP, AVIF (loader thêm GIF).
`MediaUploader.tsx` kiểm tra 5 MB ngay phía client; server kiểm tra lại.

## 8.3. Chuẩn hoá link ảnh ngoài

`lib/drive-link.ts`:

- `toDirectImageUrl(raw)` — chuyển link Google Drive/ImgBB… sang URL ảnh trực tiếp
  (ví dụ Drive → `lh3.googleusercontent.com`).
- `looksLikePrivateDrive(raw)` — cảnh báo khi link Drive chưa mở quyền chia sẻ.

`next.config.ts` khai báo `images.remotePatterns` cho: `lh3.googleusercontent.com`,
`drive.google.com`, `i.imgur.com`, `**.supabase.co`, `images.unsplash.com`,
`**.vnecdn.net`, `**.fbcdn.net`, `lookaside.fbsbx.com`.
Ảnh định dạng đầu ra: AVIF, WebP.

> Quy tắc: ưu tiên **upload vào Storage** để ảnh ổn định, lâu dài. Link ngoài chỉ dùng
> khi chưa kịp tải lên; nhớ đặt quyền "ai có đường liên kết cũng xem được".

## 8.4. Crop ảnh

- `components/admin/ImageCropper.tsx` dùng **react-easy-crop**.
- Dùng cho: logo ngang (tỉ lệ rộng), logo vuông, favicon (1:1), avatar (1:1), ảnh bìa bài.
- Kết quả crop được xuất ra blob rồi upload lên Storage.

## 8.5. Asset trong repo

| Đường dẫn | Nội dung |
|---|---|
| `public/images/brand/logo-cau.png` | Logo ngang fallback |
| `public/images/brand/logo-vong-tron.png` | Logo vuông fallback (favicon, avatar) |
| `public/images/partners/` | Logo đối tác (10 file) |
| `public/images/tet-2027/mascots/` | 10 linh vật (SVG chibi + PNG 3D) |
| `public/images/tet-2027/logo-tet-ngang-trang.svg` | Logo dự án bản chữ kem (dùng trong loader) |
| `public/images/tet-2027/hoa-mai-vang-5-canh.svg`, `hoa-dao-hong-5-canh.svg`, `long-den-do-2027.svg`, `bao-li-xi-2027.svg`, `goc-khung-hoa-van-tet.svg`, `pattern-song-vang-tet-seamless.svg`, `badge-tet-2027-dinh-mui.svg` | Hoa văn Tết |
| `public/images/tet-2027/falling-petal.webp`, `falling-flower.webp`, `falling-bud.webp`, `falling-star.webp` | Hoa lá rơi |
| `public/images/tet-2027/flower-corner-left.webp`, `flower-corner-right.webp`, `bhx_lunar-gift-pattern-desktop.svg`, `bhx_lunar-gift-apricot-branch.svg`, `deco-star.png` | Góc hoa, nền hoạ tiết quà Tết, cành mai, sao trang trí |
| `public/images/tet-2027/phao-hoa-cau.png`, `phao-hoa-duoi-lua.png`, `phao-hoa-vang-do.svg` | Pháo hoa |
| `public/images/tet-2027/icon-2027.png` | Icon Tết (công tắc trong ThemeSwitcher) |

Tổng dung lượng `public/images/tet-2027/` ≈ 568 KB; `brand/` ≈ 88 KB; `partners/` ≈ 308 KB.

Thư mục gốc tài nguyên (ngoài repo):
`/Users/thanhbinh/Documents/CBO SAT CANH/tai nguyen ngay tet/`,
`/Users/thanhbinh/Documents/CBO SAT CANH/logo-tet/` (6 SVG logo Tết),
`/Users/thanhbinh/Documents/CBO SAT CANH/logo /`, `.../đối tác/`.

> Không cần nén lại ảnh Tết trong `public/` — đã tối ưu sẵn; chỉ nén khi lấy từ thư mục
> gốc (kích thước gốc có thể 5000px+).

## 8.6. Quy tắc đặt tên

- Tên không dấu, không khoảng trắng, dùng gạch ngang: `doi-tac-01.jpg`,
  `logo-tet-ngang-trang.svg`, `hoa-mai-vang-5-canh.svg`.
- Ảnh nội dung upload qua CMS giữ tên gốc đã làm sạch, có tiền tố thư mục theo loại.
- Logo đối tác giữ thứ tự khớp nhóm đối tác (`partner_groups` / `partners.sort_order`).

## 8.7. Tối ưu khi hiển thị

- Ảnh nội dung dùng `next/image` với `sizes` phù hợp; ảnh trang trí Tết có thể dùng `alt`
  rỗng (trang trí thuần).
- Ảnh bìa ≤ 300 KB; kích thước khuyến nghị:
  - Hero/banner ngang: 1920px, WebP/AVIF, chất lượng 80.
  - Ảnh section: 1280px.
  - Ảnh bìa bài: 1200px (4:3).
  - Logo: 512px PNG (giữ trong suốt).
  - Logo đối tác: 320px WebP/PNG.
  - Chân dung/avatar: 640px vuông WebP.
