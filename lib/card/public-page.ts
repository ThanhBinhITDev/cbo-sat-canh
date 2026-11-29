import { absoluteUrl, getContent } from "@/lib/settings";
import { cardLogoOptions, type CardLogoOption } from "@/lib/card/config";
import type { CardBackInfo } from "@/lib/card/render";
import type { CardSize } from "@/lib/types";

type Content = Awaited<ReturnType<typeof getContent>>;

export type PublicCardPageData = {
  content: Content;
  logoOptions: CardLogoOption[];
  size: CardSize;
  backInfo: CardBackInfo;
};

export async function getPublicCardPageData(): Promise<PublicCardPageData> {
  const content = await getContent();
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
  };
}
