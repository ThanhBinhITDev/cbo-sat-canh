import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getFeed } from "@/lib/feed/data";
import FeedComposer from "@/components/feed/FeedComposer";
import FeedPostCard from "@/components/feed/FeedPostCard";

export const dynamic = "force-dynamic";

export default async function FeedPage() {
  const user = await getSessionUser();
  if (!user?.profile) redirect("/dang-nhap");
  const res = await getFeed();
  const posts = res.ok ? res.rows : [];
  return (
    <div className="mx-auto w-full max-w-[680px]">
      <FeedComposer avatarUrl={user.profile.avatar_url} fullName={user.profile.full_name} />
      <div className="space-y-3">
        {posts.length === 0 ? (
          <div className="rounded-lg bg-white p-6 text-center shadow-sm">
            <p className="font-semibold">Chưa có bài đăng</p>
            <p className="mt-1 text-sm text-[#65676b]">Hãy là người đầu tiên chia sẻ với cộng đồng.</p>
          </div>
        ) : (
          posts.map((p) => <FeedPostCard key={p.id} post={p} meId={user.id} />)
        )}
      </div>
    </div>
  );
}
