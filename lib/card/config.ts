import { FALLBACK_LOGO_SQUARE, normalizeBrand, type BrandField } from "@/lib/brand";
import { isCardSize } from "@/lib/card/model";
import type { CardPaletteKey, CardSize } from "@/lib/types";

export const CARD_PALETTES: Record<
  CardPaletteKey,
  { label: string; primary: string; dark: string; accent: string }
> = {
  cbo: { label: "Xanh Sát Cánh", primary: "#279CD7", dark: "#1C4592", accent: "#FFB020" },
  green: { label: "Xanh lá", primary: "#2F9E6E", dark: "#155E45", accent: "#F2B84B" },
  brown: { label: "Đỏ nâu", primary: "#C05746", dark: "#7A2E2E", accent: "#F0C36D" },
  purple: { label: "Tím than", primary: "#7C6BD6", dark: "#352A73", accent: "#F4B860" },
};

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

/** Mặc định mở để các trang công khai không bị tắt sau khi deploy. */
export function normalizeCardPublicEnabled(input: unknown): boolean {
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
