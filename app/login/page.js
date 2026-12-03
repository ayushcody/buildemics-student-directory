import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import AuthForm from "@/components/AuthForm";
export const metadata = { title: "Sign in", robots: { index: false } };
export default async function Login({ searchParams }) {
  if (await currentUser()) redirect("/profile");
  return (
    <div className="wrap narrow">
      <p className="eyebrow">Students</p>
      <h1 className="page-title">Sign in to your profile</h1>
      <p className="lead">Nothing you add is public until you switch on consent. You can switch it off again at any time.</p>
      <AuthForm initialMode={searchParams.mode === "signup" ? "signup" : "login"} />
      <aside className="note"><p className="note-title">For reviewers</p><p>Demo student: <code>student@buildemics-demo.test</code> / <code>demo1234</code>. Demo admin (sets the Researcher badge): <code>admin@buildemics-demo.test</code> / <code>demo1234</code>. Open signup also works.</p></aside>
    </div>
  );
}
