import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function MyProfilePage() {
  const user = await getSessionUser();
  if (!user?.profile) redirect("/dang-nhap");
  redirect(`/feed/thanh-vien/${user.id}`);
}
