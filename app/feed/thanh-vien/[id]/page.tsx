import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getMemberProfile, getMemberPosts, getMyMedals } from "@/lib/feed/data";
import { getSessionUser } from "@/lib/auth";
import FeedPostCard from "@/components/feed/FeedPostCard";
import ProfileTabs from "@/components/feed/ProfileTabs";
import { FacebookIcon, MessengerIcon } from "@/components/site/BrandIcons";
import {
  ExternalLink,
  Phone,
  IdCard,
  Award,
  Star,
  MessageCircle,
  Pencil,
  Briefcase,
  Mail,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MemberProfileView({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSessionUser();
  if (!user?.profile) redirect("/dang-nhap");
  const { id } = await params;
  const [mp, posts, medals] = await Promise.all([
    getMemberProfile(id),
    getMemberPosts(id),
    getMyMedals(id),
  ]);
  if (!mp.ok || !mp.item) return notFound();

  const m = mp.item;
  const initial = (m.full_name || m.email).slice(0, 1).toUpperCase();
  const isMe = user.id === id;
  const postRows = posts.ok ? posts.rows : [];

  const postsPanel =
    postRows.length === 0 ? (
      <div className="rounded-lg bg-[#f0f2f5] p-6 text-center text-sm text-[#65676b]">
        Chưa có bài viết nào.
      </div>
    ) : (
      <div className="space-y-3">
        {postRows.map((p) => (
          <FeedPostCard key={p.id} post={p} meId={user.id} />
        ))}
      </div>
    );

  const aboutPanel = (
    <div className="space-y-3 text-sm">
      <div className="rounded-lg bg-[#f0f2f5] p-3">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[#65676b]">
          Giới thiệu
        </p>
        <p className="whitespace-pre-line text-[#050505]">
          {m.bio || "Thành viên chưa cập nhật giới thiệu."}
        </p>
      </div>
      <ul className="space-y-2">
        {m.position_name && (
          <li className="flex items-center gap-2 text-[#050505]">
            <Briefcase size={16} className="text-[#65676b]" /> {m.position_name}
          </li>
        )}
        <li className="flex items-center gap-2 text-[#050505]">
          <Mail size={16} className="text-[#65676b]" /> {m.email}
        </li>
        {m.phone && (
          <li className="flex items-center gap-2 text-[#050505]">
            <Phone size={16} className="text-[#65676b]" />
            <a href={`tel:${m.phone.replace(/\D/g, "")}`} className="hover:underline">
              {m.phone}
            </a>
          </li>
        )}
        {m.facebook_url && (
          <li className="flex items-center gap-2">
            <FacebookIcon size={16} />
            <a
              href={m.facebook_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-primary hover:underline"
            >
              Facebook <ExternalLink size={11} />
            </a>
          </li>
        )}
        {m.zalo_url && (
          <li className="flex items-center gap-2">
            <MessengerIcon size={16} />
            <a
              href={m.zalo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-primary hover:underline"
            >
              Zalo <ExternalLink size={11} />
            </a>
          </li>
        )}
      </ul>
    </div>
  );

  const medalsPanel =
    medals.rows.length === 0 ? (
      <div className="rounded-lg bg-[#f0f2f5] p-6 text-center text-sm text-[#65676b]">
        Chưa có huy chương.
      </div>
    ) : (
      <ul className="divide-y divide-[#ced0d4]">
        {medals.rows.map((pm) => (
          <li key={pm.id} className="flex items-center gap-3 py-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#fff3cd] text-[#b7791f]">
              <Award size={18} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{pm.medals?.name}</p>
              <p className="truncate text-xs text-[#65676b]">{pm.medals?.description}</p>
            </div>
          </li>
        ))}
      </ul>
    );

  return (
    <div className="space-y-3">
      <section className="overflow-hidden rounded-lg bg-white shadow-sm">
        <div
          className="h-36 sm:h-52"
          style={{ background: "linear-gradient(120deg, var(--brand-dark), var(--brand-primary))" }}
        />
        <div className="px-4 pb-4 sm:px-6">
          <div className="-mt-12 flex flex-col items-start gap-3 sm:-mt-16 sm:flex-row sm:items-end">
            <span className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-full border-4 border-white bg-primary/10 text-3xl font-black text-primary sm:h-32 sm:w-32">
              {m.avatar_url ? (
                <img src={m.avatar_url} alt="" className="h-full w-full object-cover" />
              ) : (
                initial
              )}
            </span>
            <div className="min-w-0 flex-1 pb-1">
              <h1 className="truncate text-2xl font-extrabold text-[#050505]">
                {m.full_name || m.email}
              </h1>
              <p className="text-sm text-[#65676b]">{m.position_name || "Thành viên"}</p>
              <div className="mt-1 flex items-center gap-3 text-xs text-[#65676b]">
                <span className="inline-flex items-center gap-1">
                  <Star size={13} className="text-primary" /> {m.total_points} điểm
                </span>
                <span className="inline-flex items-center gap-1">
                  <Award size={13} className="text-[#b7791f]" /> {m.total_medals} huy chương
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {isMe ? (
              <>
                <Link
                  href="/feed/ho-so/chinh-sua"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
                >
                  <Pencil size={15} /> Sửa trang cá nhân
                </Link>
                <Link
                  href="/feed/the"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#e4e6eb] px-3 py-2 text-sm font-semibold text-[#050505] hover:bg-[#d8dadf]"
                >
                  <IdCard size={15} /> Thẻ nhân viên
                </Link>
              </>
            ) : (
              <>
                {m.facebook_url && (
                  <a
                    href={m.facebook_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
                  >
                    <MessageCircle size={15} /> Nhắn tin
                  </a>
                )}
                <Link
                  href="/feed/thanh-vien"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#e4e6eb] px-3 py-2 text-sm font-semibold text-[#050505] hover:bg-[#d8dadf]"
                >
                  Thành viên khác
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[340px_minmax(0,1fr)]">
        <aside className="space-y-3">
          <div className="rounded-lg bg-white p-3 shadow-sm">
            <p className="mb-2 text-base font-bold text-[#050505]">Giới thiệu</p>
            {aboutPanel}
          </div>
          <div className="rounded-lg bg-white p-3 shadow-sm">
            <p className="mb-2 text-base font-bold text-[#050505]">Huy chương</p>
            {medalsPanel}
          </div>
        </aside>

        <div className="min-w-0">
          <ProfileTabs
            posts={postsPanel}
            about={aboutPanel}
            medals={medalsPanel}
            counts={{ posts: postRows.length, medals: medals.rows.length }}
          />
        </div>
      </div>
    </div>
  );
}
