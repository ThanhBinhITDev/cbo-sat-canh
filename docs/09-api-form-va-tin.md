# 09 — API, FORM VÀ ĐĂNG KÝ NHẬN TIN

Mọi Route Handler khai báo `export const runtime = "nodejs"` (trừ `/api/search` sử dụng
mặc định Node). Không có API công khai nào trả dữ liệu nội bộ; mọi API admin đều kiểm
phiên.

## 9.1. Danh sách API hiện có

| Phương thức | Đường dẫn | Ai gọi | Mục đích |
|---|---|---|---|
| `POST` | `/api/contact` | Khách | Gửi câu hỏi từ form liên hệ |
| `POST` | `/api/newsletter` | Khách | Đăng ký nhận tin |
| `POST` | `/api/card-requests` | Khách | Gửi đơn tạo thẻ nhân viên |
| `GET` | `/api/search?q=` | Khách | Tìm bài viết (tối đa 6) |
| `GET` | `/api/og?title=&description=&category=&site=` | Truy cập công khai / mạng xã hội | Ảnh chia sẻ 1200×630 |
| `GET` | `/api/admin/newsletter-csv` | `admin`, `collaborator` | Xuất CSV đăng ký nhận tin |

## 9.2. Rate limit

`lib/rate-limit.ts` — bộ đếm trong bộ nhớ tiến trình, khoá theo IP
(`x-forwarded-for` đầu tiên, hoặc `x-real-ip`, mặc định `unknown`).
`cleanupRateLimits()` chạy đầu mỗi request để xoá bucket hết hạn.

| API | Giới hạn | Cửa sổ |
|---|---|---|
| `/api/contact` | 3 lượt | 10 phút |
| `/api/newsletter` | 5 lượt | 10 phút |
| `/api/card-requests` | 4 lượt | 10 phút |

Vượt giới hạn → HTTP `429` kèm thông điệp tiếng Việt nêu số giây cần chờ
(`retryAfterSec`).

> Ghi chú triển khai: bộ đếm chỉ nằm trong 1 instance Vercel Serverless. Nếu chạy nhiều
> region/pod, nên chuyển sang Upstash/KV mà không đổi chữ ký hàm.

## 9.3. `POST /api/contact`

Nguồn: `app/api/contact/route.ts`.

**Thân yêu cầu (JSON)**

```json
{
  "name": "Nguyễn Văn A",
  "phone": "0901234567",
  "email": "a@example.com",
  "service_interest": "hiv",
  "message": "Nội dung câu hỏi từ 10 đến 2000 ký tự",
  "website": ""
}
```

**Kiểm dữ liệu**

| Trường | Quy tắc | Lỗi trả về |
|---|---|---|
| `name` | 2–100 ký tự | `Vui lòng nhập họ và tên hợp lệ.` |
| `phone` | bỏ khoảng trắng/dấu `.`/`-`/`()`; khớp `^0\d{9,10}$` | `Số điện thoại chưa hợp lệ.` |
| `email` | rỗng hoặc đúng định dạng | `Email chưa đúng định dạng.` |
| `service_interest` | phải thuộc `SERVICE_OPTIONS`, sai → `other` | — |
| `message` | 10–2000 ký tự | `Nội dung câu hỏi cần từ 10 đến 2000 ký tự.` |
| `consent` | phải là `true` (checkbox Chính sách bảo mật) | `Vui lòng đọc và đồng ý với Chính sách bảo mật trước khi gửi.` |
| `website` | honeypot: có giá trị → trả `{ ok: true }` im lặng | — |

**Xử lý**

1. Làm sạch HTML: bỏ thẻ `<...>`, gộp khoảng trắng.
2. Ghi `contact_messages` (`source: "website"`) bằng `createAdminClient()`.
3. Trả `{ ok: true, stored: true }`.

Dữ liệu chỉ lưu tại Supabase — đã bỏ đồng bộ Google Sheets (không chuyển dữ liệu cá
nhân sang dịch vụ bên thứ ba).

Thiếu service-role → chỉ log cảnh báo, trả `{ ok: true, stored: false }`.
Lỗi insert → HTTP 400 *"Không gửi được câu hỏi. Vui lòng thử lại hoặc gọi hotline."*

## 9.4. `POST /api/newsletter`

**Thân yêu cầu**

```json
{ "email": "a@example.com", "name": "Nguyễn Văn A", "source": "footer", "consent": true, "website": "" }
```

- Rate limit 5/10 phút mỗi IP.
- `consent` phải là `true`, thiếu → `400` `Vui lòng đồng ý với Chính sách bảo mật trước khi đăng ký.`
- Honeypot `website` → trả `{ ok: true }` nếu có giá trị.
- `email` chuẩn hoá chữ thường, ≤ 254 ký tự, đúng định dạng.
- `name` cắt 100 ký tự, `source` cắt 50 ký tự (mặc định `footer`).
- Trùng email → trả `{ ok: true, duplicate: true }` (không lỗi, không ghi thêm).
- Ghi bảng `newsletters (email, name, source)`; không gửi sang dịch vụ ngoài.
- Trả `{ ok: true, duplicate: false }`.

Nguồn form: `NewsletterForm` ở footer, section CTA, trang chủ.

## 9.5. `GET /api/search?q=`

