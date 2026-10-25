import { redirect } from "next/navigation";
import Link from "next/link";
import { IdCard, Sparkles, UserRound } from "lucide-react";
import { PageHeader, Panel, PanelHead } from "@/components/admin/ui";
import PublicProfileForm, { ProfilePreview } from "@/components/admin/PublicProfileForm";
import { getSessionUser } from "@/lib/auth";
import { getPositions } from "@/lib/admin/positions";
import { ROLE_LABELS } from "@/lib/types";

export default async function MyPublicProfilePage() {
  const user = await getSessionUser();
  if (!user?.profile) redirect("/dang-nhap");

  const positionsRes = await getPositions(true);
  const positions = positionsRes.ok ? positionsRes.rows : [];
  const position = user.profile.position_id
    ? (positions.find((p) => p.id === user.profile?.position_id) ?? null)
    : null;

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Trang cá nhân"
        description="Giới thiệu bản thân, thông tin liên hệ và mạng xã hội — hiển thị cho các thành viên nội bộ."
        action={
          <Link href="/admin/the-nhan-vien" className="btn btn-ghost !py-2.5 text-sm">
            <IdCard size={16} /> Thẻ nhân viên
          </Link>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[1.05fr_1fr]">
        <Panel>
          <PanelHead
            title="Thông tin công khai nội bộ"
            subtitle="Chỉ thành viên đã đăng nhập mới xem được."
            action={<UserRound size={18} className="text-primary" />}
          />
          <div className="p-5">
            <PublicProfileForm profile={user.profile} />
          </div>
        </Panel>

        <div className="grid content-start gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold">Xem trước</h2>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink/50">
              <Sparkles size={14} /> Cập nhật sau khi lưu
            </span>
          </div>
          <ProfilePreview
            profile={user.profile}
            positionName={position?.name ?? user.positionName ?? null}
            roleLabel={ROLE_LABELS[user.profile.role]}
          />

          <div className="rounded-xl bg-muted px-4 py-3 text-xs leading-relaxed text-ink/70">
            Trang cá nhân giúp thành viên khác biết bạn phụ trách gì và liên hệ
            bạn khi cần. Ảnh đại diện dùng chung với hồ sơ và thẻ nhân viên.
          </div>
        </div>
      </div>
    </div>
  );
}
