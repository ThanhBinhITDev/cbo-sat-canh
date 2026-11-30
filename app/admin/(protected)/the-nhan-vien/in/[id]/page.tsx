import { BackLink, PageHeader } from "@/components/admin/ui";
import { Notice } from "@/components/admin/States";
import CardRequestDetail from "@/components/admin/CardRequestDetail";
import { getCardRequest } from "@/lib/admin/card-requests";
import { getSessionUser } from "@/lib/auth";
import { cardLogoOptions, CARD_PALETTES } from "@/lib/card/config";
import { CARD_STYLE_LABELS } from "@/lib/card/model";
import { absoluteUrl, getContent } from "@/lib/settings";
import { formatTime } from "@/lib/format";
import {
  CARD_REQUEST_STATUS_LABELS,
  type CardPaletteKey,
} from "@/lib/types";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ edit?: string }>;
};

export default async function CardRequestDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { edit } = await searchParams;
  const user = await getSessionUser();
  if (!user?.profile || user.profile.role !== "admin") {
    return (
      <Notice
        title="Không có quyền truy cập"
        description="Chỉ quản trị viên mới xem và duyệt chi tiết thẻ."
      />
    );
  }

  const [result, content] = await Promise.all([getCardRequest(id), getContent()]);
  if (!result.ok) {
    return <Notice title="Không mở được thẻ" description={result.message} />;
  }

  const row = result.rows[0]!;
  const logoOptions = cardLogoOptions(content.brand);
  const backInfo = {
    qrUrl: absoluteUrl("/"),
    logoUrl: content.brand.logoSquare,
    hotline: content.contact.hotline,
    email: content.contact.email,
    fanpage: content.contact.fanpage_url || content.contact.fanpage,
    address: content.contact.address,
  };

  return (
    <div className="grid gap-5">
      <BackLink href="/admin/the-nhan-vien/in">Danh sách thẻ gửi về</BackLink>
      <PageHeader
        title={`Chi tiết thẻ · ${row.full_name}`}
        description="Xem đủ hai mặt, chỉnh sửa hoặc xoá thẻ trước và sau khi duyệt."
        action={
          <span className="inline-flex items-center rounded-xl bg-muted px-3 py-2 text-xs font-bold text-ink/60">
            {CARD_REQUEST_STATUS_LABELS[row.status]}
          </span>
        }
      />

      <section className="card p-5">
        <h2 className="mb-4 text-base font-extrabold">Thông tin yêu cầu</h2>
        <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <Info label="Họ và tên" value={row.full_name} />
          <Info label="Chức vụ" value={row.position || "—"} />
          <Info label="Mã nhân viên" value={row.employee_code || "—"} />
          <Info label="Kiểu thẻ" value={CARD_STYLE_LABELS[row.card_style]} />
          <Info
            label="Bảng màu"
            value={CARD_PALETTES[row.palette_key as CardPaletteKey]?.label ?? row.palette_key}
          />
          <Info
            label="Thiết bị gửi"
            value={row.client_key ? row.client_key.slice(0, 8) : "Yêu cầu cũ"}
          />
          <Info label="Ghi chú duyệt" value={row.review_note || "—"} />
          <Info label="Ngày gửi" value={formatTime(row.created_at)} />
          <Info label="Cập nhật lần cuối" value={formatTime(row.updated_at)} />
        </dl>
      </section>

      <CardRequestDetail
        row={row}
        logoOptions={logoOptions}
        size={content.cardPrint.size}
        backInfo={backInfo}
        startEditing={edit === "1"}
      />
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-ink/50">{label}</dt>
      <dd className="mt-1 font-semibold text-ink/85">{value}</dd>
    </div>
  );
}
