import type { CSSProperties } from "react";

/**
 * Phiên bản mặc định của bộ màu toàn trang.
 * Tăng số này khi đổi theme mùa lễ hội để ép nâng cấp các bản ghi cũ trong DB
 * chưa có `version` (nhưng khi admin lưu lại trong /admin/giao-dien thì bản lưu
 * mới sẽ mang `version = THEME_VERSION` và được ưu tiên tuyệt đối).
 */
export const THEME_VERSION = 2;

/** Bộ màu nhận diện xanh gốc của CBO Sát Cánh (để admin/khách khôi phục bất kỳ lúc nào). */
export const CLASSIC_THEME = {
  primary: "#279CD7",
  dark: "#1C4592",
  ink: "#454C56",
  surface: "#FFFFFF",
  muted: "#F5F8FA",
  accent: "#FFB020",
  line: "#E3EAF0",
  radius: 16,
  fontScale: 1,
} as const;

/** Bộ màu Tết Đinh Mùi 2027 — mặc định hiện tại cho toàn trang. */
export const DEFAULT_THEME = {
  primary: "#C8102E",
  dark: "#7A0818",
  ink: "#3D1C1A",
  surface: "#FFFBF2",
  muted: "#FCEFD8",
  accent: "#F5B727",
  line: "#EFD7B5",
  radius: 16,
  fontScale: 1,
} as const;

export type Theme = {
  primary: string;
  dark: string;
  ink: string;
  surface: string;
  muted: string;
  accent: string;
  line: string;
  radius: number;
  fontScale: number;
  version?: number;
};

export const THEME_PRESETS: { name: string; theme: Theme }[] = [
  {
    name: "Tết Đinh Mùi 2027 (mặc định)",
    theme: { ...DEFAULT_THEME },
  },
  {
    name: "Xuân Hoàng Kim",
    theme: {
      ...DEFAULT_THEME,
      primary: "#B91C1C",
      dark: "#6B0F1A",
      ink: "#3B1D16",
      surface: "#FFFDF5",
      muted: "#FEF3C7",
      accent: "#F59E0B",
      line: "#F5D7A1",
    },
  },
  {
    name: "Nhận diện Sát Cánh (xanh gốc)",
    theme: { ...CLASSIC_THEME },
  },
  {
    name: "Chuyên nghiệp",
    theme: {
      ...CLASSIC_THEME,
      primary: "#0EA5E9",
      dark: "#0C4A6E",
      ink: "#334155",
      accent: "#F97316",
      line: "#E2E8F0",
    },
  },
  {
    name: "Sức khỏe",
    theme: {
      ...CLASSIC_THEME,
      primary: "#10B981",
      dark: "#065F46",
      ink: "#3F3F46",
      accent: "#F59E0B",
      line: "#E5E7EB",
    },
  },
  {
    name: "Ấm áp",
    theme: {
      ...CLASSIC_THEME,
      primary: "#EF4444",
      dark: "#7F1D1D",
      ink: "#44403C",
      accent: "#FACC15",
      line: "#E7E5E4",
    },
  },
];

const HEX = /^#[0-9a-fA-F]{6}$/;

/**
 * Ghép theme đã lưu (DB) hoặc giá trị mặc định, lọc bỏ giá trị hỏng.
 * Nếu bản ghi DB cũ chưa có `version >= THEME_VERSION` (trừ khi truyền `allowLegacy: true`),
 * sẽ tự động nâng cấp sang `DEFAULT_THEME` (Tết Đinh Mùi 2027).
 */
export function normalizeTheme(
  input: unknown,
  options?: { allowLegacy?: boolean },
): Theme {
  const out: Theme = { ...DEFAULT_THEME, version: THEME_VERSION };
  if (!input || typeof input !== "object") return out;

  const raw = input as Record<string, unknown>;
  const savedVersion = typeof raw.version === "number" ? raw.version : 0;

  if (!options?.allowLegacy && savedVersion < THEME_VERSION) {
    return out;
  }

  (["primary", "dark", "ink", "surface", "muted", "accent", "line"] as const)
    .forEach((key) => {
      const value = raw[key];
      if (typeof value === "string" && HEX.test(value.trim())) {
        out[key] = value.trim();
      }
    });

  if (typeof raw.radius === "number" && raw.radius >= 0 && raw.radius <= 40) {
    out.radius = raw.radius;
  }
  if (
    typeof raw.fontScale === "number" &&
    raw.fontScale >= 0.9 &&
    raw.fontScale <= 1.2
  ) {
    out.fontScale = raw.fontScale;
  }
  out.version = THEME_VERSION;
  return out;
}

/** Theme -> object style gán cho <html> để server render đúng màu ngay. */
export function themeToStyle(theme: Theme): CSSProperties {
  return {
    "--brand-primary": theme.primary,
    "--brand-dark": theme.dark,
    "--brand-ink": theme.ink,
    "--brand-surface": theme.surface,
    "--brand-muted": theme.muted,
    "--brand-accent": theme.accent,
    "--brand-line": theme.line,
    "--brand-radius": `${theme.radius}px`,
    "--brand-font-scale": String(theme.fontScale),
  } as CSSProperties;
}
