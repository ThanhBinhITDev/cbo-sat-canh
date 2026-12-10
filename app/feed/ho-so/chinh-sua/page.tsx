import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getPositions } from "@/lib/admin/positions";
import PublicProfileForm, { ProfilePreview } from "@/components/admin/PublicProfileForm";
import { ROLE_LABELS } from "@/lib/types";
import { ArrowLeft, Pencil } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function EditMyProfilePage() {
  const user = await getSessionUser();
  if (!user?.profile) redirect("/dang-nhap");
  const positionsRes = await getPositions(true);
  const positions = positionsRes.ok ? positionsRes.rows : [];
  const position = user.profile.position_id
    ? positions.find((p) => p.id === user.profile?.position_id) ?? null
    : null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 rounded-lg bg-white p-3 shadow-sm">
        <Link
          href={`/feed/thanh-vien/${user.id}`}
          className="grid h-9 w-9 place-items-center rounded-full bg-[#f0f2f5] text-[#050505] hover:bg-[#e4e6eb]"
          aria-label="Quay lại trang cá nhân"
        >
          <ArrowLeft size={18} />
        </Link>
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold text-[#050505]">Chỉnh sửa trang cá nhân</h1>
          <p className="truncate text-xs text-[#65676b]">
            Cập nhật thông tin hiển thị với các thành viên khác.
          </p>
        </div>
        <span className="ml-auto hidden items-center gap-1.5 rounded-lg bg-[#e7f3ff] px-3 py-1.5 text-xs font-semibold text-primary sm:flex">
          <Pencil size={13} /> Chế độ chỉnh sửa
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-lg bg-white p-4 shadow-sm">
          <PublicProfileForm profile={user.profile} />
        </section>
        <aside className="space-y-3">
          <p className="text-sm font-bold text-[#65676b]">Xem trước</p>
          <ProfilePreview
            profile={user.profile}
            positionName={position?.name ?? user.positionName ?? null}
            roleLabel={ROLE_LABELS[user.profile.role]}
          />
        </aside>
      </div>
    </div>
  );
}
