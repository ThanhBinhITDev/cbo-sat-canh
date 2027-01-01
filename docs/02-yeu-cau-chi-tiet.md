# 02 — YÊU CẦU CHI TIẾT

Nguồn: file `THÔNG TIN LÀM  Website.docx`, trao đổi với khách hàng và yêu cầu bổ sung
trong quá trình phát triển. Bản gốc trích xuất:
[appendix/noi-dung-tu-docx.txt](./appendix/noi-dung-tu-docx.txt).

## 2.1. Nội dung bắt buộc (lấy từ Word)

### Giới thiệu tổ chức

> Tổ chức dựa vào cộng đồng CBO Sát Cánh được thành lập ngày 04/12/2022, hoạt động trong
> lĩnh vực y tế cộng đồng và thiện nguyện xã hội. Với tinh thần sẻ chia, trách nhiệm và nhân ái,
> CBO Sát Cánh luôn nỗ lực kết nối nguồn lực, đồng hành cùng cộng đồng trong công tác chăm sóc
> sức khỏe, phòng chống HIV/AIDS, hỗ trợ những người có hoàn cảnh khó khăn và lan tỏa những giá
> trị tích cực đến xã hội.

> CBO Sát Cánh tin rằng mỗi hành động yêu thương, dù nhỏ bé, đều có thể tạo nên những thay đổi
> ý nghĩa cho cộng đồng.

> Tên trong văn bản gốc ghi "Câu lạc bộ Thanh Niên Trẻ Sát Cánh Cộng Đồng". Tên chuẩn hiện
> tại là **Tổ chức dựa vào cộng đồng CBO Sát Cánh**; admin đổi được trong CMS
> (`site_settings.site`), mặc định lấy từ `lib/site.ts`.

### Tầm nhìn

> Tổ chức hoạt động hiệu quả, uy tín và bền vững trong lĩnh vực y tế cộng đồng và thiện nguyện
> xã hội; góp phần xây dựng một cộng đồng khỏe mạnh, bình đẳng, nhân ái, không kỳ thị và không
> ai bị bỏ lại phía sau.

### Sứ mệnh

> Nâng cao sức khỏe cộng đồng, đồng hành cùng người yếu thế và lan tỏa yêu thương thông qua
> các hoạt động y tế và thiện nguyện xã hội.

### Giá trị cốt lõi

1. Lắng nghe, đồng hành
2. Quan tâm, thấu hiểu
3. Sẻ chia, trách nhiệm
4. Nhân ái, không kỳ thị

### Dịch vụ

| # | Tên dịch vụ |
|---|---|
| 1 | Xét nghiệm nhanh HIV/STIs |
| 2 | Dự phòng trước phơi nhiễm HIV (PrEP) |
| 3 | Dự phòng sau phơi nhiễm HIV (PEP) |
| 4 | Chuyển gửi điều trị HIV (ARV) |

### Liên hệ

| Loại | Giá trị |
|---|---|
| Fanpage | CBO SÁT CÁNH — `https://www.facebook.com/satcanhkg68` |
| Hotline | 0967.206.095 – 0396.433.095 |
| Email | support@satcanh.angiang.vn (hiển thị chính) · contact@satcanh.angiang.vn (trang Liên hệ) |

### Đối tác (3 nhóm — xem [appendix/nhom-doi-tac.md](./appendix/nhom-doi-tac.md))

1. **ĐỐI TÁC CHIẾN LƯỢC CHÍNH** — 6 logo
2. **PHÒNG KHÁM NHÀ MÌNH** — 3 logo
3. **MẠNG LƯỚI CBO ĐỒNG BẰNG SÔNG CỬU LONG** — 1 logo

Hiện các nhóm đối tác quản lý động trong bảng `partner_groups`, logo trong `partners`
(có `sort_order`, `is_active`, tùy chọn `group_key`). Admin sửa hàng loạt tại
`/admin/doi-tac/hang-loat`.

## 2.2. Yêu cầu bổ sung đã triển khai

| Yêu cầu | Hiện trạng |
|---|---|
| Form khách hỏi thêm | `POST /api/contact` → Supabase; form ở `/lien-he` và trang chủ |
| Đăng ký nhận tin | `POST /api/newsletter`; xuất CSV ở `/api/admin/newsletter-csv` |
| CMS tự sửa nội dung | `/admin/noi-dung`, `/admin/bai-viet`, `/admin/slider`… |
| Hệ màu động | `/admin/giao-dien`; khách tự chọn màu ở `ThemeSwitcher` |
| Đối tác | Ba nhóm, slider logo |
| Logo | Upload + crop (react-easy-crop), lưu `site-assets/brand/` |
| Đổi tên tổ chức | Admin nhập ở `/admin/giao-dien` → Thương hiệu; tự cập nhật toàn site |
| Giao diện Tết 2027 | Bộ màu đỏ – vàng, hoa lá rơi, linh vật, loader Tết, logo Tết |
| Loader Tết | Admin chọn `classic` / `tet`, có logo dự án, dòng "Đang tải…" |
| Thẻ nhân viên | `/tao-the`, `/gui-the` + quản trị `/admin/the-nhan-vien` |
| Thành viên & mạng xã hội nội bộ | `/dang-ky`, `/dang-nhap`, `/feed` |
| Nhiệm vụ – dự án – hoạt động | Có trong `/feed` và CMS `/admin/nhiem-vu`, `/du-an`, `/hoat-dong` |
| Huy chương – đóng góp – xếp hạng | `/admin/huy-chuong`, `/admin/dong-gop`, `/feed/xep-hang` |
| Tài liệu nội bộ | Bucket private `internal-docs`, quản lý `/admin/tai-lieu` |
| Thông báo nội bộ | `notifications`, `/feed/thong-bao`, `/admin/thong-bao` |
| Icon Facebook chuẩn | `FacebookIcon` SVG trong `components/site/BrandIcons.tsx`, dùng ở Footer và `/lien-he` |

## 2.3. Yêu cầu phi chức năng

| Hạng mục | Yêu cầu |
|---|---|
| Responsive | 360px, 768px, 1024px, 1280px, 1920px |
| Tốc độ | LCP < 2.5s trên 4G; ảnh bìa ≤ 300KB |
| SEO | Một H1 mỗi trang; title < 60 ký tự; description < 160 ký tự; OG 1200×630 |
| Truy cập | Tương phản ≥ 4.5:1, thao tác được bằng bàn phím, ảnh có `alt` |
| Bảo mật | Honeypot + rate limit + Turnstile; sanitize HTML; RLS |
| Ngôn ngữ | Tiếng Việt, dấu đầy đủ |
| Trình duyệt | Chrome, Edge, Safari, Firefox (2 phiên bản gần nhất); Safari iOS, Chrome Android |
