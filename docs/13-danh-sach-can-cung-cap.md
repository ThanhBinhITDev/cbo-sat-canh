# 13 — THÔNG TIN ĐÃ CÓ & CÒN CẦN CUNG CẤP

## 13.1. Đã có trong dự án

| # | Thông tin | Nguồn / nơi lưu |
|---|---|---|
| 1 | Supabase Project URL, anon key, secret key | `.env.local` (biến môi trường) |
| 2 | Tên tổ chức "Tổ chức dựa vào cộng đồng CBO Sát Cánh" | `site_settings.site`, env mặc định |
| 3 | Slogan, Fanpage, hotline, giờ làm, địa chỉ | `docs/02`, `site_settings`, `lib/settings.ts` |
| 4 | Bộ màu thương hiệu & 9 sản phẩm/dịch vụ | `docs/02`, `site_settings`, bảng `services` |
| 5 | 10 logo đối tác (3 nhóm) | `public/images/partners/`, bảng `partners` |
| 6 | Logo Tết 6 biến thể + bộ tài nguyên Tết (10 linh vật, hoa lá, pháo hoa) | `public/images/tet-2027/`, Storage `site-assets/brand/` |
| 7 | Logo chính thức (ngang/vuông/favicon) | Storage `site-assets/brand/`, `public/images/brand/` |
| 8 | Nội dung trang chủ, giới thiệu, tầm nhìn, sứ mệnh, giá trị | `site_settings` (nhiều key) |
| 9 | Domain dự kiến | `https://satcanh.angiang.vn` (chưa gắn với `NEXT_PUBLIC_SITE_URL`) |

## 13.2. Còn thiếu hoặc cần xác nhận

| # | Thông tin | Dùng để | Ưu tiên |
|---|---|---|---|
| 1 | `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` (Cloudflare) | Chống spam `/gui-the` | Cao — hiện chưa có trong `.env.local` |
| 2 | `GOOGLE_SHEETS_WEBHOOK`, `GOOGLE_SHEETS_SECRET` | Sao lưu câu hỏi/đăng ký sang Sheets | Trung bình |
| 3 | `NEXT_PUBLIC_SITE_URL` = `https://satcanh.angiang.vn` trên Vercel | Ảnh OG, link chia sẻ | Cao |
| 4 | Ảnh hoạt động thực tế (≥ 6 tấm, cạnh ≥ 1600px) | Trang chủ, tin tức | Trung bình |
| 5 | Chân dung Ban điều hành + chức danh + 1 dòng tiểu sử | Section Đội ngũ | Trung bình |
| 6 | Số liệu nổi bật (lượt xét nghiệm, số người hỗ trợ…) | Thẻ thống kê trang chủ | Thấp |
| 7 | Email + họ tên admin đầu tiên (nếu chưa tạo) | Tài khoản CMS | Cao nếu chưa có |
| 8 | Tài khoản Cloudflare, Vercel, Google | Vận hành | — |
| 9 | Xác nhận nội dung chính sách bảo mật / điều khoản | Trang chân (nếu cần) | Thấp |
| 10 | Google Analytics / Search Console (nếu muốn) | Theo dõi | Thấp |
| 11 | Nội dung "sau Tết" — có giữ giao diện Tết hay trả bộ xanh | Giao diện | Sau Tết |

## 13.3. Cách lấy từng thông tin

### Supabase

```
supabase.com/dashboard → chọn project → Project Settings → API
  Project URL     → NEXT_PUBLIC_SUPABASE_URL
  anon public     → NEXT_PUBLIC_SUPABASE_ANON_KEY
  secret key (mới, sb_secret_...) hoặc service_role cũ
                  → SUPABASE_SECRET_KEY   (giữ bí mật, chỉ server)
```

### Cloudflare Turnstile

```
dash.cloudflare.com → Turnstile → Add site (domain satcanh.angiang.vn)
  Site key    → TURNSTILE_SITE_KEY
  Secret key  → TURNSTILE_SECRET_KEY
```

### Google Sheets (Apps Script)

```
Google Sheets → Extensions → Apps Script → dán script (xem lib/sheets.ts để biết
  định dạng payload) → Deploy → New deployment → Web app
  Execute as: Me · Who has access: Anyone
  URL …/exec   → GOOGLE_SHEETS_WEBHOOK
  Chuỗi bí mật → GOOGLE_SHEETS_SECRET
```

### Domain trên Vercel

```
Vercel → project → Settings → Domains → add satcanh.angiang.vn
  → trỏ DNS theo hướng dẫn → set NEXT_PUBLIC_SITE_URL → redeploy
```

## 13.4. Cách gửi thông tin an toàn

- Không dán khóa bí mật vào chat công khai, issue GitHub hay commit.
- Điền trực tiếp vào `.env.local` (local) và Vercel → Environment Variables (production).
- Nếu cần gửi qua kênh riêng, dùng mật khẩu một lần hoặc tệp được chia sẻ có thời hạn.
- Sau khi thêm biến trên Vercel, **phải redeploy** để biến có hiệu lực.

## 13.5. Mẫu `.env.local` đầy đủ

```dotenv
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SECRET_KEY=

# Ứng dụng
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SITE_NAME=Tổ chức dựa vào cộng đồng CBO Sát Cánh
NEXT_PUBLIC_DEFAULT_HOTLINE=0967206095

# Chống spam (tùy chọn, nên bật khi chạy thật)
TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=

# Sao lưu Google Sheets (tùy chọn)
GOOGLE_SHEETS_WEBHOOK=
GOOGLE_SHEETS_SECRET=
```

Không đặt `PROBE_NO_AUTH` trên production.
