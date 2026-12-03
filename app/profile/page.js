import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { getProfile, storageMode } from "@/lib/store";
import ProfileEditor from "@/components/ProfileEditor";
export const dynamic = "force-dynamic";
export const metadata = { title: "My profile", robots: { index: false } };
export default async function ProfilePage() {
  const u = await currentUser(); if (!u) redirect("/login");
  const p = await getProfile(u.slug);
  return (
    <div className="wrap">
      <p className="eyebrow">My profile</p>
      <h1 className="page-title">Build your card</h1>
      <ProfileEditor initial={p} llm={!!process.env.GEMINI_API_KEY} storage={storageMode()} />
    </div>
  );
}
