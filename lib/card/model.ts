import type {
  CardProfile,
  CardSize,
  CardMotif,
  CardStyle,
  CardTheme,
  MemberCard,
  PositionWithGroup,
  Role,
} from "@/lib/types";
import { ROLE_LABELS } from "@/lib/types";

/** Dữ liệu đã ghép để vẽ thẻ: ưu tiên dữ liệu thẻ, thiếu thì lấy từ hồ sơ. */
export type CardThemeConfig = {
  primary: string;
  dark: string;
  accent: string;
  logoUrl: string | null;
};

export type CardView = {
  profileId: string;
  fullName: string;
  /** Chức vụ in trên thẻ (đã là chức vụ thật của tổ chức). */
  position: string;
  employeeCode: string;
  email: string;
  joinedOn: string | null;
  roleLabel: string;
  avatarUrl: string | null;
  /** Kiểu thẻ đã chốt (không còn 'auto'). */
  style: CardStyle;
  size: CardSize;
  /** Kiểu trang trí nền. */
  motif?: CardMotif;
  /** Bộ màu của nhóm thẻ (ban/khối); null = dùng màu thương hiệu. */
  theme?: CardThemeConfig | null;
  /** Logo riêng của thẻ; null = logo nhóm thẻ, rồi tới logo hệ thống. */
  logoUrl?: string | null;
};

export const CARD_ORG_LABEL = "Câu lạc bộ Thanh Niên Trẻ";
export const CARD_ORG_BRAND = "Sát Cánh Cộng Đồng";

export const CARD_STYLE_LABELS: Record<CardStyle, string> = {
  executive: "Ban điều hành — nền đậm",
  member: "Thành viên — nền sáng",
};

export const CARD_SIZE_LABELS: Record<CardSize, string> = {
  standard: "Thẻ chuẩn 54 × 86 mm (dọc)",
  large: "Thẻ lớn 72 × 102 mm (dọc)",
};

/** Định nghĩa 2 cỡ thẻ dọc: tỉ lệ đúng mm thật, phóng to để vẽ nét. */
export const CARD_SIZES: Record<
  CardSize,
  { width: number; height: number; pxPerMm: number; label: string; code: string }
> = {
  standard: {
    width: 810,
    height: 1290,
    pxPerMm: 15,
    label: "54 × 86 mm",
    code: "54x86",
  },
  large: {
    width: 1080,
    height: 1530,
    pxPerMm: 15,
    label: "72 × 102 mm",
    code: "72x102",
  },
};

export const CARD_MM: Record<CardSize, { width: number; height: number }> = {
  standard: { width: 54, height: 86 },
  large: { width: 72, height: 102 },
};

/** Mã nhân viên mặc định khi người dùng chưa nhập: 6 ký tự đầu của UUID. */
export function defaultEmployeeCode(profileId: string): string {
  return profileId.replace(/-/g, "").slice(0, 6).toUpperCase();
}

export function isCardSize(value: unknown): value is CardSize {
  return value === "standard" || value === "large";
}

export function isCardStyle(value: unknown): value is CardStyle {
  return value === "executive" || value === "member";
}

const CARD_MOTIF_VALUES: readonly CardMotif[] = [
  "circles",
  "dots",
  "waves",
  "grid",
  "diagonal",
  "solid",
  "none",
  "zebra",
  "crosshatch",
  "chevron",
  "hexagon",
  "bubbles",
  "rays",
  "confetti",
  "mesh",
];

export function isCardMotif(value: unknown): value is CardMotif {
  return typeof value === "string" && (CARD_MOTIF_VALUES as readonly string[]).includes(value);
}

/** Kiểu thẻ hiệu lực: ghi đè trên thẻ → kiểu của chức vụ → thành viên. */
export function resolveCardStyle(
  cardStyle: MemberCard["card_style"] | undefined,
  positionStyle: CardStyle | undefined,
): CardStyle {
  if (isCardStyle(cardStyle)) return cardStyle;
  return positionStyle ?? "member";
}

export function resolveCard(
  profile: CardProfile,
  card?: MemberCard | null,
  position?: PositionWithGroup | null,
  theme?: CardTheme | null,
): CardView {
  const positionName =
    card?.position?.trim() ||
    position?.name?.trim() ||
    ROLE_LABELS[profile.role as Role] ||
    "Thành viên";

  const themeConfig: CardThemeConfig | null = theme
    ? {
        primary: theme.primary_color,
        dark: theme.dark_color,
        accent: theme.accent_color,
        logoUrl: theme.logo_url,
      }
    : null;

  return {
    profileId: profile.id,
    fullName: card?.display_name?.trim() || profile.full_name || profile.email,
    position: positionName,
    employeeCode: card?.employee_code?.trim() || defaultEmployeeCode(profile.id),
    email: profile.email,
    joinedOn: card?.joined_on ?? null,
    roleLabel: ROLE_LABELS[profile.role as Role] ?? "Thành viên",
    avatarUrl: profile.avatar_url,
    style: resolveCardStyle(card?.card_style, position?.card_style),
    size: isCardSize(card?.card_size) ? card.card_size : "standard",
    motif: isCardMotif(card?.motif) ? card.motif : "circles",
    theme: themeConfig,
    logoUrl: card?.logo_url?.trim() || themeConfig?.logoUrl || null,
  };
}

/** Nhóm thẻ của một chức vụ (đi qua nhóm quyền của chức vụ đó). */
export function resolveCardTheme(
  position: PositionWithGroup | null | undefined,
  themes: Map<string, CardTheme>,
): CardTheme | null {
  const id = position?.position_groups?.card_theme_id;
  if (!id) return null;
  return themes.get(id) ?? null;
}

/** Tên tệp an toàn cho mọi hệ điều hành (bỏ dấu tiếng Việt). */
export function cardFileBase(view: CardView): string {
  const slug = view.fullName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  const code = view.employeeCode.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 20);
  const size = CARD_SIZES[view.size].code;
  return ["the-nhan-vien", size, slug || "thanh-vien", code].filter(Boolean).join("-");
}

export function formatCardDate(value: string | null): string {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}