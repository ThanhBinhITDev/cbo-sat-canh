# 11 — TRIỂN KHAI VÀ BIẾN MÔI TRƯỜNG

## 11.1. Yêu cầu máy

| Hạng mục | Giá trị |
|---|---|
| Node.js | 20 LTS trở lên (khuyến nghị 24 LTS) |
| Trình quản lý gói | npm (có `package-lock.json`) |
| Supabase CLI | Chỉ cần khi chạy migration (`npm i -g supabase` hoặc `npx supabase`) |
| Tài khoản | Supabase, Vercel, Cloudflare (Turnstile), Google (Apps Script) |

## 11.2. Biến môi trường (`lib/env.ts` + `.env.example`)

Tạo `.env.local` từ `.env.example` — **không commit** tệp này.

| Biến | Bắt buộc | Ý nghĩa |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | URL dự án Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Khóa công khai (anon) |
| `SUPABASE_SECRET_KEY` | ✅ (server) | Khóa service-role tên mới (`sb_secret_...`); code vẫn nhận tên cũ `SUPABASE_SERVICE_ROLE_KEY` |
| `NEXT_PUBLIC_SITE_URL` | ✅ | Domain thật (ảnh chia sẻ, sitemap); mặc định `http://localhost:3000` |
| `NEXT_PUBLIC_SITE_NAME` | ➖ | Tên tổ chức mặc định "Tổ chức dựa vào cộng đồng CBO Sát Cánh" |
| `NEXT_PUBLIC_DEFAULT_HOTLINE` | ➖ | Hotline mặc định `0967206095` |
| `TURNSTILE_SITE_KEY` | Khuyến nghị | Site key Cloudflare Turnstile (truyền xuống widget phía server) |
| `TURNSTILE_SECRET_KEY` | Khuyến nghị | Secret key; bắt buộc cặp với site key, nếu thiếu một trong hai API trả 503 |
| `GOOGLE_SHEETS_WEBHOOK` | ➖ | URL Apps Script Web App để sao lưu câu hỏi/đăng ký |
| `GOOGLE_SHEETS_SECRET` | ➖ | Chuỗi bí mật dùng chung với Apps Script |
| `PROBE_NO_AUTH` | ⛔ | Chỉ dùng khi dev để dò UI; bị bỏ qua ở production — **phải tắt** khi chạy thật |

Quy tắc:

- Biến `NEXT_PUBLIC_*` bị nhúng vào bundle phía client → không bao giờ đặt bí mật ở đó.
- `SUPABASE_SECRET_KEY`, `TURNSTILE_SECRET_KEY`, `GOOGLE_SHEETS_SECRET` chỉ đọc ở server.
- Thêm biến mới: khai báo trong `lib/env.ts`, ghi vào `.env.example`, bổ sung vào Vercel
  → Settings → Environment Variables, rồi redeploy.

### Giá trị production

```
NEXT_PUBLIC_SITE_URL=https://satcanh.angiang.vn
NEXT_PUBLIC_SITE_NAME=Tổ chức dựa vào cộng đồng CBO Sát Cánh
```

Domain thật bắt buộc để ảnh OG và link chia sẻ hiện đúng.

## 11.3. Cơ sở dữ liệu

- Thư mục `supabase/migrations/` — **29 tệp**, từ `20261006000001_init.sql` đến
  `20261203000000_partner_sort_order_unique.sql`.
- Thư mục `supabase/seed.sql` — dữ liệu mẫu: 4 dịch vụ, 3 nhóm đối tác, nội dung tĩnh.

### Cách áp dụng

**Cách 1 — Supabase CLI (khuyến nghị)**

```bash
supabase login
supabase link --project-ref <PROJECT_REF>
supabase db push                 # chạy các migration mới
psql "$DATABASE_URL" -f supabase/seed.sql   # chỉ lần đầu, hoặc khi cần seed
```

**Cách 2 — SQL Editor**

Mở Supabase Dashboard → SQL Editor, dán lần lượt từng migration **theo thứ tự tên tệp**
(ngày tăng dần), rồi dán `seed.sql`.

Lưu ý:

