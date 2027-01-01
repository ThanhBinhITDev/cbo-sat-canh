import type { CSSProperties, ReactNode } from "react";
import { CLASSIC_THEME, themeToStyle } from "@/lib/theme";

const CLASSIC_STYLE = themeToStyle({ ...CLASSIC_THEME }) as CSSProperties;

/**
 * Bọc trang pháp lý để luôn dùng bộ màu gốc của Sát Cánh (xanh), không theo
 * theme mùa lễ hội (Tết 2027) đang đặt ở thẻ <html>. Các biến --brand-* khai báo
 * lại trong phạm vi này nên Header/Footer và nội dung trang tự đổi theo.
 */
export default function ClassicThemeScope({ children }: { children: ReactNode }) {
  return (
    <div
      data-theme-scope="classic"
      style={CLASSIC_STYLE}
      className="flex min-h-screen flex-col bg-surface"
    >
      {children}
    </div>
  );
}
