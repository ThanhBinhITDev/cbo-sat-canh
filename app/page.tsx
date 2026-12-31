import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import Hero from "@/components/site/Hero";
import { AboutSection, VisionMissionValues } from "@/components/site/AboutSections";
import ServicesSection from "@/components/site/ServicesSection";
import FeaturedPosts from "@/components/site/FeaturedPosts";
import PartnersSection from "@/components/site/PartnersSection";
import TeamSection from "@/components/site/TeamSection";
import MapContactSection from "@/components/site/MapContactSection";
import CtaSection from "@/components/site/CtaSection";
import FloatingContact from "@/components/site/FloatingContact";
import ContactFormSection from "@/components/site/ContactFormSection";
import { getContent } from "@/lib/settings";
import {
  getHeroSlides,
  getPartnerGroups,
  getPartners,
  getPosts,
  getServices,
  getTeamMembers,
} from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [content, services, partnerGroups, partners, members, featured, slides] =
    await Promise.all([
      getContent(),
      getServices(),
      getPartnerGroups(),
      getPartners(),
      getTeamMembers(),
      getPosts({ featured: true, limit: 3 }),
      getHeroSlides(),
    ]);

  const posts = featured.length ? featured : await getPosts({ limit: 3 });

  return (
    <>
      <Header header={content.header} logoUrl={content.brand.logoWide} siteName={content.site.name} />
      <main className="flex-1">
        <Hero hero={content.hero} slides={slides} />
        <AboutSection about={content.about} id="gioi-thieu" siteName={content.site.name} />
        <VisionMissionValues
          vision={content.vision}
          mission={content.mission}
          values={content.values}
          siteName={content.site.name}
        />
        <ServicesSection services={services} />
        <FeaturedPosts posts={posts} />
        <PartnersSection partners={partners} groups={partnerGroups} siteName={content.site.name} />
        <TeamSection members={members} siteName={content.site.name} />
        <ContactFormSection contact={content.contact} />
        <MapContactSection contact={content.contact} map={content.map} siteName={content.site.name} />
        <CtaSection contact={content.contact} siteName={content.site.name} />
      </main>
      <Footer
        contact={content.contact}
        logoUrl={content.brand.logoWide}
        siteName={content.site.name}
        slogan={content.footer.slogan}
        copyright={content.footer.copyright}
        address={content.contact.address}
      />
      <FloatingContact contact={content.contact} />
    </>
  );
}
