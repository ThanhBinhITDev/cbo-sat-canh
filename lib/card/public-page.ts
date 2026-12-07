import { absoluteUrl, getContent } from "@/lib/settings";
import { cardLogoOptions, type CardLogoOption } from "@/lib/card/config";
import type { CardBackInfo } from "@/lib/card/render";
import { createAdminClient } from "@/lib/supabase/admin";
import type { CardSize } from "@/lib/types";

type Content = Awaited<ReturnType<typeof getContent>>;

export type PublicCardPageData = {
  content: Content;
  logoOptions: CardLogoOption[];
  size: CardSize;
  backInfo: CardBackInfo;
  positionOptions: string[];
};

export async function getPublicCardPageData(): Promise<PublicCardPageData> {
  const content = await getContent();
  const admin = createAdminClient();

  let positionOptions: string[] = [];
  if (admin) {
    const { data } = await admin
      .from("positions")
      .select("name, sort_order")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    positionOptions = Array.from(
      new Set(
        (data ?? [])
          .map((row) => (typeof row.name === "string" ? row.name.trim() : ""))
          .filter(Boolean),
      ),
    );
  }

  return {
    content,
    logoOptions: cardLogoOptions(content.brand),
    size: content.cardPrint.size,
    backInfo: {
      qrUrl: absoluteUrl("/"),
      logoUrl: content.brand.logoSquare,
      hotline: content.contact.hotline,
      email: content.contact.email,
      fanpage: content.contact.fanpage_url || content.contact.fanpage,
      address: content.contact.address,
    },
    positionOptions,
  };
}
