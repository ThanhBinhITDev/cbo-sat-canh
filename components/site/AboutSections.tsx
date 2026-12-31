import { HeartHandshake, Eye, Target, Gem } from "lucide-react";
import SectionHeading from "./SectionHeading";
import TetSectionMascot from "./TetMascotBadge";
import type { AboutContent, TextBlock, ValueItem } from "@/lib/types";

export function AboutSection({
  about,
  id,
  siteName,
}: {
  about: AboutContent;
  id: string;
  siteName?: string;
}) {
  const orgName = (siteName || "").trim() || "Tổ chức dựa vào cộng đồng CBO Sát Cánh";
  return (
    <section id={id} className="section relative overflow-hidden bg-surface">
      <img
        src="/images/tet-2027/goc-khung-hoa-van-tet.svg"
        alt=""
        aria-hidden="true"
        width={96}
        height={96}
        className="pointer-events-none absolute right-3 top-3 hidden w-20 opacity-45 lg:block"
      />
      <div className="container-site relative">
        <div className="grid items-start gap-12 lg:grid-cols-[1.1fr,0.9fr]">
          <div>
            <SectionHeading
              kicker="Giới thiệu"
              title={orgName}
              align="left"
            />
            <div className="space-y-4 text-[1.03rem] leading-relaxed text-ink/80">
              {about.paragraphs.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
            <div className="mt-6">
              <TetSectionMascot slot="about" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {about.stats.map((stat) => (
              <div
                key={stat.label}
                className="card p-5 text-center"
                style={{ background: "var(--brand-muted)" }}
              >
                <p className="text-balance break-words text-xl font-extrabold leading-tight text-primary-dark sm:text-2xl">
                  {stat.value}
                </p>
            <p className="mt-1 text-balance text-xs leading-snug text-ink/65 sm:text-sm">
              {stat.label}
            </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function VisionMissionValues({
  vision,
  mission,
  values,
  siteName,
}: {
  vision: TextBlock;
  mission: TextBlock;
  values: ValueItem[];
  siteName?: string;
}) {
  const orgName = (siteName || "").trim() || "Tổ chức dựa vào cộng đồng CBO Sát Cánh";
  const blocks = [
    { ...vision, icon: <Eye size={22} /> },
    { ...mission, icon: <Target size={22} /> },
  ];

  return (
    <section
      id="tam-nhin"
      className="section"
      style={{ background: "var(--brand-muted)" }}
    >
      <div className="container-site">
        <SectionHeading
          kicker="Định hướng"
          title="Tầm nhìn · Sứ mệnh · Giá trị cốt lõi"
          description={`Kim chỉ nam cho mọi hoạt động của ${orgName}.`}
        />

        <div className="grid gap-6 md:grid-cols-2">
          {blocks.map((block) => (
            <div key={block.heading} className="card p-7">
              <div
                className="mb-4 grid h-12 w-12 place-items-center rounded-2xl text-white"
                style={{ background: "var(--brand-primary)" }}
              >
                {block.icon}
              </div>
              <h3 className="mb-2 text-xl font-bold">{block.heading}</h3>
              <p className="leading-relaxed text-ink/75">{block.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {values.map((value) => (
            <div
              key={value.title}
              className="card flex items-start gap-4 p-7"
              style={{ background: "var(--brand-surface)" }}
            >
              <div
                className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white"
                style={{ background: "var(--brand-dark)" }}
              >
                <Gem size={20} />
              </div>
              <div>
                <h3 className="mb-1 text-lg font-bold">{value.title}</h3>
                <p className="text-sm leading-relaxed text-ink/70">
                  {value.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ValuesBanner() {
  return (
    <div
      className="mt-8 flex items-center justify-center gap-3 rounded-2xl px-5 py-4 text-center text-sm font-semibold text-white"
      style={{ background: "var(--brand-dark)" }}
    >
      <HeartHandshake size={18} />
      Không kỳ thị — không ai bị bỏ lại phía sau
    </div>
  );
}
