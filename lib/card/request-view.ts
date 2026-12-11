import { brandImageUrl } from "@/lib/brand";
import { CARD_PALETTES, type CardLogoOption } from "@/lib/card/config";
import type { CardView } from "@/lib/card/model";
import type { CardPaletteKey, CardRequest } from "@/lib/types";

export function cardRequestToView(
  row: CardRequest,
  logoOptions: CardLogoOption[],
): CardView {
  const palette = CARD_PALETTES[row.palette_key as CardPaletteKey] ?? CARD_PALETTES.cbo;
  const logoUrl =
    logoOptions.find((option) => option.key === row.logo_key)?.url ??
    logoOptions[0]?.url ??
    null;

  return {
    profileId: row.id,
    fullName: row.full_name,
    position: row.position ?? "",
    employeeCode: row.employee_code ?? "",
    email: "",
    joinedOn: null,
    roleLabel: "Thành viên",
    avatarUrl: brandImageUrl(row.avatar_url ?? "") ?? "",
    style: row.card_style,
    size: row.card_size,
    motif: row.motif ?? "circles",
    theme: {
      primary: palette.primary,
      dark: palette.dark,
      accent: palette.accent,
      logoUrl: null,
    },
    logoUrl,
  };
}
