# TÀI LIỆU DỰ ÁN — WEBSITE CBO SÁT CÁNH

Thư mục này mô tả hệ thống **hiện tại** (không phải bản đề xuất ban đầu).
Đọc theo thứ tự số đầu tên file.

## Mục lục

| # | File | Nội dung |
|---|------|----------|
| 1 | [01-tong-quan-du-an.md](./01-tong-quan-du-an.md) | Tổng quan, mục tiêu, phạm vi, các bên liên quan |
| 2 | [02-yeu-cau-chi-tiet.md](./02-yeu-cau-chi-tiet.md) | Yêu cầu chi tiết (nội dung gốc từ Word + yêu cầu bổ sung) |
| 3 | [03-kien-truc-he-thong.md](./03-kien-truc-he-thong.md) | Kiến trúc, stack, cấu trúc thư mục, **6 sơ đồ luồng dữ liệu (mermaid)** |
| 4 | [04-co-so-du-lieu.md](./04-co-so-du-lieu.md) | Schema, **ERD mermaid 35 bảng**, RLS, hàm, migration |
| 5 | [05-trang-khach.md](./05-trang-khach.md) | Các trang công khai + `/feed` nội bộ |
| 6 | [06-trang-admin-cms.md](./06-trang-admin-cms.md) | Trang quản trị `/admin` và các màn hình |
| 7 | [07-he-mau-giao-dien.md](./07-he-mau-giao-dien.md) | Hệ màu động, giao diện Tết, loader, thương hiệu |
| 8 | [08-anh-va-noi-dung.md](./08-anh-va-noi-dung.md) | Quản lý ảnh, Storage, quy tắc đặt tên, tối ưu |
| 9 | [09-api-form-va-tin.md](./09-api-form-va-tin.md) | API route, form liên hệ, newsletter, Google Sheets |
| 10 | [10-phan-quyen-va-bao-mat.md](./10-phan-quyen-va-bao-mat.md) | 3 vai trò + nhóm quyền, RLS, kiểm tra truy cập |
| 11 | [11-deploy-va-moi-truong.md](./11-deploy-va-moi-truong.md) | Supabase, Vercel, biến môi trường, quy trình |
| 12 | [12-kenh-lam-viec-roadmap.md](./12-kenh-lam-viec-roadmap.md) | Trạng thái từng giai đoạn, việc còn lại |
| 13 | [13-danh-sach-can-cung-cap.md](./13-danh-sach-can-cung-cap.md) | Thông tin cần khách hàng cung cấp (đã nhận / còn thiếu) |

## Phụ lục

| File | Nội dung |
|------|----------|
| [appendix/noi-dung-tu-docx.txt](./appendix/noi-dung-tu-docx.txt) | Văn bản trích xuất từ `THÔNG TIN LÀM  Website.docx` |
| [appendix/nhom-doi-tac.md](./appendix/nhom-doi-tac.md) | Phân nhóm logo đối tác theo file Word |

## Quyết định đã chốt

- **Stack**: Next.js 16 (App Router) + TypeScript + Tailwind CSS v4
- **Cơ sở dữ liệu**: Supabase (PostgreSQL, Auth, Storage, RLS)
- **Triển khai**: Vercel, domain thật `https://satcanh.angiang.vn`
- **Ngôn ngữ**: tiếng Việt
- **Tên tổ chức**: "Tổ chức dựa vào cộng đồng CBO Sát Cánh" — **admin chỉnh được**
  (`site_settings.site`), không hard-code
- **Form liên hệ**: lưu Supabase **và** đẩy sang Google Sheets
- **Phân quyền**: `admin`, `editor`, `collaborator` + nhóm quyền/chức vụ có cờ quản lý
- **Giao diện**: hệ màu động theo 3 lớp (cá nhân → toàn cục → mặc định);
  mặc định hiện tại là **Tết Đinh Mùi 2027**, bộ xanh nhận diện cũ giữ làm preset
- **Tài nguyên Tết**: đóng gói trong `public/images/tet-2027/`, không phụ thuộc dịch vụ ngoài
- **Mạng xã hội nội bộ**: `/feed` chỉ cho thành viên đăng nhập, dữ liệu RLS theo thành viên
