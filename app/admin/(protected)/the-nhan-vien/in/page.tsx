import { AlertTriangle, CheckCircle2, Clock3, Printer } from "lucide-react";
import { EmptyState, PageHeader, Panel, PanelHead } from "@/components/admin/ui";
import { ErrorState, Notice } from "@/components/admin/States";
import CardPrintExports from "@/components/admin/CardPrintExports";
import CardPrintGuide from "@/components/admin/CardPrintGuide";
import { getCardRequests } from "@/lib/admin/card-requests";
import { getSessionUser } from "@/lib/auth";
import { cardLogoOptions } from "@/lib/card/config";
import { CARD_REQUEST_STATUS_LABELS } from "@/lib/types";
import { absoluteUrl, getContent } from "@/lib/settings";
import { formatTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function CardPrintPage() {
  const user = await getSessionUser();
  if (!user?.profile || user.profile.role !== "admin") {
    return (
      <Notice
        title="Không có quyền truy cập"
        description="Chỉ quản trị viên mới gộp và in các thẻ nhân viên."
      />
    );
  }

  const [result, content] = await Promise.all([getCardRequests(), getContent()]);
  const rows = result.ok ? result.rows : [];
  const pending = rows.filter((row) => row.status === "pending").length;
  const approved = rows.filter((row) => row.status === "approved").length;
  const printed = rows.filter((row) => row.status === "printed").length;
  const rejected = rows.filter((row) => row.status === "rejected").length;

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
      <PageHeader
        title="In thẻ & duyệt đơn"
        description="Thẻ gửi từ /gui-the. Chọn người rồi gộp trang A4 mặt trước/mặt sau hoặc in riêng từng người."
        action={
          <>
            <CardPrintGuide enabled={rows.length > 0} />
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-muted px-3 py-2 text-xs font-bold text-ink/60">
              <Printer size={15} /> {pending} chờ duyệt · {approved} đã duyệt
            </span>
          </>
        }
      />

      <div data-tour="admin-card-summary" className="grid gap-3 sm:grid-cols-4">
        <Stat icon={<Clock3 size={18} />} label="Chờ duyệt" value={pending} />
        <Stat icon={<CheckCircle2 size={18} />} label="Đã duyệt" value={approved} />
        <Stat icon={<Printer size={18} />} label="Đã in" value={printed} />
        <Stat icon={<AlertTriangle size={18} />} label="Từ chối" value={rejected} />
      </div>

      <div data-tour="admin-card-list">
        <Panel>
          <PanelHead
            title="Danh sách thẻ gửi về"
            subtitle={`${rows.length} thẻ · ${CARD_REQUEST_STATUS_LABELS.pending} đến ${CARD_REQUEST_STATUS_LABELS.printed}`}
          />
          {!result.ok ? (
            <ErrorState message={result.message} detail={result.detail} />
          ) : rows.length === 0 ? (
            <EmptyState
              title="Chưa có thẻ nào"
              description="Khi có người gửi thẻ tại /gui-the, thẻ sẽ xuất hiện ở đây để bạn gộp bản in."
            />
          ) : (
            <CardPrintExports
              rows={rows}
              logoOptions={logoOptions}
              size={content.cardPrint.size}
              print={content.cardPrint}
              backInfo={backInfo}
            />
          )}
        </Panel>
      </div>

      <p data-tour="admin-card-settings" className="text-xs text-ink/55">
        Lề và khoảng cách A4 đang dùng: {content.cardPrint.marginMm}mm / {content.cardPrint.gapMm}mm
        — đổi tại Cài đặt giao diện. Cập nhật gần nhất:{" "}
        {rows[0] ? formatTime(rows[0].created_at) : "—"}.
      </p>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="card flex items-center gap-3 p-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-muted text-primary">
        {icon}
      </span>
      <div>
        <p className="text-xs text-ink/55">{label}</p>
        <p className="text-xl font-extrabold">{value}</p>
      </div>
    </div>
  );
}
