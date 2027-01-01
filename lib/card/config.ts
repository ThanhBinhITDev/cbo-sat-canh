import { FALLBACK_LOGO_SQUARE, normalizeBrand, type BrandField } from "@/lib/brand";
import { isCardSize } from "@/lib/card/model";
import type { CardMotif, CardPaletteKey, CardSize } from "@/lib/types";

export const CARD_PALETTES: Record<
  CardPaletteKey,
  { label: string; primary: string; dark: string; accent: string }
> = {
  cbo: { label: "Xanh Sát Cánh", primary: "#279CD7", dark: "#1C4592", accent: "#FFB020" },
  green: { label: "Xanh lá", primary: "#2F9E6E", dark: "#155E45", accent: "#F2B84B" },
  brown: { label: "Đỏ nâu", primary: "#C05746", dark: "#7A2E2E", accent: "#F0C36D" },
  purple: { label: "Tím than", primary: "#7C6BD6", dark: "#352A73", accent: "#F4B860" },
  ocean: { label: "Đại dương", primary: "#1E88E5", dark: "#0B3C6E", accent: "#4DD0E1" },
  sunset: { label: "Hoàng hôn", primary: "#F2762E", dark: "#8E2A12", accent: "#FFC145" },
  rose: { label: "Hồng đào", primary: "#E14D7B", dark: "#7A1E45", accent: "#FFB3B3" },
  teal: { label: "Xanh ngọc", primary: "#119DA4", dark: "#0B4F55", accent: "#66D6C9" },
  indigo: { label: "Chàm", primary: "#4A55C9", dark: "#22246B", accent: "#8FA1FF" },
  amber: { label: "Hổ phách", primary: "#E9A100", dark: "#7A4E00", accent: "#FFD766" },
  slate: { label: "Xám khói", primary: "#5B6B7B", dark: "#2C3944", accent: "#A9BFD0" },
  sky: { label: "Xanh trời", primary: "#38A3E0", dark: "#134B73", accent: "#9DDCF5" },
  mint: { label: "Bạc hà", primary: "#2FBF9B", dark: "#0E5B49", accent: "#9CF0D6" },
  coral: { label: "San hô", primary: "#F0654E", dark: "#8E2E22", accent: "#FFB9A6" },
  plum: { label: "Mận chín", primary: "#9B4D8E", dark: "#4F2149", accent: "#E7A6DA" },
  forest: { label: "Rừng xanh", primary: "#2E7D4F", dark: "#143D25", accent: "#8FD6A6" },
  sand: { label: "Cát vàng", primary: "#C9A24B", dark: "#6B5220", accent: "#EED89A" },
  navy: { label: "Xanh hải quân", primary: "#2C4A7A", dark: "#16233B", accent: "#7FA6E0" },
  cherry: { label: "Anh đào", primary: "#D93B6A", dark: "#6E1733", accent: "#FFA6C0" },
  graphite: { label: "Than chì", primary: "#404449", dark: "#1E2023", accent: "#9AA0A6" },
};

export const CARD_MOTIFS: Record<CardMotif, { label: string }> = {
  circles: { label: "Bong bóng tròn" },
  dots: { label: "Chấm bi" },
  waves: { label: "Sóng" },
  grid: { label: "Ô vuông" },
  diagonal: { label: "Sọc chéo" },
  solid: { label: "Nền đặc" },
  none: { label: "Trơn" },
  zebra: { label: "Sọc ngang" },
  crosshatch: { label: "Lưới chéo" },
  chevron: { label: "Zigzag" },
  hexagon: { label: "Lục giác" },
  bubbles: { label: "Bọt nước" },
  rays: { label: "Tia sáng" },
  confetti: { label: "Pháo giấy" },
  mesh: { label: "Lưới mắt cáo" },
};

export const CARD_MOTIF_KEYS = Object.keys(CARD_MOTIFS) as CardMotif[];

export function isCardMotif(value: unknown): value is CardMotif {
  return typeof value === "string" && value in CARD_MOTIFS;
}

export const CARD_PALETTE_KEYS = Object.keys(CARD_PALETTES) as CardPaletteKey[];

export function isCardPaletteKey(value: unknown): value is CardPaletteKey {
  return typeof value === "string" && value in CARD_PALETTES;
}

export type CardPrintSettings = {
  size: CardSize;
  marginMm: number;
  gapMm: number;
};

export const DEFAULT_CARD_PRINT_SETTINGS: CardPrintSettings = {
  size: "standard",
  marginMm: 10,
  gapMm: 4,
};

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n * 10) / 10));
}

export function normalizeCardPrintSettings(input: unknown): CardPrintSettings {
  const obj = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  return {
    size: isCardSize(obj.size) ? obj.size : DEFAULT_CARD_PRINT_SETTINGS.size,
    marginMm: clampNumber(obj.marginMm, 0, 30, DEFAULT_CARD_PRINT_SETTINGS.marginMm),
    gapMm: clampNumber(obj.gapMm, 0, 15, DEFAULT_CARD_PRINT_SETTINGS.gapMm),
  };
}

/**
 * Cờ tắt cứng trang tạo thẻ công khai (/tao-the, /gui-the, /api/card-requests).
 * Sếp chốt 2027-01-01: ngừng cho tạo thẻ từ website. Khi = true, mọi cài đặt
 * trong DB đều bị bỏ qua; muốn mở lại thì đổi về false.
 */
export const CARD_PUBLIC_CLOSED: boolean = true;

/** Mặc định mở để các trang công khai không bị tắt sau khi deploy. */
export function normalizeCardPublicEnabled(input: unknown): boolean {
  if (CARD_PUBLIC_CLOSED) return false;
  if (typeof input === "boolean") return input;
  if (input && typeof input === "object") {
    const obj = input as Record<string, unknown>;
    if ("enabled" in obj) return obj.enabled !== false;
    if ("cardPublicEnabled" in obj) return obj.cardPublicEnabled !== false;
  }
  return true;
}

export type CardLogoOption = {
  key: string;
  label: string;
  url: string;
};

const CARD_LOGO_FIELDS = ["logoSquare", "faviconLight", "faviconDark"] as const satisfies readonly BrandField[];

const CARD_LOGO_LABELS: Record<(typeof CARD_LOGO_FIELDS)[number], string> = {
  logoSquare: "Logo vuông",
  faviconLight: "Favicon sáng",
  faviconDark: "Favicon tối",
};

const CARD_LOGO_FALLBACKS: Partial<Record<(typeof CARD_LOGO_FIELDS)[number], string>> = {
  logoSquare: FALLBACK_LOGO_SQUARE,
};

export function cardLogoOptions(value: unknown): CardLogoOption[] {
  const brand = normalizeBrand(value);
  const options: CardLogoOption[] = [];
  for (const field of CARD_LOGO_FIELDS) {
    const url = brand[field] || CARD_LOGO_FALLBACKS[field];
    if (url) options.push({ key: field, label: CARD_LOGO_LABELS[field], url });
  }
  if (options.length === 0) {
    options.push({ key: "logoSquare", label: "Logo mặc định", url: FALLBACK_LOGO_SQUARE });
  }
  return options;
}

export function resolveCardLogo(value: unknown, key: string): string | null {
  return cardLogoOptions(value).find((option) => option.key === key)?.url ?? null;
}

export function isCardLogoKey(value: unknown, key: unknown): boolean {
  return typeof key === "string" && cardLogoOptions(value).some((option) => option.key === key);
}