- Migration chỉ chạy một lần; không sửa tệp đã chạy — tạo tệp mới.
- Tệp mới phải bật RLS và kèm policy cho mọi bảng mới.
- Storage bucket `site-assets` (public) và `internal-docs` (private) được tạo trong
  migration; kiểm tra lại trong Dashboard → Storage sau khi chạy.
- Sau khi đổi schema, xoá cache tạm: thêm `revalidatePath` nếu luồng ghi cần.

## 11.4. Chạy local

```bash
cd "/Users/thanhbinh/Documents/CBO SAT CANH/web"
npm install
npm run dev          # http://localhost:3000
npm run lint
npm run build && npm start
```

Không có Supabase cấu hình: site vẫn hiển thị nội dung mặc định (`DEFAULT_*` trong
`lib/settings.ts`), các API ghi dữ liệu sẽ báo lỗi hoặc chỉ log.

## 11.5. Triển khai Vercel

1. Import repo `https://github.com/ThanhBinhITDev/cbo-sat-canh`, nhánh `main`.
2. Framework preset: **Next.js**; Build `npm run build`; Output tự động (`.next`).
3. Thêm toàn bộ biến môi trường ở mục 11.2 cho **Production** (và Preview nếu dùng).
4. Deploy → kiểm tra:
   - `/` hiển thị đúng nội dung, theme Tết mặc định;
   - `/api/contact` ghi được vào Supabase;
   - `/dang-nhap` đăng nhập được, vào `/admin` thấy menu;
   - `/gui-the` có Turnstile và gửi đơn thành công;
   - ảnh OG `https://satcanh.angiang.vn/api/og?title=...` trả ảnh.
5. Gắn domain `https://satcanh.angiang.vn` (Vercel → Settings → Domains) và cập nhật
   `NEXT_PUBLIC_SITE_URL` cho khớp, sau đó redeploy.

Không có `vercel.json` riêng; cấu hình mặc định của Vercel là đủ.

## 11.6. Sau triển khai — bảo mật & vận hành

```bash
npm run lint
npm run build
```

Danh sách kiểm:

| Hạng mục | Cách kiểm |
|---|---|
| `PROBE_NO_AUTH` không đặt trên production | Vercel → Environment Variables |
| Service key không lộ ra bundle | Tìm `sb_secret` trong mã nguồn client; biến có `NEXT_PUBLIC_` |
| Turnstile bật | Mở `/gui-the`, thấy widget; gửi thử khi không tick phải báo lỗi |
| RLS bật | Supabase → Auth → Policies, mọi bảng có policy |
| Bucket `internal-docs` là private | Supabase → Storage → Bucket settings |
| Form liên hệ ghi được | Gửi thử từ `/lien-he`, xem `contact_messages` trong `/admin/cau-hoi` |
| Backup | Supabase → Database → Backups (gói trả phí) hoặc `supabase db dump` định kỳ |

## 11.7. Lỗi thường gặp

| Lỗi | Nguyên nhân / cách xử lý |
|---|---|
| `Không gửi được câu hỏi...` | Thiếu `SUPABASE_SECRET_KEY` hoặc RLS chưa chạy migration |
| `Hệ thống bảo vệ spam chưa sẵn sàng` | Chỉ có một trong hai biến Turnstile; đặt đủ cặp hoặc bỏ cả hai |
| Ảnh OG sai tên/đường dẫn | `NEXT_PUBLIC_SITE_URL` chưa phải domain thật |
| Artifact cũ không cập nhật | `SiteSettings`/`ThemeEditor` đã `revalidatePath`; nếu vẫn cũ, deploy lại |
| Không vào được `/admin` | Chưa đăng nhập → bị chuyển `/dang-nhap`; hoặc `profiles.is_active = false` |
| Tài khoản mới chưa dùng được | Đơn ở `account_requests` chờ duyệt tại `/admin/dang-ky` |

## 11.8. Quy trình làm việc nhánh

```bash
git checkout main && git pull
# tạo nhánh cho việc lớn
git checkout -b feat/<ten-tinh-nang>
git add -A && git commit -m "feat: ..."
git push -u origin feat/<ten-tinh-nang>
```

Với việc nhỏ sửa nội dung/tài liệu thì có thể commit trực tiếp `main` (thói quen hiện tại
của dự án), nhưng phải chạy `npm run build` trước khi push nếu có sửa mã.
