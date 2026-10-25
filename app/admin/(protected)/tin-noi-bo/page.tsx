import Link from "next/link";
import { redirect } from "next/navigation";
import { Lock, Newspaper, Plus } from "lucide-react";
import { EmptyState, PageHeader, Panel, PanelHead } from "@/components/admin/ui";
import { getSessionUser } from "@/lib/auth";
import { getInternalPosts } from "@/lib/internal-news";
import { CATEGORY_LABELS, type PostCategory } from "@/lib/types";
import { formatDate } from "@/lib/format";

export default async function InternalNewsPage({
  searchParams,
}: PageProps<"/admin/tin-noi-bo">) {
  const user = await getSessionUser();
  if (!user?.profile) redirect("/dang-nhap");

  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const category = typeof sp.category === "string" ? sp.category : "";

  const posts = await getInternalPosts({
    category: category || undefined,
    q: q || undefined,
  });

  const canWrite = user.profile.role === "admin" || user.profile.role === "editor";

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Tin nội bộ"
        description="Bài đăng chỉ thành viên đã đăng nhập mới đọc được — tách biệt với Tin tức công khai."
        action={
          canWrite ? (
            <Link
              href="/admin/bai-viet/moi?visibility=internal"
              className="btn btn-primary px-4 py-2.5 text-sm"
            >
              <Plus size={17} /> Đăng tin nội bộ
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-muted px-3 py-2 text-xs font-bold text-ink/60">
              <Lock size={14} /> Chỉ đọc
            </span>
          )
        }
      />

      <Panel>
        <div className="border-b border-line p-4">
          <form method="get" className="grid gap-3 sm:grid-cols-[1fr_190px_auto]">
            <input
              type="search"
              name="q"
              defaultValue={q}
              autoComplete="off"
              aria-label="Tìm tin nội bộ"
              placeholder="Tìm theo tiêu đề..."
              className="input"
            />
            <select name="category" defaultValue={category} className="select">
              <option value="">Tất cả danh mục</option>
              {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <button type="submit" className="btn btn-ghost px-5 py-2.5 text-sm">
              Lọc
            </button>
          </form>
        </div>

        <PanelHead
          title="Bài đã đăng"
          subtitle={`${posts.length} bài`}
          action={<Newspaper size={18} className="text-primary" />}
        />

        {posts.length === 0 ? (
          <EmptyState
            title="Chưa có tin nội bộ"
            description={
              canWrite
                ? "Tạo bài viết và chọn phạm vi hiển thị là “Tin nội bộ”."
                : "Khi biên tập viên đăng tin nội bộ, bài sẽ xuất hiện ở đây."
            }
            action={
              canWrite ? (
                <Link
                  href="/admin/bai-viet/moi?visibility=internal"
                  className="btn btn-primary px-4 py-2 text-sm"
                >
                  <Plus size={16} /> Đăng tin đầu tiên
                </Link>
              ) : undefined
            }
          />
        ) : (
          <ul className="divide-y divide-line">
            {posts.map((post) => (
              <li key={post.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/admin/tin-noi-bo/${post.slug}`}
                    className="line-clamp-1 font-semibold text-primary-dark hover:underline"
                  >
                    {post.title}
                  </Link>
                  <p className="mt-0.5 line-clamp-1 text-xs text-ink/60">
                    {post.excerpt || "—"}
                  </p>
                </div>
                <span className="badge badge-blue">
                  {CATEGORY_LABELS[post.category as PostCategory] ?? post.category}
                </span>
                <span className="whitespace-nowrap text-xs text-ink/50">
                  {post.author_name ?? "—"} · {formatDate(post.published_at)}
                </span>
                {canWrite && (
                  <Link
                    href={`/admin/bai-viet/${post.id}`}
                    className="inline-flex h-8 items-center rounded-xl border border-line px-3 text-xs font-bold text-ink/70 transition hover:border-primary hover:text-primary"
                  >
                    Sửa
                  </Link>
                )}
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <p className="rounded-xl bg-muted px-4 py-3 text-xs leading-relaxed text-ink/70">
        Tin nội bộ không hiện ở <b>/tin-tuc</b> hay trang chủ. Muốn đổi một bài
        thành nội bộ (hoặc ngược lại), mở bài trong{" "}
        <Link href="/admin/bai-viet" className="font-bold text-primary">
          Bài viết &amp; Tin tức
        </Link>{" "}
        rồi chọn lại phạm vi hiển thị.
      </p>
    </div>
  );
}
