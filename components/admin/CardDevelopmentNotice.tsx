import Link from "next/link";
import { Construction, IdCard } from "lucide-react";
import { BackLink, PageHeader, Panel } from "@/components/admin/ui";

export default function CardDevelopmentNotice() {
  return (
    <div className="grid gap-5">
      <PageHeader
        title="Thẻ nhân viên"
        description="Khu vực quản trị thẻ nhân viên đang được hoàn thiện."
        action={<BackLink href="/admin">Về dashboard</BackLink>}
      />

      <Panel>
        <div className="grid place-items-center px-6 py-16 text-center">
          <span
            className="mb-5 grid h-16 w-16 place-items-center rounded-2xl"
            style={{ background: "var(--brand-primary)", color: "#fff" }}
          >
            <Construction size={30} aria-hidden />
          </span>
          <h2 className="text-xl font-extrabold tracking-tight">
            Chức năng đang trong quá trình phát triển
          </h2>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink/70">
            Tính năng tạo và quản lý thẻ nhân viên trong khu vực quản trị đang
            được hoàn thiện. Vui lòng quay lại sau. Trong lúc này, bạn có thể
            tạo thẻ công khai không cần đăng nhập.
          </p>
          <Link href="/tao-the" className="btn btn-primary mt-6 !py-2.5 !text-sm">
            <IdCard size={16} aria-hidden /> Tạo thẻ công khai
          </Link>
        </div>
      </Panel>
    </div>
  );
}