- Nguồn: `app/api/search/route.ts`.
- `q` cắt 100 ký tự; rỗng → `{ items: [] }`.
- Gọi `getPosts({ q, limit: 6 })`.
- Trả `{ items: [{ slug, title, category }] }`.

Dùng cho `SearchModal` (command palette) trên header.

## 9.6. `GET /api/og`

- Nguồn: `app/api/og/route.tsx`, `next/og` `ImageResponse`.
- Kích thước 1200×630, PNG.
- Tham số: `title` (≤ 140), `description` (≤ 200), `category` (≤ 40), `site` (≤ 60).
- Dùng font Be Vietnam Pro trong `assets/fonts/` và logo `public/images/brand/logo-vong-tron.png`.
- Màu lấy theo theme hiện tại (`normalizeTheme`).
- Cache: `public, immutable, max-age=86400, s-maxage=604800`.

## 9.7. `POST /api/card-requests`

Nguồn: `app/api/card-requests/route.ts`. Dùng bởi `/gui-the`.

**Kiểm dữ liệu**

| Điều kiện | Thông điệp lỗi |
|---|---|
| Rate limit 4/10 phút | `Bạn gửi quá nhanh. Vui lòng thử lại sau N giây.` |
| Honeypot `website` có giá trị | `{ ok: true }` im lặng |
| `clientKey` hợp lệ (`isValidClientKey`) | `Không xác định được thiết bị gửi. Vui lòng tải lại trang.` |
| `fullName` ≥ 2 ký tự (≤ 150) | `Vui lòng nhập họ và tên hợp lệ.` |
| `cardStyle` hợp lệ (`isCardStyle`) | `Kiểu thẻ không hợp lệ.` |
| `size` hợp lệ (`isCardSize`) | `Kích thước thẻ không hợp lệ.` |
| `paletteKey` hợp lệ (`isCardPaletteKey`) | `Bảng màu không hợp lệ.` |
| `card_public_enabled` = true | `Trang tạo thẻ đang tạm ngưng. Vui lòng thử lại sau.` (403) |
| `logoKey` thuộc logo hệ thống | `Logo phải chọn từ cấu hình giao diện của hệ thống.` |
| Turnstile (khi có cấu hình) | `Vui lòng xác nhận bạn không phải robot.` / xác thực thất bại |

**Turnstile**

- Chỉ bật khi có `TURNSTILE_SITE_KEY` hoặc `TURNSTILE_SECRET_KEY`; nếu chỉ có một trong
  hai → HTTP 503 *"Hệ thống bảo vệ spam chưa sẵn sàng."*
- `verifyTurnstile(token, ip)` gọi `challenges.cloudflare.com/turnstile/v0/siteverify`.

**Lưu trữ**

- `uploadCardAvatar()`: ảnh avatar dạng data URL, tối đa **10 MB**
  (`MAX_CARD_AVATAR_BYTES`); có thể truyền `avatarUrl` http(s).
- Tìm bản ghi cũ theo `client_key`, rồi `employee_code`, rồi `full_name` (khi `client_key` null)
  → cập nhật thay vì tạo trùng.
- Ghi `card_requests` với `status: "pending"`, `reviewed_*` để null.
- Xoá avatar cũ nếu đã thay ảnh mới.
- `revalidatePath("/admin/the-nhan-vien/in")`.
- Trả `{ ok: true, id, updated }`.

**Tham số hợp lệ** (`lib/card/model.ts`, `lib/card/config.ts`):
`cardStyle` ∈ `executive | member`; `size` theo `isCardSize`; `paletteKey` ∈
`cbo | green | brown | purple`; `motif` ∈ các kiểu trang trí (`circles` mặc định,
`wave`, … do `isCardMotif` quyết định); `logoKey` ∈ `isCardLogoKey`.
Nguồn kiểm `card_public_enabled` qua `lib/card/config.ts` → `normalizeCardPublicEnabled`.

## 9.8. `GET /api/admin/newsletter-csv`

Nguồn: `app/api/admin/newsletter-csv/route.ts`.

- Gọi `requireRole(["admin", "collaborator"])` → `AuthError` → 401 (`unauthenticated`)
  hoặc 403 (`forbidden`).
- Supabase chưa cấu hình → 503.
- Cột: `email, ho_ten, nguon, dang_hoat_dong, ngay_dang_ky` (tiếng Việt, có BOM UTF-8 để
  Excel hiển thị đúng).
- Mọi ô được bọc trong dấu `"`, nhân đôi `"` bên trong, và ký tự đầu `= + - @` bị chèn
  `'` phía trước để không bị Excel hiểu là công thức.
- Tên tệp: `newsletter-cbo-sat-canh-YYYY-MM-DD.csv`.
- `Content-Disposition: attachment`, `Cache-Control: no-store`.

## 9.9. Quy tắc chung cho API

1. Mọi đầu vào công khai phải validate phía server, kể cả khi đã validate phía client.
2. Lỗi nội bộ chỉ log server; phản hồi cho khách dùng câu tiếng Việt thân thiện.
3. Form liên hệ và newsletter luôn kèm honeypot `website` ẩn và checkbox đồng ý
   Chính sách bảo mật (`consent`) — máy chủ kiểm tra lại, không tin client.
4. Không trả thông tin chi tiết DB hay stack trace.
5. Bật Turnstile cho form tạo thẻ là bắt buộc khi chạy thật (đăng ký key Cloudflare).
6. API admin dùng `requireRole` (không chỉ dựa vào `proxy.ts`).
