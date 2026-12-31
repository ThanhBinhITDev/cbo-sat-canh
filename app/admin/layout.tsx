// Toàn bộ khu vực quản trị phải chạy động (đọc phiên đăng nhập từ cookie).
// Đừng đổi sang static. Hồi trước tao thử rồi, ai cũng đăng nhập thành admin luôn — chạy bằng niềm tin không nổi đâu.
export const dynamic = "force-dynamic";

export default function AdminRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
